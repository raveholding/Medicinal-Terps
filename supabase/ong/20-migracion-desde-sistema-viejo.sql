-- ======================================================================
-- Medicinal Terps · migración del sistema viejo (esquema public) al sistema ONG de VB (esquema ong)
-- 2026-12-23 · Idempotente: se puede correr más de una vez sin duplicar nada (ids estables + on conflict do nothing).
-- SÓLO LEE el esquema public: no borra ni modifica nada del sistema viejo.
-- Antes de correrla se guardó el respaldo completo de public y ong en ong.respaldo_migracion.
-- Qué pasa:
--   · organización (ong.tenants) con el mismo id que en el sistema viejo y los permisos por defecto del sistema ONG
--   · usuarios: los miembros del sistema viejo entran con el mismo correo y la misma clave (Auth es común a los dos esquemas)
--   · pacientes (socios activos) con DNI, legajo, datos de la historia clínica, REPROCANN y carpeta de Drive
--   · documentos del legajo (sólo los enlaces a Drive; los archivos no se mueven)
--   · sellos del Club, el turno pedido por la web y la solicitud de historia clínica que estaba sin incorporar
--   · un registro de auditoría con el resumen
-- No se migran (quedan en public y en el respaldo): datos de ejemplo borrados, productos/stock de ejemplo
-- (lotes EJ-…), las 5 entregas de prueba sin paciente, cajas (vivían sólo en cada equipo), menú publicado y tarjetas del Club.
-- ======================================================================
do $mig$
declare
  tid uuid;
  n int;
