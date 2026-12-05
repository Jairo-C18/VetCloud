"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DEMO_MODE, getMockClinicsFromCookie, MOCK_CLINICS_COOKIE, MOCK_SESSION_COOKIE, registerMockClinic } from "@/lib/mock-mode";
import { getDb } from "@/lib/db";

export type SignUpState = { status: "idle" | "error"; message?: string };

export async function signUp(_: SignUpState, formData: FormData): Promise<SignUpState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const requestedPlan = String(formData.get("plan") ?? "free");
  const plan = requestedPlan === "basic" || requestedPlan === "pro" ? requestedPlan : "free";
  if (name.length < 2 || !email || password.length < 8) return { status: "error", message: "Completa los datos; la contraseña debe tener al menos 8 caracteres." };
  if (plan !== "free" && formData.get("paymentConfirmed") !== "true") return { status: "error", message: "Completa el pago para activar el plan seleccionado." };
  if (DEMO_MODE) {
    const result = registerMockClinic(name, email, password, plan);
    const cookieStore = await cookies();
    const previous = await getMockClinicsFromCookie();
    cookieStore.set(MOCK_CLINICS_COOKIE, encodeURIComponent(JSON.stringify([{ ...result.clinic, temporaryPassword: password }, ...previous])), { httpOnly: true, sameSite: "lax", path: "/" });
    cookieStore.set(MOCK_SESSION_COOKIE, result.user.id, { httpOnly: true, sameSite: "lax", path: "/" });
    redirect(`/${result.user.tenantSlug}`);
  }
  const baseSlug = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 48) || "clinica";
  const slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
  try {
    const result = await auth.signUp.email({ name, email, password });
    if (result.error) return { status: "error", message: result.error.message || "No se pudo crear la cuenta." };
    const signInResult = await auth.signIn.email({ email, password });
    if (signInResult.error) return { status: "error", message: "La cuenta se creó, pero no se pudo iniciar la sesión automáticamente." };
    const { data: session } = await auth.getSession();
    const userId = session?.user?.id;
    if (!userId) return { status: "error", message: "La cuenta se creó, pero no se pudo preparar la clínica." };
    const db = getDb();
    const tenant = await db.query<{ id: string }>(`insert into identity.tenants (slug, legal_name, plan_code, status) values ($1,$2,$3,$4) returning id`, [slug, name, plan, plan === "free" ? "trial" : "active"]);
    const tenantId = tenant.rows[0]?.id;
    if (!tenantId) return { status: "error", message: "No se pudo preparar la clínica." };
    await db.query(`insert into identity.profiles (user_id, tenant_id, role, display_name) values ($1,$2,'clinic_admin'::identity.app_role,$3) on conflict (user_id) do update set tenant_id=excluded.tenant_id, role=excluded.role, display_name=excluded.display_name`, [userId, tenantId, name]);
  } catch { return { status: "error", message: "No se pudo crear la cuenta. Intenta nuevamente." }; }
  redirect(`/${slug}`);
}
