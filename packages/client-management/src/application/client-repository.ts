import type { Guardian, Pet } from "../domain";
import type { TenantId } from "@vetcloud/shared-kernel";

/** Hexagonal output port. PostgreSQL, tests and future APIs can implement it. */
export interface ClientRepository {
  existsGuardianDocument(tenantId: TenantId, documentNumber: string): Promise<boolean>;
  existsPetMicrochip(tenantId: TenantId, microchip: string): Promise<boolean>;
  save(guardian: Guardian, pet: Pet): Promise<void>;
}
