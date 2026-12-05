import { cookies } from "next/headers";

export const DEMO_MODE = process.env.VETCLOUD_DEMO_MODE !== "false";
export const MOCK_SESSION_COOKIE = "vetcloud_demo_session";
export const MOCK_CLINICS_COOKIE = "vetcloud_demo_clinics";

export type MockRole = "super_admin" | "clinic_admin" | "veterinarian" | "receptionist" | "guardian";
export type MockUser = { id: string; name: string; email: string; password: string; role: MockRole; tenantId: string; tenantSlug: string; tenantName: string; phone?: string };
export type MockClinic = { id: string; name: string; slug: string; adminEmail: string; temporaryPassword?: string; plan: "free" | "basic" | "pro"; status: "trial" | "active" | "suspended"; createdAt: string; patients: number; revenue: number; renewal: string };

const state = globalThis as typeof globalThis & { __vetCloudMock?: { users: MockUser[]; clinics: MockClinic[] } };
state.__vetCloudMock ??= {
  users: [{ id: "mock-super-admin", name: "SuperAdministrador", email: "superadmin@vetcloud.academico", password: "VetCloud.Super2026!Demo", role: "super_admin", tenantId: "platform", tenantSlug: "admin", tenantName: "VetCloud" }, { id: "mock-clinic-admin", name: "Administrador general", email: "admin.general@vetcloud.academico", password: "VetCloud.Admin2026!Demo", role: "clinic_admin", tenantId: "mock-demo", tenantSlug: "demo", tenantName: "Clínica VetCloud" }],
  clinics: [{ id: "mock-demo", name: "Clínica VetCloud", slug: "demo", adminEmail: "admin.general@vetcloud.academico", plan: "free", status: "trial", createdAt: "04/12/2026", patients: 0, revenue: 0, renewal: "Renovación en 14 días" }],
};

export function mockState() { return state.__vetCloudMock!; }
export function findMockUser(email: string, password: string) { return mockState().users.find((user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password); }
export function registerMockClinic(name: string, email: string, password: string, plan: "free" | "basic" | "pro" = "free") {
  const id = `mock-${Date.now()}`;
  const slug = `${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 48) || "clinica"}-${Date.now().toString().slice(-4)}`;
  const clinic: MockClinic = { id, name, slug, adminEmail: email, plan, status: plan === "free" ? "trial" : "active", createdAt: new Date().toLocaleDateString("es-PE"), patients: 0, revenue: plan === "basic" ? 29 : plan === "pro" ? 69 : 0, renewal: plan === "free" ? "Renovación en 14 días" : "30 días" };
  mockState().clinics.unshift(clinic);
  mockState().users.push({ id: `mock-user-${Date.now()}`, name, email, password, role: "clinic_admin", tenantId: id, tenantSlug: slug, tenantName: name });
  return { clinic, user: mockState().users.at(-1)! };
}
export function findMockUserBySession(id: string) { return mockState().users.find((user) => user.id === id); }
async function getMockStaffUsersFromCookies() {
  const all = (await cookies()).getAll().filter((item) => item.name.startsWith("vetcloud_demo_staff_"));
  return all.flatMap((item) => { try { return JSON.parse(decodeURIComponent(item.value)) as Array<MockUser & { tenantSlug: string; tenantName: string; tenantId: string }>; } catch { return []; } });
}
export async function findMockUserForCredentials(email: string, password: string) {
  const staticUser = findMockUser(email, password);
  if (staticUser) return staticUser;
  const staffUser = (await getMockStaffUsersFromCookies()).find((user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password);
  if (staffUser) return { ...staffUser, id: `mock-staff-${staffUser.id}` };
  const clinic = (await getMockClinicsFromCookie()).find((item) => item.adminEmail.toLowerCase() === email.toLowerCase() && item.temporaryPassword === password);
  return clinic ? { id: `mock-clinic-session-${clinic.id}`, name: clinic.name, email: clinic.adminEmail, password, role: "clinic_admin" as const, tenantId: clinic.id, tenantSlug: clinic.slug, tenantName: clinic.name } : undefined;
}
export async function getMockSessionUser() {
  if (!DEMO_MODE) return undefined;
  const id = (await cookies()).get(MOCK_SESSION_COOKIE)?.value;
  const staticUser = id ? findMockUserBySession(id) : undefined;
  if (staticUser) return staticUser;
  if (id?.startsWith("mock-staff-")) {
    const staffUser = (await getMockStaffUsersFromCookies()).find((user) => `mock-staff-${user.id}` === id);
    if (staffUser) return { ...staffUser, id };
  }
  if (!id?.startsWith("mock-clinic-session-")) return undefined;
  const clinic = (await getMockClinicsFromCookie()).find((item) => item.id === id.replace("mock-clinic-session-", ""));
  return clinic ? { id, name: clinic.name, email: clinic.adminEmail, password: clinic.temporaryPassword ?? "", role: "clinic_admin" as const, tenantId: clinic.id, tenantSlug: clinic.slug, tenantName: clinic.name } : undefined;
}
export async function getMockClinicsFromCookie() {
  if (!DEMO_MODE) return [];
  const raw = (await cookies()).get(MOCK_CLINICS_COOKIE)?.value;
  if (!raw) return [];
  try { return JSON.parse(decodeURIComponent(raw)) as MockClinic[]; } catch { return []; }
}
