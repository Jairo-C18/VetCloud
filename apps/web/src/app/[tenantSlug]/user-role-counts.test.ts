import { describe, expect, it } from "vitest";
import { getDemoUserRoleCounts } from "./user-role-counts";

describe("demo user role counts", () => {
  it("counts the active clinic staff by their assigned role", () => {
    const users = [
      { role: "Doctor veterinario" },
      { role: "Doctor veterinario" },
      { role: "Secretaría" },
      { role: "Tutor" },
    ];
    expect(getDemoUserRoleCounts(users, true)).toEqual({
      administrators: 1,
      doctors: 2,
      secretaries: 1,
      guardians: 1,
      secretariesAndGuardians: 2,
    });
  });
});
