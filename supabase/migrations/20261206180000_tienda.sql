-- Base de datos de la tienda.
-- Tablas: cafes (catálogo), ajustes (datos generales, una sola fila) y administradores.
-- Seguridad: cualquiera puede VER los cafés publicados y los ajustes;
-- solo los correos que están en "administradores" pueden cambiar algo.

-- ¿El usuario que hace la consulta es administrador?
create table public.administradores (
  email text primary key,
  creado_en timestamptz not null default now()
);
alter table public.administradores enable row level security;

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.administradores
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create policy "Un administrador ve la lista de administradores"
  on public.administradores for select to authenticated
  using (public.es_admin());

-- Catálogo de cafés.
create table public.cafes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null check (length(trim(nombre)) > 0),
  marca text not null check (length(trim(marca)) > 0),
  descripcion text not null default '',
  origen text not null default '',
  tueste text not null default 'Medio',
  notas text[] not null default '{}',
  altura text not null default '',
  proceso text not null default '',
  variedad text not null default '',
  puntaje integer check (puntaje between 0 and 100),
  -- Tamaños con su precio en Bs: [{"peso": "250 g", "precio": 45}, ...]
  tamanos jsonb not null default '[]' check (jsonb_typeof(tamanos) = 'array'),
  -- Descuento en porcentaje (0 = sin oferta).
  descuento integer not null default 0 check (descuento between 0 and 90),
  foto_url text,
  -- Color de la bolsa dibujada cuando no hay foto.
  color text not null default '#6F4E37',
  destacado boolean not null default false,
  agotado boolean not null default false,
  publicado boolean not null default true,
  orden integer not null default 0,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
alter table public.cafes enable row level security;

create policy "Todos ven los cafés publicados"
  on public.cafes for select to anon, authenticated
  using (publicado or public.es_admin());
create policy "Solo administradores agregan cafés"
  on public.cafes for insert to authenticated
  with check (public.es_admin());
create policy "Solo administradores editan cafés"
  on public.cafes for update to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "Solo administradores borran cafés"
  on public.cafes for delete to authenticated
  using (public.es_admin());

create or replace function public.marcar_actualizado()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;
create trigger cafes_actualizado before update on public.cafes
  for each row execute function public.marcar_actualizado();

-- Datos generales de la tienda: siempre una sola fila (id = 1).
create table public.ajustes (
  id integer primary key default 1 check (id = 1),
  nombre text not null default 'Grano Andino',
  lema text not null default '',
  ciudad text not null default 'Cochabamba',
  whatsapp text not null default '' check (whatsapp ~ '^[0-9]*$'),
  mensaje_whatsapp text not null default '',
  envio_plazo text not null default '',
  envio_costo text not null default '',
  envio_pagos text not null default '',
  horario text not null default '',
  actualizado_en timestamptz not null default now()
);
alter table public.ajustes enable row level security;

create policy "Todos ven los ajustes"
  on public.ajustes for select to anon, authenticated using (true);
create policy "Solo administradores cambian los ajustes"
  on public.ajustes for update to authenticated
  using (public.es_admin()) with check (public.es_admin());
create trigger ajustes_actualizado before update on public.ajustes
  for each row execute function public.marcar_actualizado();

-- Fotos de los cafés: cualquiera las ve, solo administradores las suben o borran.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Administradores suben fotos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.es_admin());
create policy "Administradores cambian fotos"
  on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.es_admin());
create policy "Administradores borran fotos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.es_admin());
