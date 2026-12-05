import { allowedAppointmentTransitions, isAppointmentStatus, type AppointmentStatus } from "@vetcloud/appointments";
import type { ClinicRole } from "@/lib/role-permissions";

const legacyStatuses: Record<string, AppointmentStatus> = {
  Programada: "scheduled",
  Confirmada: "confirmed",
  "En espera": "waiting",
  "En consulta": "in_consultation",
  Completada: "completed",
  Cancelada: "cancelled",
  "No asistió": "no_show",
};

export function normalizeAppointmentStatus(status: string): AppointmentStatus {
  const legacyStatus = legacyStatuses[status];
  if (legacyStatus) return legacyStatus;
  return isAppointmentStatus(status) ? status : "scheduled";
}

export function localDateKey(value: string): string {
  if (/Z$|[+-]\d{2}:\d{2}$/.test(value)) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "";
}

export function todayLocalDateKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function formatAppointmentDate(value: string): string {
  const localDateTime = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(value);
  const date = localDateTime && !hasTimezone
    ? new Date(Date.UTC(Number(localDateTime[1]), Number(localDateTime[2]) - 1, Number(localDateTime[3]), Number(localDateTime[4]), Number(localDateTime[5])))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  };
  if (localDateTime && !hasTimezone) options.timeZone = "UTC";
  return new Intl.DateTimeFormat("es-PE", options).format(date);
}

export function assignedDoctorEmail(
  appointment: { doctor: string; doctorEmail?: string | null },
  doctors: Array<{ name: string; email: string }>,
): string {
  if (appointment.doctorEmail) return appointment.doctorEmail;
  return doctors.find((doctor) => doctor.name === appointment.doctor)?.email || "";
}

export function isAssignedToDoctor(
  appointment: { doctor: string; doctorEmail?: string | null },
  email: string,
  doctors: Array<{ name: string; email: string }>,
): boolean {
  return assignedDoctorEmail(appointment, doctors).toLowerCase() === email.toLowerCase();
}

export function allowedNextAppointmentStatuses(role: ClinicRole, status: AppointmentStatus): readonly AppointmentStatus[] {
  const transitions = allowedAppointmentTransitions(status);
  if (role === "clinic_admin") return transitions;
  if (role === "receptionist") return transitions.filter((next) => ["confirmed", "waiting", "cancelled", "no_show"].includes(next));
  if (role === "veterinarian") return transitions.filter((next) => ["in_consultation", "completed"].includes(next));
  return [];
}
