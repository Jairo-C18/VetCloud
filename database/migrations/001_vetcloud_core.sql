-- VetCloud on Neon: domain schema.
-- Authentication users and sessions are managed by Neon Auth in neon_auth.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create schema if not exists identity;
create schema if not exists clients;
create schema if not exists audit;

do $$ begin
  create type identity.app_role as enum (
    'super_admin', 'clinic_admin', 'veterinarian', 'receptionist', 'guardian'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type identity.tenant_status as enum ('trial', 'active', 'suspended', 'cancelled');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type clients.pet_species as enum ('dog', 'cat', 'bird', 'exotic', 'other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type clients.preferred_channel as enum ('whatsapp', 'email', 'phone');
exception when duplicate_object then null;
end $$;

create table if not exists identity.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,63}$'),
  legal_name text not null,
  plan_code text not null default 'free' check (plan_code in ('free', 'basic', 'pro')),
  status identity.tenant_status not null default 'trial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists identity.branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  name text not null,
  timezone text not null default 'America/Lima',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, name)
);

-- Neon Auth user ids are UUID values.
create table if not exists identity.profiles (
  user_id uuid primary key references neon_auth.user(id) on delete cascade,
  tenant_id uuid references identity.tenants(id),
  role identity.app_role not null default 'clinic_admin',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (tenant_id is not null)
);

create index if not exists profiles_tenant_id_idx on identity.profiles (tenant_id);
create index if not exists branches_tenant_id_idx on identity.branches (tenant_id);

create table if not exists audit.log (
  id bigint generated always as identity primary key,
  tenant_id uuid,
  actor_id uuid references neon_auth.user(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  detail jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);

create index if not exists audit_log_tenant_at_idx on audit.log (tenant_id, at desc);

create table if not exists clients.guardians (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  auth_user_id uuid unique references neon_auth.user(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  document_number text,
  phone text,
  email text,
  preferred_channel clients.preferred_channel not null default 'whatsapp',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references neon_auth.user(id) on delete set null,
  updated_at timestamptz not null default now(),
  updated_by uuid references neon_auth.user(id) on delete set null,
  deleted_at timestamptz,
  deleted_by uuid references neon_auth.user(id) on delete set null,
  check (document_number is not null or phone is not null or email is not null)
);

create unique index if not exists guardians_tenant_document_active_key
  on clients.guardians (tenant_id, document_number)
  where document_number is not null and deleted_at is null;
create index if not exists guardians_tenant_name_trgm_idx
  on clients.guardians using gin (full_name gin_trgm_ops)
  where deleted_at is null;

create table if not exists clients.pets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id),
  guardian_id uuid not null references clients.guardians(id),
  name text not null check (char_length(trim(name)) >= 1),
  species clients.pet_species not null,
  breed text,
  sex text check (sex in ('female', 'male', 'unknown')),
  birth_date date,
  estimated_age_months integer check (estimated_age_months is null or estimated_age_months >= 0),
  weight_kg numeric(6, 2) check (weight_kg is null or weight_kg > 0),
  color text,
  microchip text,
  status text not null default 'active' check (status in ('active', 'inactive', 'deceased')),
  created_at timestamptz not null default now(),
  created_by uuid references neon_auth.user(id) on delete set null,
  updated_at timestamptz not null default now(),
  updated_by uuid references neon_auth.user(id) on delete set null,
  deleted_at timestamptz,
  deleted_by uuid references neon_auth.user(id) on delete set null
);

create unique index if not exists pets_tenant_microchip_active_key
  on clients.pets (tenant_id, microchip)
  where microchip is not null and deleted_at is null;
create index if not exists pets_tenant_name_trgm_idx
  on clients.pets using gin (name gin_trgm_ops)
  where deleted_at is null;
create index if not exists pets_guardian_id_idx
  on clients.pets (tenant_id, guardian_id)
  where deleted_at is null;

insert into identity.tenants (slug, legal_name, plan_code)
values ('demo', 'VetCloud Demo', 'free')
on conflict (slug) do nothing;

