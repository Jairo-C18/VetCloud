export type ClinicRole = "clinic_admin" | "veterinarian" | "receptionist" | "guardian";
export type ClinicModule = "dashboard" | "patients" | "agenda" | "care" | "history" | "inventory" | "billing" | "reports" | "users";

const moduleAccess: Record<ClinicRole, readonly ClinicModule[]> = {
  clinic_admin: ["dashboard", "patients", "agenda", "care", "history", "inventory", "billing", "reports", "users"],
  veterinarian: ["dashboard", "patients", "agenda", "care", "history"],
  receptionist: ["dashboard", "patients", "agenda", "care", "inventory", "billing"],
  guardian: ["dashboard", "patients", "agenda", "history"],
};

const moduleManagement: Record<ClinicRole, readonly ClinicModule[]> = {
  clinic_admin: ["patients", "agenda", "care", "history", "inventory", "billing", "users"],
  veterinarian: ["agenda", "care", "history"],
  receptionist: ["patients", "agenda", "care", "inventory", "billing"],
  guardian: ["patients", "agenda"],
};

export function canAccessModule(role: ClinicRole, module: ClinicModule, demoMode = false): boolean {
  return moduleAccess[role].includes(module) && (role !== "guardian" || demoMode) && (module !== "care" || demoMode);
}

export function canManageModule(role: ClinicRole, module: ClinicModule, demoMode = false): boolean {
  return moduleManagement[role].includes(module) && (role !== "guardian" || (demoMode && (module === "patients" || module === "agenda"))) && (module !== "care" || demoMode);
}
