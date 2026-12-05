import { describe, expect, it } from "vitest";
import { allowedNextAppointmentStatuses, assignedDoctorEmail, formatAppointmentDate, isAssignedToDoctor, localDateKey, normalizeAppointmentStatus, todayLocalDateKey } from "./appointment-utils";

describe("appointment utilities", () => {
  it("keeps a datetime-local booking on the calendar day selected by the user", () => {
    expect(localDateKey("2026-12-05T09:30")).toBe("2026-12-05");
  });

  it("converts stored timestamps to the user's local calendar day", () => {
    const timestamp = new Date(2026, 11, 5, 9, 30).toISOString();
    expect(localDateKey(timestamp)).toBe("2026-12-05");
  });

  it("defaults the room date and renders appointment times locally", () => {
    expect(todayLocalDateKey(new Date(2026, 11, 4, 23, 0))).toBe("2026-12-04");
    const formatted = formatAppointmentDate("2026-12-05T09:30");
    expect(formatted).toContain("05");
    expect(formatted).toContain("09");
  });

  it("normalizes previously stored Spanish statuses while preserving valid states", () => {
    expect(normalizeAppointmentStatus("Programada")).toBe("scheduled");
    expect(normalizeAppointmentStatus("En espera")).toBe("waiting");
    expect(normalizeAppointmentStatus("completed")).toBe("completed");
    expect(normalizeAppointmentStatus("unknown")).toBe("scheduled");
  });

  it("keeps appointment assignments bound to the selected veterinarian", () => {
    const doctors = [
      { name: "Dra. Vega", email: "vega@clinic.test" },
      { name: "Dr. Rojas", email: "rojas@clinic.test" },
    ];
    const appointment = { doctor: "Dra. Vega", doctorEmail: "vega@clinic.test" };
    expect(assignedDoctorEmail(appointment, doctors)).toBe("vega@clinic.test");
    expect(isAssignedToDoctor(appointment, "vega@clinic.test", doctors)).toBe(true);
    expect(isAssignedToDoctor(appointment, "rojas@clinic.test", doctors)).toBe(false);
    expect(assignedDoctorEmail({ doctor: "Dr. Rojas" }, doctors)).toBe("rojas@clinic.test");
  });

  it("limits room status actions by role while respecting the appointment state machine", () => {
    expect(allowedNextAppointmentStatuses("receptionist", "scheduled")).toEqual(["confirmed", "cancelled", "no_show"]);
    expect(allowedNextAppointmentStatuses("veterinarian", "waiting")).toEqual(["in_consultation"]);
    expect(allowedNextAppointmentStatuses("veterinarian", "scheduled")).toEqual([]);
    expect(allowedNextAppointmentStatuses("guardian", "scheduled")).toEqual([]);
  });
});
