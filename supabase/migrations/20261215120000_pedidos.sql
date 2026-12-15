-- Pedidos guardados con número.
-- El cliente solo manda QUÉ quiere (café, tamaño, molienda, cantidad) y sus datos de entrega.
-- Los PRECIOS y el TOTAL los calcula la base de datos con el catálogo, así nadie puede cambiarlos.
-- El mensaje de WhatsApp lleva el número del pedido y el pedido real se ve en /pedidos.
--
-- Quién ve los pedidos:
--   * administradores (tabla "administradores"): todo, como siempre.
--   * encargados de pedidos (tabla "encargados_pedidos"): SOLO los pedidos; no pueden
--     tocar cafés, precios, reseñas ni ajustes.

create table public.encargados_pedidos (
  email text primary key,
  creado_en timestamptz not null default now()
);
alter table public.encargados_pedidos enable row level security;

-- ¿Quien hace la consulta puede ver y atender pedidos? (administrador o encargado)
create or replace function public.puede_ver_pedidos()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.es_admin() or exists (
    select 1 from public.encargados_pedidos
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create policy "Un administrador ve la lista de encargados"
  on public.encargados_pedidos for select to authenticated
  using (public.es_admin());

create table public.pedidos (
  -- Número del pedido: 1, 2, 3... (se muestra como #0001).
  numero bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  nombre text not null default '' check (length(nombre) <= 80),
  entrega text not null default '' check (length(entrega) <= 200),
  referencia text not null default '' check (length(referencia) <= 300),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  -- Copia de lo pedido, con el precio del momento:
  -- [{"cafe_id", "slug", "nombre", "marca", "peso", "molienda", "cantidad", "precio", "subtotal"}]
  productos jsonb not null check (jsonb_typeof(productos) = 'array'),
  total integer not null check (total >= 0),
  estado text not null default 'nuevo'
    check (estado in ('nuevo', 'confirmado', 'entregado', 'cancelado')),
  actualizado_en timestamptz not null default now()
);
create index pedidos_estado on public.pedidos (estado, creado_en desc);
alter table public.pedidos enable row level security;

-- Nadie escribe pedidos directamente: solo con la función crear_pedido (más abajo).
create policy "Administradores y encargados ven los pedidos"
  on public.pedidos for select to authenticated
  using (public.puede_ver_pedidos());
create policy "Administradores y encargados cambian el estado"
  on public.pedidos for update to authenticated
  using (public.puede_ver_pedidos()) with check (public.puede_ver_pedidos());
create policy "Solo administradores borran pedidos"
  on public.pedidos for delete to authenticated
  using (public.es_admin());

-- Encargados solo pueden cambiar el estado, nada más del pedido.
revoke update on public.pedidos from anon, authenticated;
grant update (estado) on public.pedidos to authenticated;

create trigger pedidos_actualizado before update on public.pedidos
  for each row execute function public.marcar_actualizado();

-- Crea un pedido calculando los precios con el catálogo. La usa el carrito (clientes sin cuenta).
-- p_lineas: [{"slug": "...", "peso": "250 g", "molienda": "Molido", "cantidad": 2}, ...]
create or replace function public.crear_pedido(
  p_lineas jsonb,
  p_nombre text default '',
  p_entrega text default '',
  p_referencia text default '',
  p_lat double precision default null,
  p_lng double precision default null
)
returns public.pedidos
language plpgsql
security definer
set search_path = ''
as $$
declare
  linea jsonb;
  cafe public.cafes;
  precio_base integer;
  precio integer;
  cantidad integer;
  productos jsonb := '[]'::jsonb;
  total integer := 0;
  nuevo public.pedidos;
begin
  if jsonb_typeof(p_lineas) <> 'array' or jsonb_array_length(p_lineas) = 0 then
    raise exception 'El carrito está vacío';
  end if;
  if jsonb_array_length(p_lineas) > 30 then
    raise exception 'Demasiados productos en un pedido';
  end if;

  for linea in select * from jsonb_array_elements(p_lineas) loop
    select * into cafe from public.cafes c
      where c.slug = linea ->> 'slug' and c.publicado and not c.agotado;
    if not found then
      raise exception 'Un café del carrito ya no está a la venta';
    end if;

    select (t ->> 'precio')::integer into precio_base
      from jsonb_array_elements(cafe.tamanos) t
      where t ->> 'peso' = linea ->> 'peso';
    if precio_base is null then
      raise exception 'Tamaño no disponible';
    end if;

    if coalesce(linea ->> 'molienda', '') not in ('En grano', 'Molido') then
      raise exception 'Molienda no válida';
    end if;

    cantidad := (linea ->> 'cantidad')::integer;
    if cantidad is null or cantidad < 1 or cantidad > 50 then
      raise exception 'Cantidad no válida';
    end if;

    -- Mismo cálculo que precioFinal() en src/lib/cafes.js.
    precio := case when cafe.descuento > 0
      then round(precio_base * (1 - cafe.descuento / 100.0))::integer
      else precio_base end;

    productos := productos || jsonb_build_object(
      'cafe_id', cafe.id, 'slug', cafe.slug, 'nombre', cafe.nombre, 'marca', cafe.marca,
      'peso', linea ->> 'peso', 'molienda', linea ->> 'molienda',
      'cantidad', cantidad, 'precio', precio, 'subtotal', precio * cantidad
    );
    total := total + precio * cantidad;
    precio_base := null;
  end loop;

  insert into public.pedidos (nombre, entrega, referencia, lat, lng, productos, total)
  values (
    left(trim(coalesce(p_nombre, '')), 80),
    left(trim(coalesce(p_entrega, '')), 200),
    left(trim(coalesce(p_referencia, '')), 300),
    p_lat, p_lng, productos, total
  )
  returning * into nuevo;
  return nuevo;
end;
$$;

revoke execute on function public.crear_pedido from public;
grant execute on function public.crear_pedido to anon, authenticated;
