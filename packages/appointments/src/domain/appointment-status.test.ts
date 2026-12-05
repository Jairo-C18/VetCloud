import { describe, expect, it } from "vitest";
import { assertAppointmentTransition } from "./appointment-status";

describe("appointment state transitions", () => {
  it("allows a scheduled appointment to be confirmed", () => {
    expect(() => assertAppointmentTransition("scheduled", "confirmed")).not.toThrow();
  });

  it("rejects reopening a completed appointment", () => {
    expect(() => assertAppointmentTransition("completed", "scheduled")).toThrow("No se puede cambiar");
  });
});
