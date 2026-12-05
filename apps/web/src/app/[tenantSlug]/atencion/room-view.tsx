"use client";

import { useMemo, useState } from "react";
import { appointmentStatusLabel, type AppointmentStatus } from "@vetcloud/appointments";
import { canManageModule } from "@/lib/role-permissions";
import { allowedNextAppointmentStatuses, assignedDoctorEmail, formatAppointmentDate, localDateKey, todayLocalDateKey } from "../appointment-utils";
import { useDemoStore } from "../demo-store";

const actionLabels: Record<AppointmentStatus, string> = {
  scheduled: "Programada",
  confirmed: "Confirmar cita",
  waiting: "Marcar en espera",
  in_consultation: "Iniciar atención",
  completed: "Finalizar atención",
  cancelled: "Cancelar cita",
  no_show: "No asistió",
};

export function AttentionRoom() {
  const store = useDemoStore();
  const [selectedDate, setSelectedDate] = useState(todayLocalDateKey);
  const [error, setError] = useState("");
  const canAssign = canManageModule(store.role, "patients", true);
  const doctors = store.users.filter((user) => user.role === "Doctor veterinario");
  const appointments = useMemo(
    () => store.visibleAppointments
      .filter((appointment) => localDateKey(appointment.date) === selectedDate)
      .sort((left, right) => left.date.localeCompare(right.date)),
    [store.visibleAppointments, selectedDate],
  );
  const counts = {
    scheduled: appointments.filter((item) => item.status === "scheduled" || item.status === "confirmed").length,
    waiting: appointments.filter((item) => item.status === "waiting").length,
    inConsultation: appointments.filter((item) => item.status === "in_consultation").length,
    completed: appointments.filter((item) => item.status === "completed").length,
  };

  const updateStatus = (appointmentId: string, status: AppointmentStatus) => {
    try {
      store.updateAppointmentStatus(appointmentId, status);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo actualizar el estado de la cita.");
    }
  };
  const assignDoctor = (appointmentId: string, doctorEmail: string) => {
    try {
      store.assignAppointmentDoctor(appointmentId, doctorEmail);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo asignar el veterinario.");
    }
  };

  return <div className="module-page attention-room">
    <div className="module-heading"><div><p className="eyebrow">ATENCIÓN DEL DÍA</p><h1>Sala de atención</h1><p>Revisa quién está citado, quién lo atiende y el estado de cada visita.</p></div><label className="room-date">Fecha de atención<input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label></div>
    <section className="room-summary" aria-label="Resumen de atenciones del día">
      <article><span>Citas</span><strong>{appointments.length}</strong></article>
      <article><span>Programadas / confirmadas</span><strong>{counts.scheduled}</strong></article>
      <article><span>En espera</span><strong>{counts.waiting}</strong></article>
      <article><span>En consulta</span><strong>{counts.inConsultation}</strong></article>
      <article><span>Finalizadas</span><strong>{counts.completed}</strong></article>
    </section>
    {error && <p className="form-message error" role="alert">{error}</p>}
    <section className="dashboard-panel room-list">
      <div className="panel-heading"><div><p className="eyebrow">PACIENTES CITADOS</p><h2>{appointments.length ? `${appointments.length} atenciones` : "Sin citas para esta fecha"}</h2></div></div>
      {!appointments.length
        ? <div className="dashboard-empty"><strong>No hay pacientes en sala</strong><p>Elige otra fecha o agenda una cita para este día.</p></div>
        : <div className="room-appointments">{appointments.map((appointment) => {
          const patient = store.patients.find((item) => item.id === appointment.patientId);
          const assignedEmail = assignedDoctorEmail(appointment, doctors);
          const actions = allowedNextAppointmentStatuses(store.role, appointment.status);
          return <article className="room-appointment" key={appointment.id}>
            <div className="room-appointment-time"><time>{formatAppointmentDate(appointment.date)}</time><span className={`appointment-state state-${appointment.status}`}>{appointmentStatusLabel(appointment.status)}</span></div>
            <div className="room-patient"><strong>{patient?.pet || "Paciente"}</strong><small>{patient ? `${patient.species} · Tutor: ${patient.guardian}` : "Ficha de paciente no disponible"}</small><small>Motivo: {appointment.reason || "No especificado"}</small></div>
            <div className="room-assignment"><label>Veterinario asignado{canAssign
              ? <select aria-label={`Veterinario de ${patient?.pet || "paciente"}`} value={assignedEmail} disabled={appointment.status === "in_consultation" || appointment.status === "completed" || appointment.status === "cancelled" || appointment.status === "no_show"} onChange={(event) => assignDoctor(appointment.id, event.target.value)}><option value="">Sin asignar</option>{doctors.map((doctor) => <option key={doctor.id} value={doctor.email}>{doctor.name}</option>)}</select>
              : <strong>{appointment.doctor || "Sin asignar"}</strong>}</label></div>
            <div className="room-status-actions">{actions.map((status) => <button className={status === "cancelled" || status === "no_show" ? "room-action muted" : "room-action"} key={status} type="button" onClick={() => updateStatus(appointment.id, status)}>{actionLabels[status]}</button>)}</div>
          </article>;
        })}</div>}
    </section>
  </div>;
}
