import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { DEMO_MODE, getMockSessionUser } from "@/lib/mock-mode";
import { canAccessModule, canManageModule, type ClinicModule } from "@/lib/role-permissions";

export type VetCloudContext = { userId: string; email: string; displayName: string; phone?: string; tenantId: string; tenantSlug: string; tenantName: string; role: "super_admin" | "clinic_admin" | "veterinarian" | "receptionist" | "guardian" };

export async function getVetCloudContext(): Promise<VetCloudContext | null> {
  if (DEMO_MODE) {
    const user = await getMockSessionUser();
    return user ? { userId: user.id, email: user.email ?? "", displayName: user.name, phone: user.phone ?? "", tenantId: user.tenantId, tenantSlug: user.tenantSlug, tenantName: user.tenantName, role: user.role } : null;
  }
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) return null;
  const db = getDb();
  const existing = await db.query<VetCloudContext>(`select p.user_id as "userId", u.email, coalesce(p.display_name,'Usuario') as "displayName", p.tenant_id as "tenantId", t.slug as "tenantSlug", t.legal_name as "tenantName", p.role from identity.profiles p join identity.tenants t on t.id = p.tenant_id join neon_auth.user u on u.id = p.user_id where p.user_id = $1`, [user.id]);
  if (existing.rows[0]) return existing.rows[0];
  const created = await db.query<VetCloudContext>(`insert into identity.profiles (user_id, tenant_id, role, display_name) select $1, t.id, 'clinic_admin'::identity.app_role, $2 from identity.tenants t where t.slug = 'demo' on conflict (user_id) do update set display_name = excluded.display_name returning user_id as "userId", $3 as email, coalesce(display_name,'Usuario') as "displayName", tenant_id as "tenantId", 'demo' as "tenantSlug", (select legal_name from identity.tenants where slug='demo') as "tenantName", role`, [user.id, user.name || user.email, user.email ?? ""]);
  return created.rows[0] ?? null;
}
export function canManagePatients(role: VetCloudContext["role"]): boolean { return role !== "super_admin" && role !== "guardian" && canManageModule(role, "patients", DEMO_MODE); }
export function canOperateClinical(role: VetCloudContext["role"]): boolean { return role !== "super_admin" && role !== "guardian" && canManageModule(role, "agenda", DEMO_MODE); }
export function canManageClinicalHistory(role: VetCloudContext["role"]): boolean { return role !== "super_admin" && canManageModule(role, "history", DEMO_MODE); }
export function canManageInventory(role: VetCloudContext["role"]): boolean { return role !== "super_admin" && canManageModule(role, "inventory", DEMO_MODE); }
export function canManageBilling(role: VetCloudContext["role"]): boolean { return role !== "super_admin" && canManageModule(role, "billing", DEMO_MODE); }
export function canAccessClinicModule(role: VetCloudContext["role"], module: ClinicModule): boolean {
  return role !== "super_admin" && canAccessModule(role, module, DEMO_MODE);
}
