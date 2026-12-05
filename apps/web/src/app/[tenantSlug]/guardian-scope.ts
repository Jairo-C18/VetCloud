export function guardianOwnedPets<T extends { email: string }>(pets: T[], accountEmail: string): T[] {
  const normalizedEmail = accountEmail.trim().toLowerCase();
  if (!normalizedEmail) return [];
  return pets.filter((pet) => pet.email.trim().toLowerCase() === normalizedEmail);
}

export function recordsForPets<T extends { patientId: string }>(records: T[], petIds: ReadonlySet<string>): T[] {
  return records.filter((record) => petIds.has(record.patientId));
}

export function guardianAccountPhone(
  profilePhone: string,
  users: Array<{ email: string; phone: string }>,
  accountEmail: string,
): string {
  return profilePhone.trim()
    || users.find((user) => user.email.toLowerCase() === accountEmail.toLowerCase())?.phone.trim()
    || "";
}
