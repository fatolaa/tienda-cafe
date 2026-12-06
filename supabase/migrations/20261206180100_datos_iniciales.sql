-- Datos iniciales: los 8 cafés de ejemplo y los ajustes de la tienda (PROVISIONALES).
-- Se cargan una sola vez al instalar; después todo se edita desde /admin.
insert into public.cafes (slug, nombre, marca, descripcion, origen, tueste, notas, altura, proceso, variedad, puntaje, tamanos, color, destacado, orden) values
  ('caranavi-tueste-medio', 'Caranavi Tueste Medio', 'Altura Yungueña', 'Un café equilibrado y dulce, ideal para empezar el día. Funciona bien en prensa francesa, filtro o cafetera italiana.', 'Caranavi, La Paz', 'Medio', array['Chocolate','Caramelo','Nuez']::text[], '1.600 m', 'Lavado', 'Typica', 84, '[{"peso":"250 g","precio":45},{"peso":"500 g","precio":85},{"peso":"1 kg","precio":160}]'::jsonb, '#8B5A2B', true, 1),
  ('samaipata-honey', 'Samaipata Honey', 'Valle Alto', 'Dulzor de miel con acidez brillante. Pensado para métodos de filtrado como V60 o Chemex.', 'Samaipata, Santa Cruz', 'Claro', array['Miel','Durazno','Floral']::text[], '1.700 m', 'Honey', 'Caturra', 86, '[{"peso":"250 g","precio":55},{"peso":"500 g","precio":100}]'::jsonb, '#C8873A', true, 2),
  ('coroico-oscuro', 'Coroico Tueste Oscuro', 'Altura Yungueña', 'Intenso y con mucho cuerpo. Excelente para espresso y para tomar con leche.', 'Coroico, La Paz', 'Oscuro', array['Cacao amargo','Tostado','Especias']::text[], '1.500 m', 'Lavado', 'Catuaí', 82, '[{"peso":"250 g","precio":42},{"peso":"500 g","precio":80},{"peso":"1 kg","precio":150}]'::jsonb, '#3E2618', true, 3),
  ('taipiplaya-natural', 'Taipiplaya Natural', 'Finca Las Nubes', 'Proceso natural con notas frutales marcadas. Un café para descubrir sabores nuevos.', 'Taipiplaya, La Paz', 'Medio', array['Frutos rojos','Vino','Panela']::text[], '1.800 m', 'Natural', 'Bourbon', 87, '[{"peso":"250 g","precio":60},{"peso":"500 g","precio":115}]'::jsonb, '#9E3B3B', false, 4),
  ('yungas-clasico', 'Yungas Clásico', 'Café del Tunari', 'El café de todos los días: suave, redondo y rendidor. Muy bueno en cafetera de goteo.', 'Sud Yungas, La Paz', 'Medio', array['Chocolate con leche','Almendra']::text[], '1.400 m', 'Lavado', 'Typica y Caturra', 82, '[{"peso":"250 g","precio":35},{"peso":"500 g","precio":65},{"peso":"1 kg","precio":120}]'::jsonb, '#6F4E37', false, 5),
  ('tunari-espresso', 'Blend Espresso Tunari', 'Café del Tunari', 'Mezcla pensada para máquina de espresso: crema densa y sabor que resiste bien la leche.', 'Yungas y Caranavi, La Paz', 'Oscuro', array['Cacao','Caramelo quemado']::text[], '1.400 a 1.700 m', 'Lavado', 'Mezcla', 83, '[{"peso":"500 g","precio":75},{"peso":"1 kg","precio":140}]'::jsonb, '#2B1D14', false, 6),
  ('nubes-geisha', 'Geisha Edición Limitada', 'Finca Las Nubes', 'Un café de especialidad poco común, delicado y muy aromático. Recomendado en V60.', 'Caranavi, La Paz', 'Claro', array['Jazmín','Bergamota','Té negro']::text[], '1.900 m', 'Lavado', 'Geisha', 89, '[{"peso":"250 g","precio":120}]'::jsonb, '#5B7553', false, 7),
  ('valle-alto-descafeinado', 'Descafeinado Suave', 'Valle Alto', 'Todo el sabor, sin la cafeína. Para disfrutar una taza en la tarde o la noche.', 'Samaipata, Santa Cruz', 'Medio', array['Chocolate','Galleta']::text[], '1.600 m', 'Descafeinado al agua', 'Caturra', 81, '[{"peso":"250 g","precio":50},{"peso":"500 g","precio":95}]'::jsonb, '#7A6A55', false, 8)
on conflict (slug) do nothing;

insert into public.ajustes (id, nombre, lema, ciudad, whatsapp, mensaje_whatsapp, envio_plazo, envio_costo, envio_pagos, horario) values (
  1,
  'Grano Andino',
  'Café boliviano de varias marcas, entregado en Cochabamba',
  'Cochabamba',
  '59161612279',
  'Hola, tengo una consulta sobre sus cafés.',
  '24 a 48 horas hábiles',
  'Según tu zona; te lo confirmamos por WhatsApp antes de cerrar el pedido',
  'Pago por QR o en efectivo al recibir',
  'Lunes a sábado, de 9:00 a 19:00'
) on conflict (id) do nothing;
