"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canManageClinicalHistory, getVetCloudContext } from "@/lib/vetcloud-context";
import { appendToOutbox } from "@/lib/outbox";
import { createDomainEvent } from "@vetcloud/shared-kernel";

export async function createConsultation(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canManageClinicalHistory(context.role)) redirect(`/${context.tenantSlug}/historia?error=forbidden`);
  const petId = String(formData.get("petId") ?? "");
  if (!petId) redirect(`/${context.tenantSlug}/historia?error=missing`);
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const consultation = await client.query<{ id: string }>(`insert into clinical.consultations (tenant_id, pet_id, veterinarian_id, subjective, objective, assessment, plan, weight_kg, temperature_c, heart_rate, respiratory_rate, created_by) values ($1,$2,$3,$4,$5,$6,$7,nullif($8,'' )::numeric,nullif($9,'')::numeric,nullif($10,'')::integer,nullif($11,'')::integer,$3) returning id`, [context.tenantId, petId, context.userId, String(formData.get("subjective") || ""), String(formData.get("objective") || ""), String(formData.get("assessment") || ""), String(formData.get("plan") || ""), String(formData.get("weight") || ""), String(formData.get("temperature") || ""), String(formData.get("heartRate") || ""), String(formData.get("respiratoryRate") || "")]);
    if (!consultation.rows[0]) throw new Error("No se pudo registrar la consulta");
    await appendToOutbox(client, createDomainEvent("clinical.consultation_created", context.tenantId, { consultationId: consultation.rows[0].id, petId }));
    await client.query("commit");
  } catch (error) { await client.query("rollback"); throw error; } finally { client.release(); }
  redirect(`/${context.tenantSlug}/historia?created=1`);
}
