"use client";

import Link from "next/link";
import { canAccessModule, canManageModule } from "@/lib/role-permissions";
import { useDemoStore } from "./demo-store";

export function DashboardDemo({ tenantSlug }: { tenantSlug: string }) {
  const { role, visiblePatients, visibleAppointments, consultations, products, invoices } = useDemoStore();
  const pendingAppointments = visibleAppointments.filter((appointment) => appointment.status === "scheduled" || appointment.status === "confirmed").length;
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const stats = role === "guardian"
    ? [
      { label: "Tus mascotas", value: String(visiblePatients.length), detail: "Asociadas a tu correo" },
      { label: "Citas programadas", value: String(pendingAppointments), detail: "De tus mascotas" },
    ]
    : role === "veterinarian"
      ? [
        { label: "Pacientes", value: String(visiblePatients.length), detail: "De la clínica" },
        { label: "Citas programadas", value: String(pendingAppointments), detail: "En la agenda" },
        { label: "Historias clínicas", value: String(consultations.length), detail: "Consultas registradas" },
      ]
      : role === "receptionist"
        ? [
          { label: "Pacientes", value: String(visiblePatients.length), detail: "Fichas registradas" },
          { label: "Citas programadas", value: String(pendingAppointments), detail: "En la agenda" },
          { label: "Productos", value: String(products.length), detail: "En inventario" },
          { label: "Facturación", value: `S/ ${total.toFixed(2)}`, detail: `${invoices.length} ventas` },
        ]
        : [
          { label: "Pacientes registrados", value: String(visiblePatients.length), detail: "Mascotas activas" },
          { label: "Citas programadas", value: String(pendingAppointments), detail: "En la agenda" },
          { label: "Historias clínicas", value: String(consultations.length), detail: "Consultas registradas" },
          { label: "Facturación", value: `S/ ${total.toFixed(2)}`, detail: `${products.length} productos en inventario` },
        ];
  const shortcuts = [
    { module: "patients" as const, href: `/${tenantSlug}/pacientes`, title: role === "guardian" ? "Tus mascotas" : "Pacientes", detail: `${visiblePatients.length} fichas disponibles` },
    { module: "agenda" as const, href: `/${tenantSlug}/agenda`, title: role === "guardian" ? "Solicitar una cita" : "Agenda", detail: `${pendingAppointments} citas programadas` },
    ...(canAccessModule(role, "care", true) ? [{ module: "care" as const, href: `/${tenantSlug}/atencion`, title: "Sala de atención", detail: "Atender la agenda del día" }] : []),
    ...(canAccessModule(role, "history", true) ? [{ module: "history" as const, href: `/${tenantSlug}/historia`, title: "Historias clínicas", detail: role === "guardian" ? "Consultar atenciones de tus mascotas" : "Registrar consultas SOAP" }] : []),
    ...(canAccessModule(role, "inventory", true) ? [{ module: "inventory" as const, href: `/${tenantSlug}/inventario`, title: "Inventario", detail: `${products.length} productos` }] : []),
    ...(canAccessModule(role, "billing", true) ? [{ module: "billing" as const, href: `/${tenantSlug}/facturacion`, title: "Facturación", detail: "Registrar y consultar cobros" }] : []),
    ...(canAccessModule(role, "reports", true) ? [{ module: "reports" as const, href: `/${tenantSlug}/reportes`, title: "Reportes", detail: "Indicadores operativos y de caja" }] : []),
  ];

  return <div className="dashboard-page">
    <section className="dashboard-welcome"><div><p className="eyebrow">PANEL DE CONTROL</p><h1>{role === "guardian" ? "Bienvenido a tu espacio" : "Resumen de tu clínica"}</h1><p>{role === "guardian" ? "Consulta tus mascotas, registra una nueva y revisa sus atenciones." : "Consulta la información disponible para tu rol y continúa donde lo dejaste."}</p></div>{canManageModule(role, "patients", true) && <Link className="button primary" href={`/${tenantSlug}/pacientes/nuevo`}>+ {role === "guardian" ? "Registrar mascota" : "Registrar paciente"}</Link>}</section>
    <section className="dashboard-stats">{stats.map((item) => <article className="stat-card" key={item.label}><div><p>{item.label}</p><strong>{item.value}</strong><small>{item.detail}</small></div></article>)}</section>
    <section className="dashboard-columns">
      <article className="dashboard-panel"><p className="eyebrow">ACCESOS DISPONIBLES</p><h2>{role === "guardian" ? "Tu atención" : "Operación de la clínica"}</h2><div className="quick-actions">{shortcuts.filter((item) => canAccessModule(role, item.module, true)).map((item) => <Link href={item.href} key={item.module}><strong>{item.title}</strong><small>{item.detail}</small></Link>)}</div></article>
      <article className="dashboard-panel"><p className="eyebrow">FUNCIONES DEL ROL</p><h2>{role === "clinic_admin" ? "Administración completa" : role === "veterinarian" ? "Atención médica" : role === "receptionist" ? "Recepción y caja" : "Acceso de tutor"}</h2><div className="quick-actions">
        {canManageModule(role, "agenda", true) && <Link href={`/${tenantSlug}/agenda`}><strong>{role === "guardian" ? "Solicitar cita" : "Gestionar agenda"}</strong><small>{role === "guardian" ? "Elige mascota, horario y motivo" : "Agendar y organizar turnos"}</small></Link>}
        {canAccessModule(role, "care", true) && <Link href={`/${tenantSlug}/atencion`}><strong>Abrir sala de atención</strong><small>Revisar pacientes, responsables y estados</small></Link>}
        {canManageModule(role, "history", true) && <Link href={`/${tenantSlug}/historia`}><strong>Actualizar historia</strong><small>Registrar una consulta SOAP</small></Link>}
        {role === "guardian" && canAccessModule(role, "history", true) && <Link href={`/${tenantSlug}/historia`}><strong>Ver historial clínico</strong><small>Consultar las atenciones de tus mascotas</small></Link>}
        {canManageModule(role, "billing", true) && <Link href={`/${tenantSlug}/facturacion`}><strong>Registrar cobro</strong><small>Asociar una venta a un paciente</small></Link>}
        {canManageModule(role, "users", true) && <Link href={`/${tenantSlug}/usuarios`}><strong>Usuarios y accesos</strong><small>Crear cuentas para el equipo</small></Link>}
      </div></article>
    </section>
  </div>;
}
