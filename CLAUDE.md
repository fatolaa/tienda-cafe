# Tienda de café: contexto del proyecto

## Objetivo
Tienda en línea, hecha desde cero (sin Shopify ni similares), para vender café de varias marcas y presentaciones en Bolivia, empezando por Cochabamba. El cliente recorre un catálogo, abre la ficha de cada café y ve características, precio y tamaño.

El dueño es Fabian (GitHub `fatolaa`). Es su primera tienda: se avanza paso a paso, de lo básico a lo profesional, y cada cambio se explica en español sencillo.

## Inspiración: https://latiendadelcafe.co/
Tienda colombiana multimarca (parece Shopify). Se toma su **estructura y experiencia**, nunca su marca, textos, fotos ni códigos promocionales.

| Elemento de la inspiración | Estado aquí |
| --- | --- |
| Portada: hero, destacados, cómo comprar | Hero y destacados hechos. "Cómo comprar" quitado del menú, pie y portada a pedido de Fabian (2026-12-08) |
| Tarjeta de producto: foto, marca, nombre, notas, precio "desde" | Hecho |
| Ficha con variantes (tamaño y molienda) y precio que cambia | Hecho. Solo botón "Agregar al carrito": el de "Pedir por WhatsApp" se quitó para que todo pedido pase por el carrito y deje nombre y ubicación (pedido de Fabian, 2026-12-15). En cafés agotados queda "Avísenme cuando vuelva" por WhatsApp |
| Tabla de características (origen, altura, proceso, variedad, tueste, notas, puntaje) | Hecho |
| Filtros del catálogo y orden | Hecho: marca, tueste, origen, precio máximo y orden, guardados en la URL. Diseño (2026-12-08, Fabian lo pidió más llamativo): panel verde oscuro con buscador grande y botones (píldoras) de marca y tueste, que se ponen lima al elegirlos; origen, precio y orden como listas en píldora; filtros activos como etiquetas con "x". El botón flotante "Filtros" se quitó a pedido de Fabian (2026-12-11). Molienda no aplica (todos los cafés se muelen a pedido) |
| Barra superior de anuncios | Quitada a pedido de Fabian (2026-11-24) |
| Menú con marcas (desplegable y menú de celular) | Hecho. Categorías como accesorios o kits: cuando haya esos productos |
| Búsqueda (encabezado y catálogo, sin importar tildes) | Hecho |
| Fotos reales de producto y galería | Foto principal: se sube desde el panel (Supabase Storage, bucket `fotos`); sin foto se dibuja `BolsaCafe`. Foto fija en la ficha: un efecto 3D (inclinarse con el mouse/dedo) se probó y a Fabian no le gustó (2026-12-08). Galería: pendiente |
| Etiquetas "oferta" y "agotado" | Hecho: se marcan desde el panel (`descuento` en % y `agotado`). Stock por cantidad: pendiente |
| Pedidos | Hecho: área aparte `/pedidos` (`src/app/pedidos/`, `lib/pedidos.js`) para administradores y "encargados de pedidos" (tabla `encargados_pedidos`, función `puede_ver_pedidos()`): ven pedidos, cambian solo el estado (nuevo, confirmado, entregado, cancelado) y descargan un Excel (.xlsx, con los datos del pedido en celdas combinadas; abre también en Sheets). Un encargado no puede entrar a `/admin` ni tocar precios (pedido de Fabian, 2026-12-15). Solo el administrador ve "Eliminar" en cada pedido (`components/pedidos/BotonEliminarPedido.js`, con confirmación), pensado para pedidos de prueba o falsos; los reales que no se concretan se marcan "Cancelado" para guardar el historial (2026-12-15). La lista se actualiza sola cada 20 segundos y al volver a la pestaña (`components/pedidos/ActualizarPedidos.js`, `router.refresh()`, sin SQL extra): si llega un pedido suena un aviso corto, aparece un cartel "Llegó un pedido nuevo" y el título de la pestaña muestra cuántos nuevos hay, p. ej. "(3) Pedidos" (pedido de Fabian, 2026-12-15) |
| Panel de administrador | Hecho: `/admin` (Supabase Auth). Rapidez (pedido de Fabian, 2026-12-17, los botones tardaban en reaccionar): los botones de envío usan `components/admin/BotonEnvio.js` (círculo girando al instante y se desactivan mientras el servidor trabaja; con varios botones de un mismo `name` solo gira el tocado), `loading.js` en `/admin` y `/pedidos` muestra "Cargando…" al cambiar de página, y `exigirAdmin`/`exigirEncargado` (`lib/admin.js`) usan `getClaims()` (revisa la sesión sin ir a Supabase si el proyecto usa claves de firma nuevas) y `cache()` (marco y página preguntan una sola vez). Cafés (crear, editar, borrar, foto, fotos de la bolsa para la tienda 3D, visible, destacado, agotado, oferta) y ajustes de la tienda. Las fotos se achican en el navegador antes de subir (máx. 1600 px, WEBP; `useFormulario`) |
| Carrito | Hecho: guardado en el navegador (`src/lib/carrito.js`), página `/carrito`, pedido completo por WhatsApp. Al enviar, el pedido se guarda (`crearPedido` → función SQL `crear_pedido`, que calcula precios y total con el catálogo: el cliente no puede cambiarlos) y el mensaje lleva su código al azar de 6 caracteres (columna `codigo`, p. ej. "K7Q3MZ"). El número correlativo (`numero`) queda solo por dentro y nunca llega al navegador del cliente, para no dejar ver cuántos pedidos hay (pedido de Fabian, 2026-12-15); el personal también ve el código en `/pedidos` y el Excel. WhatsApp no permite enviar el mensaje solo: el cliente siempre toca Enviar; por eso vale lo guardado, no el texto (decisión de Fabian, 2026-12-15). Si no se puede guardar, se manda el mensaje sin número. Datos de entrega opcionales: nombre, mapa para marcar la ubicación (`components/MapaUbicacion.js`, Leaflet + OpenStreetMap, sin clave; el mensaje lleva un enlace de Google Maps), zona y referencias; se recuerdan en el navegador (`entrega-v1`). Pasará a Supabase en la etapa 3 |
| Vista rápida | Pendiente |
| Botón flotante de WhatsApp | Hecho (`components/BotonWhatsApp.js`, en todas las páginas): solo el logo; el mensaje se despliega al pasar el cursor |
| Nota de envío en la ficha y preguntas frecuentes | Hecho: `components/NotaEnvio.js` y `/preguntas-frecuentes`. Textos provisionales en `tienda.envio` y `data/preguntas.js`. Términos y política de cambios completa: pendiente (etapa 4) |
| Ficha con pestañas desplegables (descripción, características con íconos, puntaje, reseñas) | Hecho (`components/ficha/`, `<details>`). Puntaje con escala SCA 80-100, sin gráfico de radar (no hay datos por atributo) |
| Reseñas de clientes | Hecho: tabla `resenas`; cualquiera escribe sin cuenta, entran ocultas y el admin las aprueba en `/admin/resenas`. "Compra verificada": pendiente (cuando haya pedidos guardados) |
| Botones de redes sociales (Instagram, TikTok, Facebook) | Hecho: sección "Síguenos" en la portada con botones grandes y el @usuario (`components/portada/SiguenosRedes.js`, después de los destacados: en el pie quedaban escondidos, pedido de Fabian 2026-12-15), en el pie y en el menú de celular (`components/RedesSociales.js`, `lib/redes.js`). El admin pone, cambia o quita cada enlace en `/admin/ajustes` (enlace completo o solo el usuario; vacío = sin botón). Columnas `instagram`, `tiktok`, `facebook` en `ajustes` |
| Experiencia 3D (extra) | `/tienda-3d` (`components/tienda3d/`). La tienda normal es la PRINCIPAL; la 3D es solo una experiencia opcional (pedido de Fabian, 2026-12-14). Se entra con la tarjeta "Recorre la tienda en 3D" al final de la portada, después de los destacados (no en la primera pantalla, para que primero recorran la portada: pedido de Fabian, 2026-12-15; nunca más destacada que "Ver todos los cafés"), y con "Tienda 3D" en el menú (PC desde `lg`, y celular) y el pie |
| Cupones, puntos, suscripciones, blog, quiz, newsletter | Pendiente (etapa 5) |

