import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { createConsultation } from "./actions";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";
import { GuardianHistoryView } from "./guardian-history-view";

type Pet = { id: string; name: string; guardianName: string };
type Consultation = { id: string; petName: string; assessment: string; createdAt: string };

export default async function ClinicalHistoryPage({ params, searchParams }: { params: Promise<{ tenantSlug: string }>; searchParams: Promise<{ created?: string }> }) {
  const [{ tenantSlug }, query, context] = await Promise.all([params, searchParams, getVetCloudContext()]);
  if (!context) redirect("/ingresar"); if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/historia`);
  if (!canAccessClinicModule(context.role, "history")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE && context.role === "guardian") return <GuardianHistoryView />;
  if (DEMO_MODE) return <DemoView tenantSlug={tenantSlug} kind="historia" items={[{ label: "Consultas registradas", value: "0", detail: "En la clínica" }, { label: "Pacientes atendidos", value: "0", detail: "Sin registros todavía" }, { label: "Formato", value: "SOAP", detail: "Disponible para atención" }]} />;
  const db = getDb();
  const [pets, consultations] = await Promise.all([
    db.query<Pet>(`select p.id,p.name,g.full_name as "guardianName" from clients.pets p join clients.guardians g on g.id=p.guardian_id where p.tenant_id=$1 and p.deleted_at is null order by p.name`, [context.tenantId]),
    db.query<Consultation>(`select c.id,p.name as "petName",c.assessment,c.created_at as "createdAt" from clinical.consultations c join clients.pets p on p.id=c.pet_id where c.tenant_id=$1 order by c.created_at desc limit 12`, [context.tenantId]),
  ]);
  return <div className="module-page"><div className="module-heading"><div><p className="eyebrow">ATENCIÓN MÉDICA</p><h1>Historias clínicas</h1><p>Registra consultas longitudinales con el formato SOAP.</p></div></div>{query.created&&<p className="form-message success">La consulta fue guardada en la historia del paciente.</p>}<div className="module-grid"><section className="dashboard-panel"><p className="eyebrow">NUEVA CONSULTA</p><h2>Estación SOAP</h2><form className="module-form" action={createConsultation}><label>Paciente<select name="petId" required><option value="">Selecciona una mascota</option>{pets.rows.map(p=><option value={p.id} key={p.id}>{p.name} · {p.guardianName}</option>)}</select></label><div className="clinical-fields"><label><span>S · Subjetivo</span><textarea name="subjective" rows={4} placeholder="Motivo de consulta y lo que refiere el tutor" /></label><label><span>O · Objetivo</span><textarea name="objective" rows={4} placeholder="Hallazgos y examen físico" /></label><label><span>A · Análisis</span><textarea name="assessment" rows={3} placeholder="Diagnóstico o evaluación" /></label><label><span>P · Plan</span><textarea name="plan" rows={3} placeholder="Tratamiento e indicaciones" /></label></div><div className="vitals-grid"><label>Peso (kg)<input name="weight" type="number" step="0.01" /></label><label>Temp. (°C)<input name="temperature" type="number" step="0.1" /></label><label>FC (lpm)<input name="heartRate" type="number" /></label><label>FR (rpm)<input name="respiratoryRate" type="number" /></label></div><button className="button primary" type="submit">Guardar consulta</button></form></section><section className="dashboard-panel"><p className="eyebrow">REGISTRO</p><h2>Consultas recientes</h2>{consultations.rows.length===0?<div className="dashboard-empty"><span>♡</span><strong>Aún no hay consultas</strong><p>La primera consulta aparecerá aquí.</p></div>:<div className="consultation-list">{consultations.rows.map(c=><article key={c.id}><div><strong>{c.petName}</strong><small>{new Date(c.createdAt).toLocaleDateString("es-PE")}</small></div><p>{c.assessment||"Consulta registrada sin diagnóstico"}</p></article>)}</div>}</section></div></div>;
}