begin
  select id into tid from public.tenants order by created_at limit 1;
  if tid is null then raise exception 'no hay organización en el sistema viejo'; end if;
  if exists (select 1 from ong.tenants where id <> tid) then raise exception 'el esquema ong ya tiene otra organización: no se migra'; end if;

  -- 1) organización y usuarios
  insert into ong.tenants (id, nombre, perms, created_at)
  select t.id, t.nombre, ong.perms_defecto(), t.created_at from public.tenants t where t.id = tid
  on conflict (id) do nothing;

  insert into ong.miembros (user_id, tenant_id, nombre, correo, rol, activo, cambiar, created_at)
  select m.user_id, tid, left(coalesce(nullif(trim(m.nombre), ''), split_part(m.email, '@', 1)), 80), lower(trim(m.email)),
         case when m.rol in ('admin','supervisor','mostrador','operador') then m.rol else 'operador' end,
         coalesce(m.activo, true), false, coalesce(m.created_at, now())
  from public.miembros m
  where m.tenant_id = tid and exists (select 1 from auth.users u where u.id = m.user_id)
  on conflict (user_id) do nothing;

  -- 2) pacientes: socios activos (los de ejemplo están borrados y no pasan)
  create temp table _mig_pac on commit drop as
  with s as (
    select r.id as old_id, r.data d,
           regexp_replace(coalesce(r.data->>'doc', ''), '\D', '', 'g') as docnum,
           upper(coalesce(nullif(r.data->>'docTipo', ''), 'DNI')) as doctipo
    from public.registros r
    where r.tenant_id = tid and r.col = 'socios' and not r.deleted and not coalesce((r.data->>'ejemplo')::boolean, false)
  ), c as (
    select s.*, count(*) over (partition by docnum) as repetidos,
           row_number() over (partition by docnum order by (d->>'created')::bigint nulls last, old_id) as orden
    from s
  )
  select old_id, d, docnum, doctipo,
         case when doctipo = 'DNI' and docnum ~ '^\d{6,9}$' and orden = 1 then docnum
              else '88' || lpad(((('x' || substr(md5('mt-mig|' || old_id), 1, 12))::bit(48)::bigint) % 100000000000)::text, 11, '0') end as clave,
         case when repetidos > 1 and orden > 1 then 'repetido' else '' end as dup
  from c;

  insert into ong.registros (tenant_id, col, id, data)
  select tid, 'pacientes', p.clave, jsonb_strip_nulls(jsonb_build_object(
      'dni', p.clave,
      'leg', d->>'legajo',
      'doc', case when p.docnum <> '' then jsonb_build_object('tipo', case when p.doctipo in ('DNI','CUIT','CUIL') then p.doctipo else 'DNI' end, 'num', p.docnum) else null end,
      'nombre', left(coalesce(nullif(trim(d->>'name'), ''), trim(coalesce(d->>'nombre', '') || ' ' || coalesce(d->>'apellido', ''))), 120),
      'nac', coalesce(d->>'bday', ''),
      'tel', right(regexp_replace(coalesce(d->>'wa', ''), '\D', '', 'g'), 10),
      'email', coalesce(d->>'email', ''),
      'dir', coalesce(d->>'domicilio', ''),
      'cp', coalesce(d->>'cp', ''),
      'obraSocial', coalesce(d->>'obraSocial', ''),
      'ocupacion', coalesce(d->>'ocupacion', ''),
      'motivo', coalesce(d->>'motivo', ''),
      'dudas', coalesce(d->>'notes', ''),
      'codSeg', '',
      'historiaCompleta', coalesce((d->>'consentInf')::boolean, false),
      'consentimiento', case when coalesce((d->>'consentInf')::boolean, false) and coalesce((d->>'consentInfDate')::bigint, 0) > 0
                             then to_char(to_timestamp((d->>'consentInfDate')::bigint / 1000.0) at time zone 'America/Argentina/Salta', 'YYYY-MM-DD') else '' end,
      'reprocann', case when coalesce(d->'reprocann'->>'venc', '') ~ '^\d{4}-\d{2}-\d{2}$'
                        then jsonb_build_object('estado', 'valido', 'vence', d->'reprocann'->>'venc', 'carnet', false, 'nro', coalesce(d->'reprocann'->>'nro', ''))
                        else jsonb_build_object('estado', 'sin', 'vence', null, 'carnet', false, 'nro', coalesce(d->'reprocann'->>'nro', '')) end,
      'repDeclarado', case d->>'estadoDecl' when 'vig' then 'Vigente (declarado por el paciente)' when 'tram' then 'En trámite (declarado por el paciente)' when 'otro' then 'Otro (declarado por el paciente)' else '' end,
      'comerciales', coalesce((d->>'consent')::boolean, false),
      'alta', case when coalesce((d->>'created')::bigint, 0) > 0 then to_char(to_timestamp((d->>'created')::bigint / 1000.0) at time zone 'America/Argentina/Salta', 'YYYY-MM-DD') else to_char(now(), 'YYYY-MM-DD') end,
      'drive1', coalesce(d->>'drive', ''),
      'drive2', '',
      'driveId', nullif(d->>'driveId', ''),
      'origen', case when d->>'origen' = 'web' then 'menú público' else 'sistema anterior' end,
      'driveKey', d->>'legajo',
      'driveCarpeta', 'Legajo ' || (d->>'legajo') || ' · ' || left(coalesce(nullif(trim(d->>'name'), ''), coalesce(d->>'nombre', '')), 60),
      'tutor', case when jsonb_typeof(d->'tutor') = 'object' then left(trim(concat_ws(' · ', d->'tutor'->>'nombre', nullif(d->'tutor'->>'parentesco', ''), case when coalesce(d->'tutor'->>'doc', '') <> '' then 'DNI ' || (d->'tutor'->>'doc') end, nullif(d->'tutor'->>'wa', ''))), 120) else null end,
      'revisar', case when coalesce((d->>'verificado')::boolean, false) then null else true end,
      'posibleDup', case when p.dup <> '' then p.docnum else null end,
      'mig', true,
      'legAnterior', p.old_id,
      'migNota', 'Migrado del sistema anterior el 2026-12-23.'
    ))
  from _mig_pac p
  on conflict (tenant_id, col, id) do nothing;

  -- 3) documentos del legajo: se mantienen los enlaces de Drive (no se mueve ningún archivo)
  insert into ong.registros (tenant_id, col, id, data)
  select tid, 'legDocs', r.id, jsonb_strip_nulls(jsonb_build_object(
      'id', r.id, 'dni', p.clave, 'nombre', coalesce(r.data->>'nombre', r.data->>'tipo'), 'tipo', r.data->>'tipo', 'mime', r.data->>'mime', 'ext', r.data->>'ext',
      'size', (r.data->>'size')::bigint, 'hash', r.data->>'hash', 'version', (r.data->>'version')::int, 'nombreDrive', r.data->>'nombreDrive',
      'ts', to_char(to_timestamp((r.data->>'ts')::bigint / 1000.0) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'user', coalesce(r.data->>'user', 'Sistema anterior'), 'estado', case when coalesce(r.data->>'fileId', '') <> '' then 'subido' else 'anterior' end,
      'origen', coalesce(r.data->>'origen', 'archivo'), 'driveFileId', nullif(r.data->>'fileId', ''), 'url', nullif(r.data->>'url', ''), 'mig', true))
  from public.registros r join _mig_pac p on p.old_id = r.data->>'socioId'
  where r.tenant_id = tid and r.col = 'legDocs' and not r.deleted
  on conflict (tenant_id, col, id) do nothing;

  -- 4) sellos del Club (uno por fecha registrada)
  insert into ong.registros (tenant_id, col, id, data)
  select tid, 'sellos', 'SE-mig-' || p.old_id || '-' || x.i,
         jsonb_build_object('id', 'SE-mig-' || p.old_id || '-' || x.i, 'dni', p.clave, 'fecha', x.f, 'ts', x.f || 'T12:00:00.000Z', 'tipo', 'sello', 'cant', 1, 'motivo', 'Sello del sistema anterior', 'user', 'Migración', 'mig', true)
  from _mig_pac p, lateral jsonb_array_elements_text(case when jsonb_typeof(p.d->'stamps') = 'array' then p.d->'stamps' else '[]'::jsonb end) with ordinality as x(f, i)
  where x.f ~ '^\d{4}-\d{2}-\d{2}$'
  on conflict (tenant_id, col, id) do nothing;

  -- 5) turnos pedidos por la web
  insert into ong.registros (tenant_id, col, id, data)
  select tid, 'm_turnos', 'TU-mig-' || r.id, jsonb_build_object(
      'id', 'TU-mig-' || r.id, 'ts', to_char(to_timestamp((r.data->>'created')::bigint / 1000.0) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'ident', coalesce(r.data->>'ident', ''), 'pac', coalesce((select p.clave from _mig_pac p where p.old_id = r.id or p.docnum = regexp_replace(coalesce(r.data->>'ident', ''), '\D', '', 'g') limit 1), ''),
      'tel10', right(regexp_replace(coalesce(r.data->>'wa', ''), '\D', '', 'g'), 10), 'motivo', coalesce(r.data->>'motivo', ''), 'fecha', coalesce(r.data->>'dia', ''),
      'franja', coalesce(r.data->>'hora', ''), 'nota', 'Turno del sistema anterior', 'estado', coalesce(nullif(r.data->>'estado', ''), 'solicitado'), 'mig', true)
  from public.registros r
  where r.tenant_id = tid and r.col = 'turnos' and not r.deleted
  on conflict (tenant_id, col, id) do nothing;

  -- 6) historias clínicas enviadas por la web que el sistema viejo todavía no había incorporado:
  --    pasan como solicitud pendiente del sistema nuevo (el equipo la incorpora y verifica desde «Solicitudes»)
  insert into ong.solicitudes_publicas (tenant_id, tipo, payload, leg, nonce, estado, created_at)
  select tid, 'hc', jsonb_strip_nulls(jsonb_build_object(
      'nombre', left(trim(coalesce(s.payload->>'nombre', '') || ' ' || coalesce(s.payload->>'apellido', '')), 120),
      'tel', right(regexp_replace(coalesce(s.payload->>'wa', ''), '\D', '', 'g'), 10),
      'doc', case when coalesce(s.payload->>'doc', '') <> '' then jsonb_build_object('tipo', coalesce(nullif(s.payload->>'docTipo', ''), 'DNI'), 'num', regexp_replace(s.payload->>'doc', '\D', '', 'g')) end,
      'nac', s.payload->>'fnac', 'email', s.payload->>'email', 'dir', s.payload->>'domicilio', 'cp', s.payload->>'cp', 'obraSocial', s.payload->>'obraSocial',
      'ocupacion', s.payload->>'ocupacion', 'motivo', s.payload->>'motivo', 'dudas', s.payload->>'dudas',
      'rep', jsonb_build_object('estado', case when s.payload->>'estado' = 'tram' then 'tramite' else 'sin' end),
      'repDeclarado', s.payload->>'estado', 'comerciales', coalesce((s.payload->>'consentComm')::boolean, false), 'origenMig', 'sistema anterior')),
    'L-' || to_char(s.created_at at time zone 'America/Argentina/Salta', 'YYMMDD') || '-' || upper(translate(substr(md5('mt-mig|' || s.id), 1, 6), '01', 'XY')),
    'mig-' || s.id::text, 'pendiente', s.created_at
  from public.solicitudes_web s
  where s.tenant_id = tid and s.tipo = 'hc' and s.estado = 'nuevo'
  on conflict (tenant_id, nonce) do nothing;

  -- 7) auditoría
  select count(*) into n from ong.registros where tenant_id = tid and col = 'pacientes';
  insert into ong.registros (tenant_id, col, id, data)
  values (tid, 'audit', 'AU-srv-mig-20261223', jsonb_build_object('id', 'AU-srv-mig-20261223', 'ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'user', 'Sistema', 'rol', '', 'accion', 'Migración desde el sistema anterior',
    'detalle', 'Pacientes, documentos (enlaces de Drive), sellos, turnos y solicitudes del sistema anterior. Respaldo previo en ong.respaldo_migracion. Pacientes en la nube: ' || n, 'srv', true))
  on conflict (tenant_id, col, id) do nothing;
end
$mig$;
