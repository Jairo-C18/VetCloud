import { describe, expect, it } from "vitest";
import { canAccessModule, canManageModule } from "./role-permissions";

describe("role permissions", () => {
  it("limits the receptionist to patient, appointment, inventory, and billing workflows", () => {
    expect(canAccessModule("receptionist", "patients")).toBe(true);
    expect(canAccessModule("receptionist", "care", true)).toBe(true);
    expect(canAccessModule("receptionist", "care")).toBe(false);
    expect(canManageModule("receptionist", "patients")).toBe(true);
    expect(canManageModule("receptionist", "agenda")).toBe(true);
    expect(canManageModule("receptionist", "inventory")).toBe(true);
    expect(canManageModule("receptionist", "billing")).toBe(true);
    expect(canAccessModule("receptionist", "history")).toBe(false);
    expect(canAccessModule("receptionist", "reports")).toBe(false);
    expect(canAccessModule("receptionist", "users")).toBe(false);
  });

  it("restricts tutor access to their simulated pet, appointment, and read-only history portal", () => {
    expect(canAccessModule("guardian", "patients", true)).toBe(true);
    expect(canAccessModule("guardian", "agenda", true)).toBe(true);
    expect(canAccessModule("guardian", "history", true)).toBe(true);
    expect(canManageModule("guardian", "agenda", true)).toBe(true);
    expect(canManageModule("guardian", "patients", true)).toBe(true);
    expect(canManageModule("guardian", "history", true)).toBe(false);
    expect(canAccessModule("guardian", "patients")).toBe(false);
    expect(canAccessModule("guardian", "history")).toBe(false);
    expect(canAccessModule("guardian", "billing", true)).toBe(false);
  });

  it("keeps clinic administration as the only role with access to reports and users", () => {
    expect(canAccessModule("clinic_admin", "reports")).toBe(true);
    expect(canAccessModule("clinic_admin", "users")).toBe(true);
    expect(canAccessModule("veterinarian", "history")).toBe(true);
    expect(canAccessModule("veterinarian", "care", true)).toBe(true);
    expect(canManageModule("veterinarian", "history")).toBe(true);
    expect(canAccessModule("veterinarian", "billing")).toBe(false);
  });
});
