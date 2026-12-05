import { DomainError } from "@vetcloud/shared-kernel";

export type AppointmentStatus = "scheduled" | "confirmed" | "waiting" | "in_consultation" | "completed" | "cancelled" | "no_show";

export function isAppointmentStatus(value: string): value is AppointmentStatus {
  return ["scheduled", "confirmed", "waiting", "in_consultation", "completed", "cancelled", "no_show"].includes(value);
}

const transitions: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  scheduled: ["confirmed", "cancelled", "no_show"],
  confirmed: ["waiting", "cancelled", "no_show"],
  waiting: ["in_consultation", "cancelled", "no_show"],
  in_consultation: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export function allowedAppointmentTransitions(status: AppointmentStatus): readonly AppointmentStatus[] {
  return transitions[status];
}

/** State pattern: invalid appointment transitions are rejected by the domain. */
export function assertAppointmentTransition(from: AppointmentStatus, to: AppointmentStatus): void {
  if (!transitions[from].includes(to)) {
    throw new DomainError("INVALID_APPOINTMENT_TRANSITION", `No se puede cambiar una cita de ${from} a ${to}.`);
  }
}

/** Strategy pattern: maps an appointment state to the operational label shown by the UI. */
export function appointmentStatusLabel(status: AppointmentStatus): string {
  return ({ scheduled: "Programada", confirmed: "Confirmada", waiting: "En espera", in_consultation: "En consulta", completed: "Completada", cancelled: "Cancelada", no_show: "No asistió" } satisfies Record<AppointmentStatus, string>)[status];
}
