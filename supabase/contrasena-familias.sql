-- Contraseña de las familias (TAPit)
-- La contraseña se guarda cifrada (bcrypt) en families.password_hash y solo la revisa
-- verify_family_code dentro de Supabase. La tabla families no se puede leer desde la página
-- (RLS activo, sin políticas), así que nadie ve los códigos ni las contraseñas cifradas.
--
-- Poner o cambiar la contraseña de una familia (en Supabase > SQL Editor):
--   update public.families
--      set password_hash = extensions.crypt('la-contraseña', extensions.gen_salt('bf'))
--    where access_code = 'FAM1';
-- Una familia sin contraseña (password_hash vacío) no puede entrar.

alter table public.families add column if not exists password_hash text;

-- Quita la versión anterior (sin contraseña) para que no se pueda seguir usando
drop function if exists public.verify_family_code(text, text);

create or replace function public.verify_family_code(
  p_code text,
  p_password text default null,
  p_device_info text default null
)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_family public.families%rowtype;
  v_session public.login_sessions%rowtype;
begin
  if p_code is null or trim(p_code) = '' or p_password is null or p_password = '' then
    return jsonb_build_object('ok', false, 'error', 'Código y contraseña requeridos');
  end if;

  select * into v_family
  from public.families
  where upper(trim(access_code)) = upper(trim(p_code))
    and is_active = true
  limit 1;

  -- Mismo mensaje si falla el código o la contraseña, para no revelar qué códigos existen
  if not found or v_family.password_hash is null
     or v_family.password_hash <> extensions.crypt(p_password, v_family.password_hash) then
    return jsonb_build_object('ok', false, 'error', 'Código o contraseña incorrectos');
  end if;

  insert into public.login_sessions (family_id, device_info)
  values (v_family.id, p_device_info)
  returning * into v_session;

  return jsonb_build_object(
    'ok', true,
    'family_id', v_family.id,
    'display_name', v_family.display_name,
    'family_label', v_family.display_name,
    'login_session_id', v_session.id,
    'logged_in_at', v_session.logged_in_at
  );
end;
$function$;

grant execute on function public.verify_family_code(text, text, text) to anon, authenticated;
