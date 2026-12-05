import { requireSuperAdmin } from "../access";
import { ClinicsDemo } from "../clinics-demo";
import { getDb } from "@/lib/db";
import { DEMO_MODE, getMockClinicsFromCookie, mockState } from "@/lib/mock-mode";

type ClinicRow = {
  id: string;
  name: string;
  slug: string;
  plan: "free" | "basic" | "pro";
  status: "trial" | "active" | "suspended";
  createdAt: string;
  adminEmail: string;
};

export default async function AdminClinicsPage() {
  await requireSuperAdmin();
  if (DEMO_MODE) {
    const cookieClinics = await getMockClinicsFromCookie();
    const clinics = Array.from(new Map([...cookieClinics, ...mockState().clinics].map((clinic) => [clinic.id, clinic])).values());
    return <ClinicsDemo initialClinics={clinics.map((clinic) => ({ ...clinic, temporaryPassword: "", renewal: clinic.renewal }))} />;
  }
  const db = getDb();
  const result = await db.query<ClinicRow>(`
    select t.id,
           t.legal_name as name,
           t.slug,
           t.plan_code as plan,
           t.status,
           to_char(t.created_at, 'DD/MM/YYYY') as "createdAt",
           coalesce(admin.email, '') as "adminEmail"
    from identity.tenants t
    left join lateral (
      select u.email
      from identity.profiles p
      join neon_auth.user u on u.id = p.user_id
      where p.tenant_id = t.id and p.role = 'clinic_admin'::identity.app_role
      order by p.created_at asc
      limit 1
    ) admin on true
    order by t.created_at desc
  `);
  const clinics = result.rows.map((clinic) => ({
    ...clinic,
    temporaryPassword: "",
    patients: 0,
    revenue: 0,
    renewal: clinic.plan === "free" ? "Sin costo" : "Pendiente de renovación",
  }));
  return <ClinicsDemo initialClinics={clinics} />;
}
