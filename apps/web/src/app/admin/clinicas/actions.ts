"use server";

import { cookies } from "next/headers";
import { DEMO_MODE, getMockClinicsFromCookie, MOCK_CLINICS_COOKIE } from "@/lib/mock-mode";

export async function persistDemoClinic(name: string, adminEmail: string, temporaryPassword: string, plan: "free" | "basic" | "pro") {
  if (!DEMO_MODE) return;
  const slug = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const clinic = { id: `demo-${Date.now()}`, name, slug, adminEmail, temporaryPassword, plan, status: plan === "free" ? "trial" : "active", createdAt: new Date().toLocaleDateString("es-PE"), patients: 0, revenue: plan === "basic" ? 29 : plan === "pro" ? 69 : 0, renewal: plan === "free" ? "Sin cobro" : "30 días" };
  const previous = await getMockClinicsFromCookie();
  (await cookies()).set(MOCK_CLINICS_COOKIE, encodeURIComponent(JSON.stringify([clinic, ...previous])), { sameSite: "lax", path: "/" });
  return clinic;
}
