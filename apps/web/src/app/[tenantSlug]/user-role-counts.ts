export function getDemoUserRoleCounts(users: Array<{ role: string }>, isClinicAdmin: boolean) {
  const countRole = (role: string) => users.filter((user) => user.role === role).length;
  const secretaries = countRole("Secretaría");
  const guardians = countRole("Tutor");
  return {
    administrators: isClinicAdmin ? 1 : 0,
    doctors: countRole("Doctor veterinario"),
    secretaries,
    guardians,
    secretariesAndGuardians: secretaries + guardians,
  };
}