Diferencia buscada: aquí el filtro por **marca** es central, porque la tienda es multimarca.

## Stack
- Next.js 15 (App Router, JavaScript, carpeta `src/`) + Tailwind CSS v4.
- Publicación: Vercel (https://tienda-cafe-alpha.vercel.app). Las funciones corren en São Paulo (`vercel.json`, `"regions": ["gru1"]`), junto a la base de Supabase (`sa-east-1`): antes estaban en Washington y cada consulta cruzaba el continente (2026-12-17). Si no despliega solo al unir, Deployments → ⋯ → Create Deployment → `main`.
- Base de datos: Supabase (PostgreSQL, Auth y Storage). Esquema en `supabase/migrations/`, instalación en `supabase/INSTALAR.md`. Variables: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Sin ellas, la tienda usa los datos de respaldo de `src/data/` y el panel avisa que no está conectado.
- Seguridad: reglas RLS en la base de datos. Todos leen cafés publicados y ajustes; solo los correos de la tabla `administradores` (función `es_admin()`) escriben. Nunca usar la clave secreta en el código.
- Pruebas locales: `npx supabase start` (Docker; en la nube usar `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io`) y `.env.local`.
- Precios en bolivianos (Bs), textos en español de Bolivia, `lang="es"`.

## Estructura
| Ruta | Qué es |
| --- | --- |
| `src/lib/datos.js` | `obtenerCafes`, `obtenerCafe`, `obtenerAjustes` (leen Supabase, con respaldo) |
| `src/lib/cafes.js` | `moliendas`, `tuestes`, `precioFinal` (con descuento), `precioDesde`, `marcasDe`, `departamento` |
| `src/lib/supabase/` | Clientes de Supabase: `publico.js` (lectura sin sesión) y `servidor.js` (con la sesión del admin) |
| `src/lib/admin.js` y `src/middleware.js` | `exigirAdmin()` y renovación de la sesión en `/admin` |
| `src/app/admin/` | Panel: `entrar/`, `(panel)/` (lista de cafés, `cafes/nuevo`, `cafes/[id]`, `resenas`, `ajustes`) y `acciones.js` (acciones del servidor) |
| `src/components/admin/` | Formularios del panel (`FormularioCafe`, `FormularioAjustes`, `useFormulario`, `Campos`) |
| `src/data/tienda.js` y `src/data/cafes.js` | Datos de RESPALDO (solo si Supabase no está configurado) |
| `src/data/preguntas.js` | `armarPreguntas(tienda)`: preguntas frecuentes por tema |
| `src/app/(tienda)/acciones.js` | `enviarResena` (acción pública, con campo trampa contra spam) |
| `src/components/ficha/` | `Desplegable`, `Puntaje`, `Resenas`, `FormularioResena`, `Estrellas`, `EnlaceResenas` |
| `src/lib/formato.js` | `formatoBs` y `enlaceWhatsApp` |
| `src/lib/texto.js` | `normalizar` (quita tildes para buscar) |
| `src/lib/carrito.js` | `ProveedorCarrito` y `useCarrito` (carrito en localStorage) |
| `src/app/(tienda)/` | Páginas públicas con su layout (encabezado, pie, carrito, WhatsApp). Se regeneran al guardar en el panel (`revalidatePath`) y cada 5 minutos |
| `src/app/(tienda)/preguntas-frecuentes/page.js` | Preguntas frecuentes (acordeón con `<details>`, sin JavaScript) |
| `src/app/(tienda)/carrito/page.js` | Página del carrito (usa `components/VistaCarrito.js`) |
| `src/app/globals.css` | Paleta de Kantu: crema, café, caramelo, canela y miel (tokens `fondo`, `superficie`, `borde`, `texto`, `texto-suave`, `acento`, `acento-suave`, `acento-fuerte`, `musgo`, `salvia`, `oliva`), y fuente |
| `src/app/(tienda)/page.js` | Portada |
| `src/app/(tienda)/cafes/page.js` | Catálogo (usa `components/Catalogo.js`, con filtros en cliente) |
| `src/app/(tienda)/cafes/[slug]/page.js` | Ficha de producto (usa `components/SelectorCompra.js`) |
| `src/app/tienda-3d/page.js` y `src/components/tienda3d/` | **Versión experimental en paralelo** (pedida por Fabian 2026-12-11): tienda en primera persona tipo videojuego, con Three.js (`@react-three/fiber`, `drei`, `postprocessing`). Mismos cafés, carrito y panel; no reemplaza ni enlaza a ninguna página de la tienda normal. `plano.js` (medidas, una repisa por marca, estaciones de la cámara), `Local.js` (local, fachada, puerta, luces, mesa, caja), `Repisas.js`, `Bolsa.js` (bolsa 3D con etiqueta; si el café tiene fotos de la bolsa subidas en el panel, columnas `foto_frente_url` y `foto_atras_url`, se pegan en el frente y atrás, recortadas al centro, y los costados toman el color de los bordes de la foto: pedido de Fabian 2026-12-15), `Camara.js` (la cámara viaja sola entre estaciones al presionar botones; sin caminar: a Fabian le pareció confuso y se trababa con la mesa, 2026-12-11); desde cada estación se puede mirar alrededor arrastrando con el mouse o el dedo (giro completo a los lados, limitado arriba/abajo), sin moverse de lugar; vuelve al frente al cambiar de lugar o con el botón "Mirar al frente": pedido de Fabian 2026-12-15; los botones de abajo son solo repisas y destacados (sin Entrada ni Caja) y a la caja se va con el botón lima "Pagar en caja" de arriba (pedido de Fabian 2026-12-15), `texturas.js` (texturas dibujadas en canvas; madera y yeso con relieve y brillo propios, `materialMadera`/`materialYeso`, para un aspecto más realista: pedido de Fabian 2026-12-15), letreros, precios y el nombre de la fachada con letras vectoriales (`Texto.js`, drei `Text` con Archivo en `public/tienda3d/fuentes/`, siempre nítidas: pedido de Fabian 2026-12-15; en celular se dibuja a 2,5 pixeles por punto y baja solo si va lento), calidad automática que solo sube o baja la resolución: los efectos (sombras de rincones N8AO en PC, brillo, viñeta) quedan siempre iguales, porque al prenderse y apagarse la tienda se veía más opaca o más brillante de golpe (2026-12-15; N8AO solo se apaga para siempre si el equipo no puede), luz de ambiente de una foto 360° real (`public/tienda3d/interior.hdr`, Poly Haven CC0, 380 KB) y tono AgX, `Carrito3D.js` (carrito de compras en primera persona, siempre abajo de la vista, con las bolsas agregadas adentro; al agregar, la bolsa vuela de la mano al carrito y rebota, para que nunca pase desapercibido: pedido de Fabian 2026-12-11; `SelectorCompra` acepta `alAgregar` opcional), `Tienda3D.js` (HUD: bienvenida, ficha COMPLETA con la bolsa en la mano, caja, aviso "está en tu carrito"). La ficha 3D muestra todo lo de la página del café (compra, descripción, características, puntaje de taza, reseñas con formulario y entrega), con las pestañas abiertas y el panel más ancho en PC (pedido de Fabian 2026-12-12); reutiliza `components/ficha/` y `ficha/caracteristicas.js`; las reseñas llegan todas juntas con `obtenerResenasPorCafe` y `resumenResenas` vive en `lib/resenas.js` para poder usarse en el navegador. Quien presiona "Entrar a la tienda" queda marcado en la pestaña (`lib/tienda3d.js`, sessionStorage) y en la tienda normal ve el botón flotante `components/VolverTienda3D.js` (abajo a la izquierda; en la primera pantalla de la portada se esconde para no tapar "Ver todos los cafés", 2026-12-15); quien elige "Prefiero ver la lista" no lo ve (pedido de Fabian, 2026-12-11) |
| `src/components/` | Encabezado (menú, búsqueda y carrito), PiePagina, TarjetaCafe, FotoCafe, BolsaCafe, Catalogo, SelectorCompra, VistaCarrito, NotaEnvio, BotonWhatsApp, Iconos, `Andino.js` (`Cordillera` y `Cumbre`), `portada/RecorridoCafe.js` (animación al hacer scroll: video por cuadros) |

## Convenciones
- Nombres de archivos, componentes y variables en español (`TarjetaCafe`, `precioDesde`).
- Marca **Kantu** (2026-12-21): logo final de Fabian y su papá (filtro de café con gota y taza + "KANTU" + "CAFÉS DE ESPECIALIDAD BOLIVIANOS"), archivos en `public/marca/` (`kantu-horizontal-corto.svg` en el encabezado, `kantu-horizontal-claro.svg` en el pie, íconos PNG para la pantalla de inicio) y `src/app/icon.svg` (pestaña) / `apple-icon.png`; `manifest.js` para guardar la tienda como app. `Cumbre` (en `Andino.js`) ahora dibuja el filtro del logo.
- Colores solo con los tokens de la paleta, nunca hex sueltos en componentes (excepto el color de cada bolsa en `cafes.js` y la ilustración `BolsaCafe`). Desde 2026-12-21 la paleta sigue al logo (decisión de Fabian y su papá; reemplaza a blanco/verde/lima): fondo crema claro `fondo` #FEF5EA, texto café `texto` #502103, tarjetas `superficie`; detalles, íconos, estrellas y avisos `text-musgo` (café caramelo, nombre heredado); línea de arriba del encabezado `bg-oliva` (canela); pie y secciones oscuras `bg-texto text-fondo`; botones de compra y etiqueta de oferta `bg-acento text-texto hover:bg-acento-suave` (miel dorado, usar poco); enlaces `text-acento-fuerte` (café caramelo).
- Estilo (elegido por Fabian el 2026-12-06): **minimalista con identidad boliviana**. Base limpia (crema, mucho espacio, líneas finas en vez de cajas con sombra) y un solo motivo andino, las montañas: `Cordillera` (tres capas con nieve) que baja hasta el pie, `Cumbre` (marca junto al nombre). Encabezado limpio con una línea oliva arriba. Los rombos del aguayo se probaron y a Fabian no le gustaron (2026-12-06).
- Portada: recorrido corto "del grano a tu taza" que avanza con el scroll (`RecorridoCafe`, sección `h-[160svh]`; era 210svh y Fabian la pidió más corta el 2026-12-16). Fabian lo pidió más corto (2026-12-08): ya no hay cereza ni granos verdes, empieza en el café tostado y termina en la taza. Al llegar se ve solo la bienvenida (título, frase y botón) con la imagen a un lado (arriba en celular); apenas se baja, el texto se va y la imagen pasa al centro: durante el recorrido NO hay textos ni indicadores de paso, para que parezca un solo video (pedido de Fabian, 2026-12-08). La escena lleva `overflow-hidden` y `bg-superficie` porque se mueve con `translate`/`scale` y aísla la mezcla. El video (hecho con IA, ChatGPT/Sora) está guardado como 65 cuadros (`public/portada/video/000-064.webp`, 900 px, fondo blanco puro, ~1 MB en total) y se dibuja en un `<canvas>`: avanza y retrocede con el scroll (granos tostados que se vuelven taza). La tabla `marcas` reparte los cuadros según cuánto cambia la imagen (el tramo casi quieto del principio pasa rápido) y hay un acercamiento lento continuo, para que al bajar siempre se mueva algo; el avance se mide con el recorrido real del panel pegado. Todo se mezcla con el fondo con `mix-blend-multiply`. Con movimiento reducido se ve un cuadro fijo por etapa. Hubo un adorno de tazas y granos detrás de la bienvenida (2026-12-15) y se quitó porque al papá de Fabian no le gustó (2026-12-22). Para cambiar el video: sacar cuadros con ffmpeg (12 por segundo), recortar al centro, llevar el fondo a blanco puro y ajustar `marcas` y `TOTAL_CUADROS`. Fabian intentó un video de 3 pasos (tostado, molido, taza) y los borradores de IA no le gustaron: si consigue uno bueno, se reemplazan los cuadros. Un solo color de fondo (`superficie`) que cubre toda la pantalla y no cambia entre pasos (pedido de Fabian, 2026-12-07); sin círculo detrás del dibujo. No mostrar datos de cafés concretos (regiones, alturas) en la portada: Fabian aún no sabe qué marcas venderá.
- Una sola fuente, Archivo: títulos con `font-titulo` (versión ancha, 115%), texto normal por defecto. Sin etiquetas en MAYÚSCULAS.
- Tarjetas de café sin caja: foto sobre un fondo suave del color de la bolsa (`FotoCafe`), datos debajo.
- Diseño pensado primero para celular.
- Componentes de servidor por defecto; `"use client"` solo donde hay interacción.
- Antes de subir cambios: `npm run build` sin errores y revisar las páginas en el navegador.

## Flujo de trabajo
- Cada cambio va en una rama nueva con un pull request; Fabian lo revisa y lo une a `main`.
- Commits y PR en español, explicando qué cambia y por qué.
- Plan completo: https://claude.ai/artifact/DHueN6mvKy1rmrVWbmEoXH

## Hoja de ruta
1. **Catálogo básico** (hecho): catálogo, ficha con variantes, pedido por WhatsApp.
2. **Catálogo profesional**: filtros, orden, búsqueda y menú (hecho); fotos reales, logo y paleta definitivos, dominio, publicar en Vercel (pendiente).
3. **Carrito y pedidos**: carrito en el navegador, Supabase y panel para editar cafés y ajustes (hecho); formulario de entrega, pedidos guardados, stock por cantidad, preguntas frecuentes editables.
4. **Pagos y envíos**: QR bancario (primero fijo con confirmación manual), contra entrega, zonas y tarifas en Cochabamba, avisos por correo.
5. **Crecer**: cuentas, reseñas, cupones, suscripciones, blog, envíos a otras ciudades.

## Provisional (cambiar cuando Fabian lo defina)
- Lema (el nombre ya es Kantu, 2026-12-21; en la base se cambia en /admin/ajustes).
- WhatsApp `59161612279` (se cambia en /admin/ajustes): celular personal de Fabian para pruebas (2026-12-06); cambiar por el oficial.
- Los 8 cafés, sus marcas, precios y descripciones son ficticios.
- Paleta y fuentes.
- Plazo, horario, formas de pago y respuestas de preguntas frecuentes.
- Pagos y envíos en Bolivia: suposiciones a confirmar con el banco (QR, NIT, facturación SIN).
