"use client";

import Link from "next/link";
import { useState } from "react";
import { appointmentStatusLabel } from "@vetcloud/appointments";
import { canManageModule, type ClinicModule } from "@/lib/role-permissions";
import { formatAppointmentDate, localDateKey, todayLocalDateKey } from "./appointment-utils";
import { useDemoStore } from "./demo-store";
import { getDemoUserRoleCounts } from "./user-role-counts";

type Kind = "agenda" | "facturacion" | "historia" | "inventario" | "reportes" | "usuarios" | "pacientes";
const headings: Record<Kind, [string, string, string]> = {
  agenda: ["OPERACIÓN CLÍNICA", "Agenda", "Organiza consultas, horarios y atención."],
  facturacion: ["ADMINISTRACIÓN Y CAJA", "Facturación", "Registra ventas y consulta el movimiento de caja."],
  historia: ["ATENCIÓN MÉDICA", "Historias clínicas", "Documenta la evolución e indicaciones."],
  inventario: ["OPERACIÓN Y SUMINISTROS", "Inventario", "Controla medicamentos, vacunas e insumos."],
  reportes: ["VISIÓN DEL NEGOCIO", "Reportes", "Consulta indicadores de tu clínica."],
  usuarios: ["EQUIPO DE LA CLÍNICA", "Usuarios y accesos", "Agrega doctores, secretaría y tutores."],
  pacientes: ["REGISTRO CLÍNICO", "Pacientes", "Gestiona mascotas y tutores."],
};
const moduleByKind: Record<Kind, ClinicModule> = {
  agenda: "agenda",
  facturacion: "billing",
  historia: "history",
  inventario: "inventory",
  reportes: "reports",
  usuarios: "users",
  pacientes: "patients",
};

function SelectPatient({
  value,
  onChange,
  patients,
}: {
  value: string;
  onChange: (value: string) => void;
  patients: ReturnType<typeof useDemoStore>["visiblePatients"];
}) {
  return <label>Paciente<select required value={value} onChange={(event) => onChange(event.target.value)}><option value="">Selecciona una mascota</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.pet} · {patient.guardian}</option>)}</select></label>;
}

