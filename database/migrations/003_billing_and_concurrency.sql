create schema if not exists billing;

do $$ begin
  create type billing.invoice_status as enum ('draft', 'issued', 'paid', 'cancelled');
exception when duplicate_object then null;
end $$;

create table if not exists billing.invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  guardian_id uuid references clients.guardians(id),
  pet_id uuid references clients.pets(id),
  invoice_number text not null,
  status billing.invoice_status not null default 'draft',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  tax numeric(12,2) not null default 0 check (tax >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  notes text,
  issued_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references neon_auth.user(id) on delete set null,
  unique (tenant_id, invoice_number)
);
create table if not exists billing.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references billing.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1 check (quantity > 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  total numeric(12,2) not null default 0 check (total >= 0)
);
create index if not exists invoices_tenant_date_idx on billing.invoices (tenant_id, created_at desc);

create extension if not exists btree_gist;
do $$ begin
  alter table appointments.appointments add constraint appointments_same_pet_no_overlap
    exclude using gist (tenant_id with =, pet_id with =, tstzrange(starts_at, ends_at) with &&)
    where (status not in ('cancelled', 'no_show'));
exception when duplicate_object then null;
end $$;
