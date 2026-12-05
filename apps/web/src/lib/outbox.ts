import type { PoolClient } from "pg";
import type { DomainEvent } from "@vetcloud/shared-kernel";

/** Persistence adapter for EDA. A worker can publish pending rows later. */
export async function appendToOutbox(client: PoolClient, event: DomainEvent): Promise<void> {
  await client.query(
    `insert into integration.domain_outbox (id, tenant_id, event_type, event_version, occurred_at, payload)
     values ($1,$2,$3,$4,$5,$6)`,
    [event.id, event.tenantId, event.type, event.version, event.occurredAt, event.payload],
  );
}
