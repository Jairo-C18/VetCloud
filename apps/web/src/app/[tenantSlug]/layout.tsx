import Link from "next/link";
import { redirect } from "next/navigation";
import { getVetCloudContext } from "@/lib/vetcloud-context";
import { SidebarNav } from "./sidebar-nav";
import { signOut } from "./session-actions";
import { DemoProvider } from "./demo-store";
import { DEMO_MODE } from "@/lib/mock-mode";

export default async function TenantLayout({ children, params }: { children: React.ReactNode; params: Promise<{ tenantSlug: string }> }) {
  const [{ tenantSlug }, context] = await Promise.all([params, getVetCloudContext()]);
  if (!context) redirect("/ingresar");
  if (context.role === "super_admin") redirect("/admin");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}`);
  const initials = (context.tenantName.slice(0, 2) || "VC").toUpperCase();
  const roleLabels = { clinic_admin: "Administrador de clínica", veterinarian: "Doctor veterinario", receptionist: "Secretaría", guardian: "Tutor" };
  return <DemoProvider tenantSlug={tenantSlug} tenantId={context.tenantId} tenantName={context.tenantName} displayName={context.displayName} phone={context.phone ?? ""} role={context.role} email={context.email}><div className="app-shell"><aside className="app-sidebar"><Link className="app-brand" href={`/${tenantSlug}`}><span className="app-brand-mark">✚</span><span>Vet<span>Cloud</span></span></Link><p className="app-sidebar-label">GESTIÓN DE CLÍNICA</p><SidebarNav tenantSlug={tenantSlug} role={context.role} demoMode={DEMO_MODE} /><div className="app-sidebar-footer"><form action={signOut}><button className="logout-button" type="submit">Cerrar sesión</button></form></div></aside><div className="app-main"><header className="app-topbar"><div><p className="app-breadcrumb">{context.tenantName} /</p><strong>Espacio de trabajo</strong></div><div className="app-user"><span className="app-avatar">{initials}</span><div><strong>{roleLabels[context.role]}</strong><small>{context.tenantName}</small></div></div></header><main className="app-content">{children}</main></div></div></DemoProvider>;
}
