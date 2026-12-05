import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { ArchivePatientForm } from "./archive-patient-form";
import { EditPatientForm, type PatientDetail } from "./edit-patient-form";
import { createConsultation } from "../../historia/actions";
import { DEMO_MODE } from "@/lib/mock-mode";

const speciesLabel: Record<string, string> = { dog: "Perro", cat: "Gato", bird: "Ave", exotic: "Exótico", other: "Otro" };
const sexLabel: Record<string, string> = { female: "Hembra", male: "Macho", unknown: "Desconocido" };
type Consultation = { id: string; subjective: string; objective: string; assessment: string; plan: string; weightKg: number|null; temperatureC: number|null; createdAt: string };

export default async function PatientDetailPage({ params }: { params: Promise<{ tenantSlug: string; petId: string }> }) {
  const { tenantSlug, petId } = await params;
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/pacientes/${petId}`);
  if (!canAccessClinicModule(context.role, "patients")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <main className="patient-page"><Link className="back-link" href={`/${tenantSlug}/pacientes`}>← Pacientes</Link><p className="eyebrow">FICHA DEL PACIENTE</p><h1>Ficha del paciente</h1><p className="page-intro">Registra una mascota para consultar aquí su información.</p></main>;
  const db = getDb();
  const [patientResult, consultations] = await Promise.all([
    db.query(`select g.id as guardian_id, g.full_name, g.document_number, g.phone, g.email, g.preferred_channel, p.id as pet_id, p.name, p.species, p.sex, p.microchip, p.status, p.created_at from clients.pets p join clients.guardians g on g.id=p.guardian_id where p.id=$1 and p.tenant_id=$2 and p.deleted_at is null and g.deleted_at is null`, [petId, context.tenantId]),
    db.query<Consultation>(`select id,subjective,objective,assessment,plan,weight_kg as "weightKg",temperature_c as "temperatureC",created_at as "createdAt" from clinical.consultations where tenant_id=$1 and pet_id=$2 order by created_at desc limit 10`, [context.tenantId, petId]),
  ]);
  const row = patientResult.rows[0] as { guardian_id:string; full_name:string; document_number:string|null; phone:string|null; email:string|null; preferred_channel:"whatsapp"|"phone"|"email"; pet_id:string; name:string; species:"dog"|"cat"|"bird"|"exotic"|"other"; sex:"female"|"male"|"unknown"|null; microchip:string|null; status:string; created_at:string } | undefined;
  if (!row) notFound();
  const patient: PatientDetail = { guardian: { id:row.guardian_id, full_name:row.full_name, document_number:row.document_number, phone:row.phone, email:row.email, preferred_channel:row.preferred_channel }, pet: { id:row.pet_id, name:row.name, species:row.species, sex:row.sex, microchip:row.microchip, status:row.status, created_at:row.created_at } };
  return <main className="patient-page"><div className="page-actions"><Link className="back-link" href={`/${tenantSlug}/pacientes`}>← Pacientes</Link><span className="patient-status">{patient.pet.status === "active" ? "Activo" : patient.pet.status}</span></div><p className="eyebrow">FICHA DEL PACIENTE</p><h1>{patient.pet.name}</h1><p className="page-intro">{speciesLabel[patient.pet.species] ?? patient.pet.species} · {patient.pet.sex ? sexLabel[patient.pet.sex] : "Sexo no especificado"}. Tutor: {patient.guardian.full_name}.</p><EditPatientForm patient={patient} /><section className="clinical-history-card"><div className="panel-heading"><div><p className="eyebrow">HISTORIAL LONGITUDINAL</p><h2>Consultas clínicas</h2></div><span className="module-count">{consultations.rows.length}</span></div>{consultations.rows.length===0?<p className="form-help">Todavía no hay consultas registradas para este paciente.</p>:<div className="patient-timeline">{consultations.rows.map(c=><article key={c.id}><div><strong>{new Date(c.createdAt).toLocaleDateString("es-PE")}</strong><span>{c.weightKg ? `${c.weightKg} kg` : "Peso no registrado"}{c.temperatureC ? ` · ${c.temperatureC} °C` : ""}</span></div><p><b>Análisis:</b> {c.assessment || "Sin diagnóstico registrado"}</p><p><b>Plan:</b> {c.plan || "Sin indicaciones registradas"}</p></article>)}</div>}<details className="new-consultation"><summary>+ Registrar nueva consulta SOAP</summary><form className="module-form" action={createConsultation}><input type="hidden" name="petId" value={petId} /><div className="clinical-fields"><label><span>S · Subjetivo</span><textarea name="subjective" rows={3} required /></label><label><span>O · Objetivo</span><textarea name="objective" rows={3} required /></label><label><span>A · Análisis</span><textarea name="assessment" rows={3} required /></label><label><span>P · Plan</span><textarea name="plan" rows={3} required /></label></div><div className="vitals-grid"><label>Peso (kg)<input name="weight" type="number" step="0.01" /></label><label>Temp. (°C)<input name="temperature" type="number" step="0.1" /></label><label>FC (lpm)<input name="heartRate" type="number" /></label><label>FR (rpm)<input name="respiratoryRate" type="number" /></label></div><button className="button primary" type="submit">Guardar consulta</button></form></details></section><section className="archive-panel"><h2>Administración de ficha</h2><ArchivePatientForm petId={patient.pet.id} /></section></main>;
}
