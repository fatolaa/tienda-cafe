-- Bolsas 3D fieles a las reales (pedido de Fabian, 2026-12-24).
-- Cada café puede tener:
--   * el tipo de bolsa y sus medidas reales en centímetros (la tienda 3D arma la bolsa con esa forma),
--   * fotos de los costados y de la base (además de frente y atrás, que ya existían),
--   * o un escaneo 3D (.glb, hecho con el celular con Polycam o KIRI Engine), que se usa en lugar del molde.
-- Vacío = la bolsa 3D sigue como antes (doypack de 15 x 24 x 8 cm).
alter table public.cafes
  add column if not exists bolsa_tipo text check (bolsa_tipo in ('doypack', 'fuelle', 'fondo-plano', 'alambre')),
  add column if not exists bolsa_ancho numeric check (bolsa_ancho between 3 and 60),
  add column if not exists bolsa_alto numeric check (bolsa_alto between 3 and 80),
  add column if not exists bolsa_fondo numeric check (bolsa_fondo between 1 and 40),
  add column if not exists foto_izquierda_url text,
  add column if not exists foto_derecha_url text,
  add column if not exists foto_base_url text,
  add column if not exists modelo_3d_url text,
  add column if not exists modelo_3d_giro integer not null default 0 check (modelo_3d_giro in (0, 90, 180, 270));

-- Depósito para los escaneos 3D. Público para leer; solo los administradores suben, cambian y borran.
-- El panel sube el archivo directo desde el navegador (con la sesión del administrador), porque
-- un escaneo puede pesar varios MB y no entra en un envío normal del formulario.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('modelos', 'modelos', true, 26214400, array['model/gltf-binary'])
on conflict (id) do nothing;

drop policy if exists "Administradores suben modelos" on storage.objects;
create policy "Administradores suben modelos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'modelos' and public.es_admin());
drop policy if exists "Administradores cambian modelos" on storage.objects;
create policy "Administradores cambian modelos"
  on storage.objects for update to authenticated
  using (bucket_id = 'modelos' and public.es_admin());
drop policy if exists "Administradores borran modelos" on storage.objects;
create policy "Administradores borran modelos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'modelos' and public.es_admin());
