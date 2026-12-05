"use server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { getVetCloudContext } from "@/lib/vetcloud-context";
export type InviteState = { status: "idle" | "success" | "error"; message?: string };
export async function inviteClinicUser(_: InviteState, formData: FormData): Promise<InviteState> {
  const context = await getVetCloudContext();
  if (!context || context.role !== "clinic_admin") return { status: "error", message: "No tienes permisos para invitar usuarios." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  if (!email || !displayName || !["veterinarian", "receptionist", "guardian"].includes(role)) return { status: "error", message: "Completa los datos de la invitación." };
  try { await getDb().query(`insert into identity.clinic_invitations (tenant_id,email,display_name,role,invited_by) values ($1,$2,$3,$4::identity.app_role,$5)`, [context.tenantId, email, displayName, role, context.userId]); revalidatePath(`/${context.tenantSlug}/usuarios`); return { status: "success", message: "Invitación creada correctamente." }; } catch { return { status: "error", message: "Ya existe una invitación pendiente para ese correo." }; }
}
