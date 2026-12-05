import { describe, expect, it } from "vitest";
import { guardianAccountPhone, guardianOwnedPets, recordsForPets } from "./guardian-scope";

describe("guardian data scope", () => {
  it("matches the account email without exposing another tutor's pets", () => {
    const pets = [
      { id: "own-pet", email: "Tutor@clinic.test " },
      { id: "other-pet", email: "other@clinic.test" },
    ];
    expect(guardianOwnedPets(pets, "tutor@clinic.test").map((pet) => pet.id)).toEqual(["own-pet"]);
    expect(guardianOwnedPets([{ id: "unowned-pet", email: "" }], "")).toEqual([]);
  });

  it("limits appointment and history records to owned pets", () => {
    const records = [
      { id: "own-record", patientId: "own-pet" },
      { id: "other-record", patientId: "other-pet" },
    ];
    expect(recordsForPets(records, new Set(["own-pet"])).map((record) => record.id)).toEqual(["own-record"]);
  });

  it("uses the registered profile phone before falling back to the clinic's saved user record", () => {
    const users = [{ email: "tutor@clinic.test", phone: "+51 900 000 111" }];
    expect(guardianAccountPhone("+51 900 000 222", users, "tutor@clinic.test")).toBe("+51 900 000 222");
    expect(guardianAccountPhone("", users, "TUTOR@clinic.test")).toBe("+51 900 000 111");
  });
});
