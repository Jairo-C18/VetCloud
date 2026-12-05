import Link from "next/link";
import { requireSuperAdmin } from "./access";
import { signOut } from "../[tenantSlug]/session-actions";
import "../dashboard.css";
import "./admin.css";
import "./admin-demo.css";
import "./credentials-demo.css";

const links = [["/admin", "Resumen"], ["/admin/clinicas", "Clínicas"], ["/admin/planes", "Planes y pagos"], ["/admin/metricas", "Métricas globales"]] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  return <div className="platform-shell"><aside className="platform-sidebar"><Link className="platform-brand" href="/admin"><span>✚</span> VetCloud</Link><p className="platform-label">ADMINISTRACIÓN GLOBAL</p><nav className="platform-nav">{links.map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}</nav><form action={signOut} className="platform-logout"><button type="submit">Cerrar sesión</button></form></aside><div className="platform-main"><header className="platform-topbar"><div><strong>VetCloud</strong><span> / Administración de la plataforma</span></div><span className="platform-role">SuperAdministrador</span></header><main className="platform-content">{children}</main></div></div>;
}
