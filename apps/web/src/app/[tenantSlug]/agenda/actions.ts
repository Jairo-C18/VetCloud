"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canOperateClinical, getVetCloudContext } from "@/lib/vetcloud-context";
import { appendToOutbox } from "@/lib/outbox";
import { assertAppointmentTransition, isAppointmentStatus, type AppointmentStatus } from "@vetcloud/appointments";
import { createDomainEvent } from "@vetcloud/shared-kernel";

export async function createAppointment(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canOperateClinical(context.role)) redirect(`/${context.tenantSlug}/agenda?error=forbidden`);
  const petId = String(formData.get("petId") ?? "");
  const startsAt = String(formData.get("startsAt") ?? "");
  const endsAt = String(formData.get("endsAt") ?? "");
  if (!petId || !startsAt || !endsAt) redirect(`/${context.tenantSlug}/agenda?error=missing`);
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const appointment = await client.query<{ id: string }>(`insert into appointments.appointments (tenant_id, pet_id, title, starts_at, ends_at, notes, created_by) values ($1,$2,$3,$4,$5,$6,$7) returning id`, [context.tenantId, petId, String(formData.get("title") || "Consulta veterinaria"), startsAt, endsAt, String(formData.get("notes") || "") || null, context.userId]);
    if (!appointment.rows[0]) throw new Error("No se pudo crear la cita");
    await appendToOutbox(client, createDomainEvent("appointments.appointment_created", context.tenantId, { appointmentId: appointment.rows[0].id, petId }));
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    if (code === "23P01") redirect(`/${context.tenantSlug}/agenda?error=overlap`);
    throw error;
  } finally { client.release(); }
  redirect(`/${context.tenantSlug}/agenda?created=1`);
}

export async function updateAppointmentStatus(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canOperateClinical(context.role)) redirect(`/${context.tenantSlug}/agenda?error=forbidden`);
  const appointmentId = String(formData.get("appointmentId") ?? "");
  const requestedStatus = String(formData.get("status") ?? "scheduled");
  if (!appointmentId || !isAppointmentStatus(requestedStatus)) redirect(`/${context.tenantSlug}/agenda`);
  const status = requestedStatus as AppointmentStatus;
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const current = await client.query<{ status: AppointmentStatus }>(`select status from appointments.appointments where id=$1 and tenant_id=$2 for update`, [appointmentId, context.tenantId]);
    if (!current.rows[0]) throw new Error("Cita no encontrada");
    assertAppointmentTransition(current.rows[0].status, status);
    await client.query(`update appointments.appointments set status=$1::appointments.appointment_status, updated_at=now() where id=$2 and tenant_id=$3`, [status, appointmentId, context.tenantId]);
    await appendToOutbox(client, createDomainEvent("appointments.appointment_status_changed", context.tenantId, { appointmentId, from: current.rows[0].status, to: status }));
    await client.query("commit");
  } catch (error) { await client.query("rollback"); throw error; } finally { client.release(); }
  redirect(`/${context.tenantSlug}/agenda?updated=1`);
}
