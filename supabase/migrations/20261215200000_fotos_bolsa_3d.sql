-- Fotos de la bolsa para la tienda 3D: frente y atrás, tomadas bien de frente.
-- Se "pegan" sobre la bolsa 3D en lugar de la etiqueta dibujada (pedido de Fabian, 2026-12-15).
-- Vacías = la bolsa 3D sigue con la etiqueta dibujada. Se guardan en el mismo depósito "fotos".
alter table public.cafes
  add column if not exists foto_frente_url text,
  add column if not exists foto_atras_url text;
