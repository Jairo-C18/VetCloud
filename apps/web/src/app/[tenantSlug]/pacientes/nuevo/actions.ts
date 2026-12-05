"use server";

import { registerGuardianAndPetSchema } from "@vetcloud/client-management";
import { getDb } from "@/lib/db";
import { canManagePatients, getVetCloudContext } from "@/lib/vetcloud-context";
import { appendToOutbox } from "@/lib/outbox";
import { createDomainEvent } from "@vetcloud/shared-kernel";

export type RegisterPatientState = { status: "idle" | "success" | "error"; message?: string };

export async function registerPatient(_: RegisterPatientState, formData: FormData): Promise<RegisterPatientState> {
  const parsed = registerGuardianAndPetSchema.safeParse({
    fullName: formData.get("fullName"), documentNumber: formData.get("documentNumber") || undefined,
    phone: formData.get("phone") || undefined, email: formData.get("email") || undefined,
    preferredChannel: formData.get("preferredChannel"), petName: formData.get("petName"), species: formData.get("species"),
    sex: formData.get("sex") || undefined, microchip: formData.get("microchip") || undefined,
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };

  const context = await getVetCloudContext();
  if (!context || !canManagePatients(context.role)) return { status: "error", message: "Tu sesión no tiene permiso para registrar pacientes." };
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const guardian = await client.query<{ id: string }>(
      `insert into clients.guardians (tenant_id, full_name, document_number, phone, email, preferred_channel, created_by, updated_by)
       values ($1, $2, nullif($3, ''), nullif($4, ''), nullif($5, ''), $6::clients.preferred_channel, $7, $7) returning id`,
      [context.tenantId, parsed.data.fullName, parsed.data.documentNumber ?? "", parsed.data.phone ?? "", parsed.data.email ?? "", parsed.data.preferredChannel, context.userId],
    );
    const guardianId = guardian.rows[0]?.id;
    if (!guardianId) throw new Error("Guardian was not created");
    await client.query(
      `insert into clients.pets (tenant_id, guardian_id, name, species, sex, microchip, created_by, updated_by)
       values ($1, $2, $3, $4::clients.pet_species, nullif($5, ''), nullif($6, ''), $7, $7)`,
      [context.tenantId, guardianId, parsed.data.petName, parsed.data.species, parsed.data.sex ?? "", parsed.data.microchip ?? "", context.userId],
    );
    await appendToOutbox(client, createDomainEvent("clients.patient_registered", context.tenantId, { guardianId, petName: parsed.data.petName }));
    await client.query("commit");
    return { status: "success", message: "Tutor y mascota registrados correctamente." };
  } catch (error) {
    await client.query("rollback");
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    return { status: "error", message: code === "23505" ? "El documento o microchip ya está registrado." : "No se pudo registrar. Intenta nuevamente." };
  } finally {
    client.release();
  }
}
