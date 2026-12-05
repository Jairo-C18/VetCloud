import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { InviteUserForm } from "./invite-user-form";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";
export const dynamic = "force-dynamic";
const labels: Record<string,string> = { clinic_admin: "Administrador", veterinarian: "Doctor veterinario", receptionist: "Secretaria", guardian: "Tutor" };
export default async function UsersPage({ params }: { params: Promise<{ tenantSlug: string }> }) {
  const [{ tenantSlug }, context] = await Promise.all([params, getVetCloudContext()]);
  if (!context || tenantSlug !== context.tenantSlug) redirect("/ingresar");
  if (!canAccessClinicModule(context.role, "users")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <DemoView tenantSlug={tenantSlug} kind="usuarios" items={[{ label: "Administradores", value: "1", detail: "Acceso principal" }, { label: "Doctores", value: "0", detail: "Sin usuarios todavía" }, { label: "Secretaría y tutores", value: "0", detail: "Puedes agregarlos" }]} />;
  const db = getDb();
  const [members, invitations] = await Promise.all([
    db.query<{ email: string; name: string; role: string }>(`select coalesce(u.email,'') as email, coalesce(p.display_name,'Usuario') as name, p.role from identity.profiles p left join neon_auth.user u on u.id=p.user_id where p.tenant_id=$1 and p.role <> 'super_admin' order by p.created_at`, [context.tenantId]),
    db.query<{ id:string; email:string; displayName:string; role:string; createdAt:string }>(`select id,email,"display_name" as "displayName",role,created_at as "createdAt" from identity.clinic_invitations where tenant_id=$1 and status='pending' order by created_at desc`, [context.tenantId]),
  ]);
  return <div className="module-page users-page"><div className="module-heading"><div><p className="eyebrow">EQUIPO DE LA CLÍNICA</p><h1>Usuarios y accesos</h1><p>Invita a las personas que trabajan con tu clínica y asigna el acceso que necesitan.</p></div></div><div className="users-layout"><section className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">PERSONAL ACTIVO</p><h2>Usuarios de la clínica</h2></div><span className="result-count">{members.rows.length} usuarios</span></div><div className="users-list">{members.rows.map((member) => <article className="user-row" key={member.email}><span className="user-avatar">{member.name.slice(0,1).toUpperCase()}</span><div><strong>{member.name}</strong><small>{member.email}</small></div><b>{labels[member.role] ?? member.role}</b></article>)}</div></section><section className="dashboard-panel"><p className="eyebrow">NUEVO ACCESO</p><h2>Invitar usuario</h2><p className="form-help">La persona recibirá instrucciones para crear su acceso.</p><InviteUserForm /></section></div>{invitations.rows.length > 0 && <section className="dashboard-panel pending-invitations"><div className="panel-heading"><div><p className="eyebrow">PENDIENTES</p><h2>Invitaciones enviadas</h2></div></div>{invitations.rows.map((item) => <article className="user-row" key={item.id}><span className="user-avatar pending">+</span><div><strong>{item.displayName}</strong><small>{item.email}</small></div><b>{labels[item.role] ?? item.role}</b><span className="invitation-status">Pendiente</span></article>)}</section>}</div>;
}
