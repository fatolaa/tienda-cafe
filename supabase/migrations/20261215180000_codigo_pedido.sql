-- Código del pedido: 6 letras y números al azar (por ejemplo "K7Q3MZ").
-- Es lo que ve el cliente y lo que viaja en el mensaje de WhatsApp, en lugar del número
-- correlativo (#0004), que dejaba ver cuántos pedidos tiene la tienda (pedido de Fabian, 2026-12-15).
-- El número sigue existiendo por dentro para ordenar los pedidos.

-- Sin letras ni números que se confunden (0/O, 1/I/L).
create or replace function public.codigo_pedido_nuevo()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 6);
$$;

-- Los pedidos que ya existen también reciben su código.
alter table public.pedidos
  add column if not exists codigo text not null unique default public.codigo_pedido_nuevo();
