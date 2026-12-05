create schema if not exists appointments;
create schema if not exists clinical;
create schema if not exists inventory;

do $$ begin
  create type appointments.appointment_status as enum ('scheduled', 'confirmed', 'waiting', 'in_consultation', 'completed', 'cancelled', 'no_show');
exception when duplicate_object then null;
end $$;

create table if not exists appointments.appointments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  branch_id uuid references identity.branches(id),
  pet_id uuid not null references clients.pets(id),
  veterinarian_id uuid references neon_auth.user(id),
  title text not null default 'Consulta veterinaria',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status appointments.appointment_status not null default 'scheduled',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references neon_auth.user(id) on delete set null,
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists appointments_tenant_start_idx on appointments.appointments (tenant_id, starts_at);

create table if not exists clinical.consultations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  pet_id uuid not null references clients.pets(id),
  veterinarian_id uuid references neon_auth.user(id),
  appointment_id uuid references appointments.appointments(id) on delete set null,
  subjective text not null default '', objective text not null default '', assessment text not null default '', plan text not null default '',
  weight_kg numeric(6,2), temperature_c numeric(4,1), heart_rate integer, respiratory_rate integer,
  created_at timestamptz not null default now(), created_by uuid references neon_auth.user(id) on delete set null
);
create index if not exists consultations_pet_date_idx on clinical.consultations (tenant_id, pet_id, created_at desc);

create table if not exists inventory.products (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null references identity.tenants(id), branch_id uuid references identity.branches(id),
  name text not null, sku text, category text not null default 'general', unit text not null default 'unidad', current_stock numeric(10,2) not null default 0,
  minimum_stock numeric(10,2) not null default 0, expiration_date date, active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index if not exists products_tenant_sku_key on inventory.products (tenant_id, sku) where sku is not null;
create table if not exists inventory.stock_movements (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null references identity.tenants(id), product_id uuid not null references inventory.products(id),
  quantity numeric(10,2) not null, movement_type text not null check (movement_type in ('purchase','sale','adjustment','loss')), reason text, created_at timestamptz not null default now(), created_by uuid references neon_auth.user(id) on delete set null
);

insert into identity.branches (tenant_id, name) select id, 'Sede principal' from identity.tenants where slug = 'demo' on conflict (tenant_id, name) do nothing;
