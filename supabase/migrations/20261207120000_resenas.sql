-- Reseñas de los cafés, escritas por los clientes (sin cuenta).
-- Cada reseña llega OCULTA (aprobada = false) y aparece en la tienda
-- solo cuando un administrador la aprueba desde el panel (/admin/resenas).

create table public.resenas (
  id uuid primary key default gen_random_uuid(),
  cafe_id uuid not null references public.cafes (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 2 and 60),
  estrellas integer not null check (estrellas between 1 and 5),
  titulo text not null default '' check (length(titulo) <= 80),
  texto text not null check (length(trim(texto)) between 10 and 1500),
  aprobada boolean not null default false,
  creado_en timestamptz not null default now()
);
create index resenas_cafe on public.resenas (cafe_id, aprobada, creado_en desc);
alter table public.resenas enable row level security;

create policy "Todos ven las reseñas aprobadas"
  on public.resenas for select to anon, authenticated
  using (aprobada or public.es_admin());

-- Cualquiera puede escribir una reseña, pero siempre entra oculta
-- y solo para un café publicado.
create policy "Cualquiera envía una reseña para revisar"
  on public.resenas for insert to anon, authenticated
  with check (
    not aprobada
    and exists (select 1 from public.cafes c where c.id = cafe_id and c.publicado)
  );

create policy "Solo administradores aprueban u ocultan reseñas"
  on public.resenas for update to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "Solo administradores borran reseñas"
  on public.resenas for delete to authenticated
  using (public.es_admin());
