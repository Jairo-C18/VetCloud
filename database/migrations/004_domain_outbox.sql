create schema if not exists integration;

create table if not exists integration.domain_outbox (
  id uuid primary key,
  tenant_id uuid not null references identity.tenants(id),
  event_type text not null,
  event_version integer not null default 1,
  occurred_at timestamptz not null,
  payload jsonb not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists domain_outbox_pending_idx
  on integration.domain_outbox (created_at)
  where published_at is null;
