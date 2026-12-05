create table if not exists identity.clinic_invitations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references identity.tenants(id) on delete cascade,
  email text not null,
  display_name text not null,
  role identity.app_role not null check (role in ('veterinarian','receptionist','guardian')),
  status text not null default 'pending' check (status in ('pending','accepted','cancelled')),
  invited_by uuid references neon_auth.user(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (tenant_id, email, status)
);
create index if not exists clinic_invitations_tenant_idx on identity.clinic_invitations (tenant_id, created_at desc);
