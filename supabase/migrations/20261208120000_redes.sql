-- Enlaces a las redes sociales de la tienda. Vacío = no se muestra el botón.
-- Se cambian desde el panel (/admin/ajustes); las reglas de seguridad de la
-- tabla ajustes ya existen: todos leen, solo los administradores cambian.
alter table public.ajustes
  add column if not exists instagram text not null default '',
  add column if not exists tiktok text not null default '',
  add column if not exists facebook text not null default '';
