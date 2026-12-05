-- Ficha, edición y baja lógica de un paciente. Todas las operaciones obtienen
-- el tenant y el actor desde el JWT para no confiar en identificadores de la UI.
create or replace function clients.patient_detail(p_pet_id uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'guardian', jsonb_build_object(
      'id', g.id,
      'full_name', g.full_name,
      'document_number', g.document_number,
      'phone', g.phone,
      'email', g.email,
      'preferred_channel', g.preferred_channel
    ),
    'pet', jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'species', p.species,
      'sex', p.sex,
      'microchip', p.microchip,
      'status', p.status,
      'created_at', p.created_at
    )
  )
  from clients.pets as p
  join clients.guardians as g
    on g.id = p.guardian_id and g.tenant_id = p.tenant_id
  where p.id = p_pet_id
    and p.tenant_id = (select identity.jwt_tenant())
    and p.deleted_at is null
    and g.deleted_at is null
    and (select identity.jwt_role()) in ('clinic_admin', 'veterinarian', 'receptionist');
$$;

create or replace function clients.update_patient(
  p_pet_id uuid,
  p_guardian_full_name text,
  p_document_number text,
  p_phone text,
  p_email text,
  p_preferred_channel clients.preferred_channel,
  p_pet_name text,
  p_species clients.pet_species,
  p_sex text,
  p_microchip text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_tenant_id uuid := identity.jwt_tenant();
  v_guardian_id uuid;
begin
  if auth.uid() is null or v_tenant_id is null then
    raise exception 'AUTHENTICATION_REQUIRED';
  end if;
  if identity.jwt_role() not in ('clinic_admin', 'receptionist') then
    raise exception 'ROLE_NOT_ALLOWED';
  end if;
  if coalesce(nullif(trim(p_document_number), ''), nullif(trim(p_phone), ''), nullif(trim(p_email), '')) is null then
    raise exception 'GUARDIAN_CONTACT_REQUIRED';
  end if;

  select guardian_id into v_guardian_id
  from clients.pets
  where id = p_pet_id and tenant_id = v_tenant_id and deleted_at is null;
  if v_guardian_id is null then
    raise exception 'PATIENT_NOT_FOUND';
  end if;

  update clients.guardians
  set full_name = trim(p_guardian_full_name),
      document_number = nullif(trim(p_document_number), ''),
      phone = nullif(trim(p_phone), ''),
      email = nullif(lower(trim(p_email)), ''),
      preferred_channel = p_preferred_channel,
      updated_by = auth.uid()
  where id = v_guardian_id and tenant_id = v_tenant_id and deleted_at is null;

  update clients.pets
  set name = trim(p_pet_name),
      species = p_species,
      sex = nullif(trim(p_sex), ''),
      microchip = nullif(trim(p_microchip), ''),
      updated_by = auth.uid()
  where id = p_pet_id and tenant_id = v_tenant_id and deleted_at is null;

  return clients.patient_detail(p_pet_id);
end;
$$;

create or replace function clients.archive_patient(p_pet_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_tenant_id uuid := identity.jwt_tenant();
begin
  if auth.uid() is null or v_tenant_id is null then
    raise exception 'AUTHENTICATION_REQUIRED';
  end if;
  if identity.jwt_role() not in ('clinic_admin', 'receptionist') then
    raise exception 'ROLE_NOT_ALLOWED';
  end if;

  update clients.pets
  set deleted_at = now(), deleted_by = auth.uid(), updated_by = auth.uid()
  where id = p_pet_id and tenant_id = v_tenant_id and deleted_at is null;
  if not found then
    raise exception 'PATIENT_NOT_FOUND';
  end if;
end;
$$;

grant execute on function clients.patient_detail(uuid) to authenticated;
grant execute on function clients.update_patient(uuid, text, text, text, text, clients.preferred_channel, text, clients.pet_species, text, text) to authenticated;
grant execute on function clients.archive_patient(uuid) to authenticated;
revoke execute on function clients.patient_detail(uuid) from public, anon;
revoke execute on function clients.update_patient(uuid, text, text, text, text, clients.preferred_channel, text, clients.pet_species, text, text) from public, anon;
revoke execute on function clients.archive_patient(uuid) from public, anon;
