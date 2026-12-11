-- Desstapa · Fichas imprimibles (logopeda)
-- Pegar en Supabase > SQL Editor y ejecutar una vez.
-- Solo los correos de admin_emails (is_tapit_admin) pueden ver, crear y borrar fichas.

create table if not exists public.fichas_imprimibles (
  id          uuid primary key default gen_random_uuid(),
  oracion     text not null check (length(oracion) between 1 and 200),
  imagen_path text not null,               -- ruta en el bucket "fichas"
  pictos      jsonb not null default '[]', -- [{ "palabra": "niño", "id": 2457 }, ...] máx. 5
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);

alter table public.fichas_imprimibles enable row level security;

drop policy if exists "fichas admin" on public.fichas_imprimibles;
create policy "fichas admin" on public.fichas_imprimibles
  for all to authenticated
  using (public.is_tapit_admin())
  with check (public.is_tapit_admin());

-- Imágenes de la situación (privadas, máx. 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fichas', 'fichas', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "fichas admin imagenes" on storage.objects;
create policy "fichas admin imagenes" on storage.objects
  for all to authenticated
  using (bucket_id = 'fichas' and public.is_tapit_admin())
  with check (bucket_id = 'fichas' and public.is_tapit_admin());
