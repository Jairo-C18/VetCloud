"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { canAccessModule, type ClinicModule, type ClinicRole } from "@/lib/role-permissions";

const items: Array<[string, string, string, ClinicModule]> = [
  ["", "01", "Resumen", "dashboard"],
  ["pacientes", "02", "Pacientes", "patients"],
  ["agenda", "03", "Agenda", "agenda"],
  ["atencion", "04", "Sala de atención", "care"],
  ["historia", "05", "Historias clínicas", "history"],
  ["inventario", "06", "Inventario", "inventory"],
  ["facturacion", "07", "Facturación", "billing"],
  ["reportes", "08", "Reportes", "reports"],
  ["usuarios", "09", "Usuarios", "users"],
];

export function SidebarNav({ tenantSlug, role, demoMode }: { tenantSlug: string; role: ClinicRole; demoMode: boolean }) {
  const pathname = usePathname();
  return <nav className="app-nav" aria-label="Navegación principal">{items.filter(([, , , module]) => canAccessModule(role, module, demoMode)).map(([segment, icon, label]) => {
    const href = segment ? `/${tenantSlug}/${segment}` : `/${tenantSlug}`;
    const active = segment ? pathname.startsWith(href) : pathname === href;
    return <Link className={active ? "active" : undefined} href={href} key={href} aria-current={active ? "page" : undefined}><span aria-hidden="true">{icon}</span>{label}</Link>;
  })}</nav>;
}