function Field({
  name,
  label,
  placeholder,
  value,
  set,
  type = "text",
  required = true,
}: {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  set: (name: string, value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return <label>{label}<input required={required} minLength={name === "password" ? 8 : undefined} type={type} placeholder={placeholder} value={value} onChange={(event) => set(name, event.target.value)} /></label>;
}

export function DemoView({
  tenantSlug,
  kind,
  items,
  action,
}: {
  tenantSlug: string;
  kind: Kind;
  items: Array<{ label: string; value: string; detail: string }>;
  action?: { href: string; label: string };
}) {
  const store = useDemoStore();
  const [form, setForm] = useState<Record<string, string>>({});
  const [patientId, setPatientId] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [eyebrow, title, description] = headings[kind];
  const canWrite = canManageModule(store.role, moduleByKind[kind], true);
  const set = (name: string, value: string) => setForm((current) => ({ ...current, [name]: value }));
  const clear = (message: string) => {
    setForm({});
    setPatientId("");
    setNotice(message);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canWrite) return;
    if (kind === "pacientes") {
      store.addPatient({ pet: form.pet || "", guardian: form.guardian || "", species: form.species || "", phone: form.phone || "", email: form.email || "" });
      clear("Paciente y tutor agregados a la clínica.");
    } else if (kind === "usuarios") {
      store.addUser({ name: form.name || "", email: form.email || "", password: form.password || "", role: form.role || "", phone: form.phone || "" });
      clear("Usuario creado dentro de esta clínica.");
    } else if (kind === "agenda") {
      const assignedDoctor = store.users.find((user) => user.email === form.doctorEmail);
      store.addAppointment({
        patientId,
        doctor: store.role === "guardian" ? "Por asignar" : assignedDoctor?.name || "Sin asignar",
        doctorEmail: store.role === "guardian" ? null : assignedDoctor?.email || null,
        date: form.date || "",
        reason: form.reason || "",
      });
      clear(store.role === "guardian" ? "Solicitud de cita registrada correctamente." : "Cita agendada correctamente.");
    } else if (kind === "historia") {
      store.addConsultation({ patientId, doctor: form.doctor || "", subjective: form.subjective || "", objective: form.objective || "", assessment: form.assessment || "", plan: form.plan || "", weight: form.weight || "", temperature: form.temperature || "" });
      clear("Consulta guardada en la historia.");
    } else if (kind === "inventario") {
      store.addProduct({ name: form.name || "", category: form.category || "", stock: Number(form.stock || 0), minimum: Number(form.minimum || 0), unit: form.unit || "unidad", expiration: form.expiration || "" });
      clear("Producto agregado al inventario.");
    } else if (kind === "facturacion") {
      store.addInvoice({ patientId, description: form.description || "", amount: Number(form.amount || 0) });
      clear("Venta registrada en la caja.");
    }
  };

  const patientName = (id: string) => store.patients.find((patient) => patient.id === id)?.pet || "Paciente";
  const patientRows = store.visiblePatients.filter((patient) => `${patient.pet} ${patient.guardian}`.toLowerCase().includes(query.toLowerCase()));
  const total = store.invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const todaysAppointments = store.visibleAppointments.filter((appointment) => localDateKey(appointment.date) === todayLocalDateKey() && appointment.status !== "cancelled" && appointment.status !== "no_show");
  const nextAppointment = store.visibleAppointments
    .filter((appointment) => new Date(appointment.date).getTime() >= Date.now() && appointment.status !== "cancelled" && appointment.status !== "no_show")
    .sort((left, right) => left.date.localeCompare(right.date))[0];
  const doctors = store.users.filter((user) => user.role === "Doctor veterinario");
  const userCounts = getDemoUserRoleCounts(store.users, store.role === "clinic_admin");
  const doctorField = <label>Veterinario asignado<select value={form.doctorEmail || ""} onChange={(event) => set("doctorEmail", event.target.value)}><option value="">Sin asignar (se puede asignar después)</option>{doctors.map((doctor) => <option key={doctor.id} value={doctor.email}>{doctor.name}</option>)}</select></label>;
  const patientField = <SelectPatient value={patientId} onChange={setPatientId} patients={store.visiblePatients} />;

  let fields: React.ReactNode = null;
  if (kind === "pacientes") fields = <><Field name="pet" label="Nombre de la mascota" placeholder="Luna" value={form.pet || ""} set={set} /><Field name="guardian" label="Nombre del tutor" placeholder="Andrea Silva" value={form.guardian || ""} set={set} /><Field name="species" label="Especie" placeholder="Perro o gato" value={form.species || ""} set={set} /><Field name="phone" label="Teléfono" placeholder="+51 999 999 999" value={form.phone || ""} set={set} /><Field name="email" label="Correo del tutor" placeholder="tutor@correo.com" value={form.email || ""} set={set} type="email" /></>;
  if (kind === "usuarios") fields = <><Field name="name" label="Nombre completo" placeholder="Andrea Silva" value={form.name || ""} set={set} /><Field name="email" label="Correo" placeholder="usuario@clinica.com" value={form.email || ""} set={set} type="email" /><Field name="password" label="Contraseña" placeholder="Mínimo 8 caracteres" value={form.password || ""} set={set} type="password" /><label>Rol<select required value={form.role || ""} onChange={(event) => set("role", event.target.value)}><option value="">Selecciona un rol</option><option>Doctor veterinario</option><option>Secretaría</option><option>Tutor</option></select></label><Field name="phone" label="Teléfono" placeholder="+51 999 999 999" value={form.phone || ""} set={set} /></>;
  if (kind === "agenda") fields = <>{patientField}{store.role === "guardian" ? <p className="form-help">La clínica confirmará el horario solicitado.</p> : doctorField}<Field name="date" label="Fecha y hora" placeholder="Selecciona fecha" value={form.date || ""} set={set} type="datetime-local" /><Field name="reason" label="Motivo" placeholder="Consulta general" value={form.reason || ""} set={set} /><Field name="notes" label="Notas" placeholder="Información adicional" value={form.notes || ""} set={set} required={false} /></>;
  if (kind === "historia") fields = <>{patientField}{doctorField}<Field name="subjective" label="S · Subjetivo" placeholder="Lo que refiere el tutor" value={form.subjective || ""} set={set} /><Field name="objective" label="O · Objetivo" placeholder="Hallazgos del examen" value={form.objective || ""} set={set} /><Field name="assessment" label="A · Análisis" placeholder="Diagnóstico o evaluación" value={form.assessment || ""} set={set} /><Field name="plan" label="P · Plan" placeholder="Tratamiento e indicaciones" value={form.plan || ""} set={set} /><div className="field-row"><Field name="weight" label="Peso (kg)" placeholder="0.0" value={form.weight || ""} set={set} type="number" required={false} /><Field name="temperature" label="Temperatura" placeholder="38.5" value={form.temperature || ""} set={set} type="number" required={false} /></div></>;
  if (kind === "inventario") fields = <><Field name="name" label="Nombre del producto" placeholder="Vacuna antirrábica" value={form.name || ""} set={set} /><Field name="category" label="Categoría" placeholder="Medicamento, vacuna o insumo" value={form.category || ""} set={set} /><div className="field-row"><Field name="stock" label="Stock inicial" placeholder="0" value={form.stock || ""} set={set} type="number" /><Field name="minimum" label="Stock mínimo" placeholder="5" value={form.minimum || ""} set={set} type="number" /></div><Field name="unit" label="Unidad" placeholder="unidad" value={form.unit || ""} set={set} /><Field name="expiration" label="Vencimiento" placeholder="Selecciona fecha" value={form.expiration || ""} set={set} type="date" required={false} /></>;
  if (kind === "facturacion") fields = <>{patientField}<Field name="description" label="Concepto" placeholder="Consulta, vacuna o servicio" value={form.description || ""} set={set} /><Field name="amount" label="Total (S/)" placeholder="0.00" value={form.amount || ""} set={set} type="number" /></>;

  const activity = kind === "agenda"
    ? store.visibleAppointments.map((item) => <article key={item.id}><strong>{patientName(item.patientId)}</strong><small>{item.reason} · {formatAppointmentDate(item.date)} · {item.doctor || "Sin asignar"} · {appointmentStatusLabel(item.status)}</small></article>)
    : kind === "historia"
      ? store.consultations.map((item) => <article key={item.id}><strong>{patientName(item.patientId)}</strong><small>{item.assessment} · {item.plan}</small></article>)
      : kind === "inventario"
        ? store.products.map((item) => <article key={item.id}><strong>{item.name}</strong><small>{item.stock} {item.unit} · mínimo {item.minimum}</small></article>)
        : kind === "usuarios"
          ? store.users.map((item) => <article key={item.id}><strong>{item.name}</strong><small>{item.role} · {item.email}</small></article>)
          : store.invoices.map((item) => <article key={item.id}><strong>{item.description}</strong><small>{patientName(item.patientId)} · S/ {item.amount.toFixed(2)}</small></article>);

  const metricValue = (label: string, fallback: string) => {
    if (label === "Citas de hoy") return String(todaysAppointments.length);
    if (label === "Próximo turno") return nextAppointment ? formatAppointmentDate(nextAppointment.date) : "—";
    if (label === "Atenciones") return String(todaysAppointments.filter((appointment) => appointment.status === "in_consultation" || appointment.status === "completed").length);
    if (label === "Facturación") return `S/ ${total.toFixed(2)}`;
    if (label === "Pacientes") return String(store.visiblePatients.length);
    if (label.includes("Cita")) return String(store.visibleAppointments.length);
    if (label.includes("Consulta")) return String(store.consultations.length);
    if (label === "Doctores") return String(userCounts.doctors);
    if (label === "Productos") return String(store.products.length);
    if (label === "Stock bajo") return String(store.products.filter((product) => product.stock <= product.minimum).length);
    if (label === "Ventas registradas") return String(store.invoices.length);
    if (label === "Administradores") return String(userCounts.administrators);
    if (label === "Secretaría y tutores") return String(userCounts.secretariesAndGuardians);
    return fallback;
  };
  const metricDetail = (label: string, fallback: string) => {
    if (label === "Doctores") return userCounts.doctors ? `${userCounts.doctors} registrados` : "Sin usuarios todavía";
    if (label === "Secretaría y tutores") {
      if (userCounts.secretariesAndGuardians === 0) return "Puedes agregarlos";
      const secretaryLabel = userCounts.secretaries === 1 ? "secretaría" : "secretarías";
      const guardianLabel = userCounts.guardians === 1 ? "tutor" : "tutores";
      return `${userCounts.secretaries} ${secretaryLabel} · ${userCounts.guardians} ${guardianLabel}`;
    }
    return fallback;
  };
  const chartItems = [
    { label: "Citas", value: store.appointments.length },
    { label: "Consultas", value: store.consultations.length },
    { label: "Pacientes", value: store.patients.length },
    { label: "Productos", value: store.products.length },
    { label: "Ventas", value: store.invoices.length },
  ];
  const chartMax = Math.max(...chartItems.map((item) => item.value), 1);

  return <div className="module-page">
    <div className="module-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div><div className="module-heading-actions">{kind === "agenda" && canManageModule(store.role, "care", true) && <Link className="button secondary" href={`/${tenantSlug}/atencion`}>Sala de atención</Link>}{action && canManageModule(store.role, "patients", true) && <Link className="button primary" href={action.href}>{action.label}</Link>}</div></div>
    <section className="report-grid">{items.map((item) => <article key={item.label}><p>{item.label}</p><strong>{metricValue(item.label, item.value)}</strong><small>{metricDetail(item.label, item.detail)}</small></article>)}</section>
    {kind === "reportes" ? <section className="demo-report-grid">
      <article className="dashboard-panel"><p className="eyebrow">ACTIVIDAD DE LA CLÍNICA</p><h2>Resumen operativo</h2><div className="demo-bars" role="img" aria-label="Registros por módulo">{chartItems.map((item) => <div className="demo-chart-column" key={item.label}><span>{item.value}</span><i style={{ height: `${Math.max(10, Math.round(item.value / chartMax * 100))}%` }} /><small>{item.label}</small></div>)}</div></article>
      <article className="dashboard-panel"><p className="eyebrow">INDICADORES</p><h2>Estado de la clínica</h2><ul className="demo-check-list"><li>{store.patients.length} pacientes registrados</li><li>{store.appointments.length} citas en agenda</li><li>{store.consultations.length} historias actualizadas</li><li>S/ {total.toFixed(2)} facturados</li></ul></article>
    </section> : kind === "pacientes" ? <section className="dashboard-panel">
      <div className="panel-heading"><div><p className="eyebrow">FICHAS REGISTRADAS</p><h2>{patientRows.length} pacientes</h2></div><input className="demo-search" placeholder="Buscar mascota o tutor" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="demo-record-list">{patientRows.length ? patientRows.map((patient) => <article key={patient.id}><strong>{patient.pet} · {patient.species}</strong><small>Tutor: {patient.guardian} · {patient.phone} · {patient.email}</small></article>) : <div className="dashboard-empty"><strong>No hay pacientes que mostrar</strong><p>{store.role === "guardian" ? "La clínica aún no ha asociado pacientes a este correo." : "Registra el primero usando el formulario."}</p></div>}</div>
    </section> : <section className="demo-module-grid">
      {canWrite && <form className="dashboard-panel module-form" onSubmit={submit}><div className="panel-heading"><div><p className="eyebrow">NUEVO REGISTRO</p><h2>{kind === "usuarios" ? "Crear acceso" : kind === "agenda" ? (store.role === "guardian" ? "Solicitar cita" : "Agendar consulta") : kind === "historia" ? "Nueva consulta SOAP" : kind === "inventario" ? "Agregar insumo" : "Registrar cobro"}</h2></div></div>{fields}<button className="button primary" type="submit">Guardar registro</button>{notice && <p className="form-message success">{notice}</p>}</form>}
      <section className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">{store.role === "guardian" ? "TUS SOLICITUDES" : "ACTIVIDAD RECIENTE"}</p><h2>{activity.length ? `${activity.length} registros` : "Sin registros todavía"}</h2></div></div><div className="demo-record-list">{activity}</div></section>
    </section>}
  </div>;
}
