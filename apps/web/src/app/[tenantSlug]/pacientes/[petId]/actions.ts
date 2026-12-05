"use server";

import { revalidatePath } from "next/cache";
import { registerGuardianAndPetSchema } from "@vetcloud/client-management";
import { getDb } from "@/lib/db";
import { canManagePatients, getVetCloudContext } from "@/lib/vetcloud-context";

import type { EditPatientState } from "./state";

function inputToPatient(formData: FormData) {
  return registerGuardianAndPetSchema.safeParse({
    fullName: formData.get("fullName"), documentNumber: formData.get("documentNumber") || undefined,
    phone: formData.get("phone") || undefined, email: formData.get("email") || undefined,
    preferredChannel: formData.get("preferredChannel"), petName: formData.get("petName"), species: formData.get("species"),
    sex: formData.get("sex") || undefined, microchip: formData.get("microchip") || undefined,
  });
}

export async function updatePatient(_: EditPatientState, formData: FormData): Promise<EditPatientState> {
  const petId = String(formData.get("petId") ?? "");
  const parsed = inputToPatient(formData);
  if (!petId || !parsed.success) return { status: "error", message: parsed.success ? "No se encontró el paciente." : parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  const context = await getVetCloudContext();
  if (!context || !canManagePatients(context.role)) return { status: "error", message: "Tu sesión no tiene permiso para editar pacientes." };
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const updated = await client.query(
      `update clients.guardians g set full_name=$1, document_number=nullif($2,''), phone=nullif($3,''), email=nullif($4,''), preferred_channel=$5::clients.preferred_channel, updated_at=now(), updated_by=$6
       from clients.pets p where p.id=$7 and p.guardian_id=g.id and p.tenant_id=$8 and p.deleted_at is null returning g.id`,
      [parsed.data.fullName, parsed.data.documentNumber ?? "", parsed.data.phone ?? "", parsed.data.email ?? "", parsed.data.preferredChannel, context.userId, petId, context.tenantId],
    );
    if (!updated.rows[0]) { await client.query("rollback"); return { status: "error", message: "No se encontró el paciente." }; }
    await client.query(
      `update clients.pets set name=$1, species=$2::clients.pet_species, sex=nullif($3,''), microchip=nullif($4,''), updated_at=now(), updated_by=$5 where id=$6 and tenant_id=$7 and deleted_at is null`,
      [parsed.data.petName, parsed.data.species, parsed.data.sex ?? "", parsed.data.microchip ?? "", context.userId, petId, context.tenantId],
    );
    await client.query("commit");
    revalidatePath(`/${context.tenantSlug}/pacientes`); revalidatePath(`/${context.tenantSlug}/pacientes/${petId}`);
    return { status: "success", message: "Ficha actualizada correctamente." };
  } catch (error) {
    await client.query("rollback");
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    return { status: "error", message: code === "23505" ? "El documento o microchip ya está registrado." : "No se pudo actualizar el paciente." };
  } finally { client.release(); }
}

export async function archivePatient(_: EditPatientState, formData: FormData): Promise<EditPatientState> {
  const petId = String(formData.get("petId") ?? "");
  const context = await getVetCloudContext();
  if (!petId || !context || !canManagePatients(context.role)) return { status: "error", message: "No tienes permiso para dar de baja este paciente." };
  const result = await getDb().query(
    `update clients.pets set status='inactive', deleted_at=now(), deleted_by=$1, updated_at=now(), updated_by=$1 where id=$2 and tenant_id=$3 and deleted_at is null`,
    [context.userId, petId, context.tenantId],
  );
  if (!result.rowCount) return { status: "error", message: "No se encontró el paciente." };
  revalidatePath(`/${context.tenantSlug}/pacientes`); revalidatePath(`/${context.tenantSlug}/pacientes/${petId}`);
  return { status: "success", message: "El paciente fue dado de baja." };
}

