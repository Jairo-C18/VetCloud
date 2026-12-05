import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { createAppointment, updateAppointmentStatus } from "./actions";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";

type Pet = { id: string; name: string; guardianName: string };
type Appointment = { id: string; title: string; petName: string; guardianName: string; startsAt: string; status: string };
const statusLabels: Record<string, string> = { scheduled: "Programada", confirmed: "Confirmada", waiting: "En espera", in_consultation: "En consulta", completed: "Completada", cancelled: "Cancelada", no_show: "No asistió" };

export default async function AgendaPage({ params, searchParams }: { params: Promise<{ tenantSlug: string }>; searchParams: Promise<{ created?: string; updated?: string; error?: string }> }) {
  const [{ tenantSlug }, query, context] = await Promise.all([params, searchParams, getVetCloudContext()]);
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/agenda`);
  if (!canAccessClinicModule(context.role, "agenda")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <DemoView tenantSlug={tenantSlug} kind="agenda" items={[{ label: "Citas de hoy", value: "0", detail: "Sin turnos registrados" }, { label: "Próximo turno", value: "—", detail: "Agenda disponible" }, { label: "Atenciones", value: "0", detail: "Citas del día" }]} action={{ href: `/${tenantSlug}/pacientes/nuevo`, label: "Registrar paciente" }} />;
  const db = getDb();
  const [pets, appointments] = await Promise.all([
    db.query<Pet>(`select p.id, p.name, g.full_name as "guardianName" from clients.pets p join clients.guardians g on g.id=p.guardian_id where p.tenant_id=$1 and p.deleted_at is null order by p.name`, [context.tenantId]),
    db.query<Appointment>(`select a.id, a.title, p.name as "petName", g.full_name as "guardianName", a.starts_at as "startsAt", a.status from appointments.appointments a join clients.pets p on p.id=a.pet_id join clients.guardians g on g.id=p.guardian_id where a.tenant_id=$1 and a.starts_at >= now() - interval '1 day' order by a.starts_at limit 30`, [context.tenantId]),
  ]);
  return <div className="module-page">
    <div className="module-heading"><div><p className="eyebrow">OPERACIÓN CLÍNICA</p><h1>Agenda</h1><p>Organiza las consultas y evita perder turnos importantes.</p></div><Link className="button secondary" href={`/${tenantSlug}/reportes`}>Ver reportes</Link></div>
    {query.error === "overlap" && <p className="form-message error">La mascota ya tiene otra cita en ese horario. Elige una hora diferente.</p>}
    {(query.created || query.updated) && <p className="form-message success">{query.created ? "La cita fue registrada correctamente." : "El estado de la cita fue actualizado."}</p>}
    <div className="module-grid">
      <section className="dashboard-panel"><p className="eyebrow">NUEVA CITA</p><h2>Agendar consulta</h2><form className="module-form" action={createAppointment}><label>Paciente<select name="petId" required><option value="">Selecciona una mascota</option>{pets.rows.map((pet)=><option value={pet.id} key={pet.id}>{pet.name} · {pet.guardianName}</option>)}</select></label><label>Motivo<input name="title" defaultValue="Consulta veterinaria" required /></label><div className="field-row"><label>Inicio<input type="datetime-local" name="startsAt" required /></label><label>Fin<input type="datetime-local" name="endsAt" required /></label></div><label>Notas<textarea name="notes" rows={3} placeholder="Información adicional" /></label><button className="button primary" type="submit">Guardar cita</button></form></section>
      <section className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">PRÓXIMOS TURNOS</p><h2>Agenda de hoy</h2></div><span className="module-count">{appointments.rows.length}</span></div>
        {appointments.rows.length === 0 ? <div className="dashboard-empty"><span>▣</span><strong>No hay citas próximas</strong><p>Registra una cita para verla aquí.</p></div> : <div className="appointment-list">{appointments.rows.map((item)=><article className="appointment-row" key={item.id}><time>{new Date(item.startsAt).toLocaleString("es-PE",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</time><div><strong>{item.petName}</strong><small>{item.title} · {item.guardianName}</small></div><span className="status-badge">{statusLabels[item.status] ?? item.status}</span><form className="status-form" action={updateAppointmentStatus}><input type="hidden" name="appointmentId" value={item.id} /><select name="status" defaultValue={item.status} aria-label={`Estado de ${item.petName}`}>{Object.entries(statusLabels).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select><button type="submit">Actualizar</button></form></article>)}</div>}
      </section>
    </div>
  </div>;
}
