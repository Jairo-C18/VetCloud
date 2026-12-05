import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";
import { PatientDemoView } from "../patient-demo";

type PatientRow = {
  guardian_id: string;
  guardian_name: string;
  document_number: string | null;
  phone: string | null;
  email: string | null;
  pet_id: string;
  pet_name: string;
  species: string;
  pet_status: string;
  microchip: string | null;
};

const speciesLabel: Record<string, string> = { dog: "Perro", cat: "Gato", bird: "Ave", exotic: "Exótico", other: "Otro" };

export default async function PatientsPage({ params, searchParams }: {
  params: Promise<{ tenantSlug: string }>;
  searchParams: Promise<{ buscar?: string; baja?: string }>;
}) {
  const [{ tenantSlug }, { buscar, baja }] = await Promise.all([params, searchParams]);
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/pacientes`);
  if (!canAccessClinicModule(context.role, "patients")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <div className="module-page"><div className="module-heading"><div><p className="eyebrow">REGISTRO CLÍNICO</p><h1>Pacientes</h1><p>Gestiona mascotas y tutores de tu clínica.</p></div></div><PatientDemoView /></div>;

  const query = buscar?.trim().slice(0, 100) ?? "";
  const db = getDb();
  const result = await db.query<PatientRow>(
    `select g.id as guardian_id, g.full_name as guardian_name, g.document_number, g.phone, g.email,
            p.id as pet_id, p.name as pet_name, p.species, p.status as pet_status, p.microchip
       from clients.pets p
       join clients.guardians g on g.id = p.guardian_id
      where p.tenant_id = $1 and g.tenant_id = $1 and p.deleted_at is null and g.deleted_at is null
        and ($2 = '' or g.full_name ilike '%' || $2 || '%' or coalesce(g.document_number, '') ilike '%' || $2 || '%'
          or coalesce(g.phone, '') ilike '%' || $2 || '%' or coalesce(g.email, '') ilike '%' || $2 || '%'
          or p.name ilike '%' || $2 || '%' or coalesce(p.microchip, '') ilike '%' || $2 || '%')
      order by p.created_at desc limit 50`,
    [context.tenantId, query],
  );
  const patients = result.rows;

  return <main className="patient-page">
    <div className="page-actions"><Link className="back-link" href="/">← Inicio</Link><Link className="button primary" href={`/${tenantSlug}/pacientes/nuevo`}>Registrar paciente</Link></div>
    <p className="eyebrow">FASE 1A · RECEPCIÓN</p>
    <h1>Pacientes</h1>
    <p className="page-intro">Busca por nombre del tutor o mascota, documento, teléfono, correo o microchip.</p>
    {baja === "1" && <p className="form-message success" role="status">El paciente se dio de baja. Su historial se conserva.</p>}
    <form className="patient-search" action={`/${tenantSlug}/pacientes`} method="get"><label htmlFor="buscar">Buscar paciente</label><div><input id="buscar" name="buscar" defaultValue={query} placeholder="Ej. Luna, María, DNI o microchip" /><button type="submit">Buscar</button></div></form>
    {patients.length === 0 ? <section className="empty-state"><h2>{query ? "Sin resultados" : "Aún no hay pacientes"}</h2><p>{query ? "Prueba con otro dato de búsqueda." : "Registra el primer tutor y mascota para verlo aquí."}</p><Link className="button primary" href={`/${tenantSlug}/pacientes/nuevo`}>Registrar paciente</Link></section> : <section className="patient-list" aria-label="Resultados de pacientes"><p className="result-count">{patients.length} {patients.length === 1 ? "resultado" : "resultados"}</p>{patients.map((patient) => <article className="patient-card" key={patient.pet_id}><div className="patient-card-main"><p className="patient-name">{patient.pet_name}</p><span>{speciesLabel[patient.species] ?? patient.species} · {patient.pet_status === "active" ? "Activo" : patient.pet_status}</span></div><div><strong>{patient.guardian_name}</strong><span>{patient.document_number ?? patient.phone ?? patient.email ?? "Sin contacto"}</span></div><div className="patient-chip">{patient.microchip ? `Microchip: ${patient.microchip}` : "Sin microchip"}</div><Link className="patient-card-link" href={`/${tenantSlug}/pacientes/${patient.pet_id}`}>Ver ficha</Link></article>)}</section>}
  </main>;
}
