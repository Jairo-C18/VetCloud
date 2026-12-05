"use client";

import Link from "next/link";
import { formatAppointmentDate } from "../appointment-utils";
import { useDemoStore } from "../demo-store";

export function GuardianHistoryView() {
  const { visiblePatients, consultations } = useDemoStore();
  const histories = consultations
    .map((consultation) => ({
      consultation,
      patient: visiblePatients.find((patient) => patient.id === consultation.patientId),
    }))
    .filter((entry) => entry.patient)
    .sort((left, right) => right.consultation.createdAt.localeCompare(left.consultation.createdAt));

  return <div className="module-page">
    <div className="module-heading"><div><p className="eyebrow">HISTORIAL DE TUS MASCOTAS</p><h1>Historias clínicas</h1><p>Consulta las atenciones registradas por la clínica para tus mascotas.</p></div><Link className="button secondary" href="../agenda">Agendar cita</Link></div>
    {!histories.length
      ? <section className="dashboard-panel"><div className="dashboard-empty"><span>♡</span><strong>Aún no hay consultas registradas</strong><p>Cuando la clínica registre una atención, la verás aquí.</p></div></section>
      : <section className="guardian-history-list">{histories.map(({ consultation, patient }) => <article className="dashboard-panel guardian-history-card" key={consultation.id}>
        <div className="panel-heading"><div><p className="eyebrow">{patient?.pet} · {patient?.species}</p><h2>Consulta veterinaria</h2></div><time>{consultation.createdAt ? formatAppointmentDate(consultation.createdAt) : "Fecha no disponible"}</time></div>
        <dl className="guardian-history-details">
          <div><dt>Motivo y síntomas</dt><dd>{consultation.subjective || "Sin información registrada"}</dd></div>
          <div><dt>Evaluación</dt><dd>{consultation.assessment || "Sin evaluación registrada"}</dd></div>
          <div><dt>Indicaciones y plan</dt><dd>{consultation.plan || "Sin indicaciones registradas"}</dd></div>
          {consultation.objective && <div><dt>Hallazgos</dt><dd>{consultation.objective}</dd></div>}
          {(consultation.weight || consultation.temperature) && <div><dt>Signos vitales</dt><dd>{consultation.weight ? `${consultation.weight} kg` : ""}{consultation.weight && consultation.temperature ? " · " : ""}{consultation.temperature ? `${consultation.temperature} °C` : ""}</dd></div>}
        </dl>
      </article>)}</section>}
  </div>;
}
