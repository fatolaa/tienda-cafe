# Conectar la tienda a la base de datos (una sola vez)

La tienda funciona sin esto (con los cafés de ejemplo), pero el panel `/admin` necesita Supabase.

## 1. Crear la base de datos
1. En [supabase.com](https://supabase.com) abre tu proyecto y entra a **SQL Editor**.
2. Copia todo el archivo `migrations/20261206180000_tienda.sql`, pégalo y toca **Run**.
3. Haz lo mismo con `migrations/20261206180100_datos_iniciales.sql` (carga los 8 cafés y los ajustes).

## 2. Crear tu usuario de administrador
1. **Authentication → Users → Add user → Create new user**: tu correo y una contraseña. Marca *Auto Confirm User*.
2. En **SQL Editor**, corre esta línea con tu correo:
   ```sql
   insert into public.administradores (email) values ('tu-correo@ejemplo.com');
   ```
3. Recomendado: **Authentication → Sign In / Providers** → apaga *Allow new users to sign up*.
   (Aunque alguien cree una cuenta, sin estar en `administradores` no puede cambiar nada.)

## 3. Conectar Vercel
En Vercel: **Settings → Environment Variables**, agrega (para Production y Preview):
- `NEXT_PUBLIC_SUPABASE_URL` = la Project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = la clave pública (anon o publishable)

Luego **Deployments → ⋯ → Redeploy** en el más reciente de `main`.

## Probar en tu computadora (opcional, para programadores)
Con Docker: `npx supabase start`, copia `.env.example` a `.env.local` con los datos que muestra, y `npm run dev`.

## Agregar otro administrador
```sql
insert into public.administradores (email) values ('otra-persona@ejemplo.com');
```
y créale el usuario en Authentication → Users.

## Pedidos y encargados de pedidos
1. En **SQL Editor**, corre todo el archivo `migrations/20261215120000_pedidos.sql` (una sola vez).
   Después corre también `migrations/20261215180000_codigo_pedido.sql`: cada pedido recibe un código al azar (por ejemplo `K7Q3MZ`) que es lo que ve el cliente, en lugar del número correlativo.
2. Los pedidos se ven en `/pedidos` (los administradores también llegan desde el panel, enlace "Pedidos").
3. Para que otra persona atienda pedidos SIN poder cambiar cafés, precios ni ajustes: créale el usuario en
   **Authentication → Users** y corre:
   ```sql
   insert into public.encargados_pedidos (email) values ('encargado@ejemplo.com');
   ```
   Para quitarle el acceso: `delete from public.encargados_pedidos where email = 'encargado@ejemplo.com';`

## Fotos de la bolsa para la tienda 3D
En **SQL Editor**, corre `migrations/20261215200000_fotos_bolsa_3d.sql` (una sola vez). Después, en el panel, cada café tiene "Frente de la bolsa" y "Atrás de la bolsa".

## Bolsa 3D fiel a la real (forma, medidas, costados y escaneo)
En **SQL Editor**, corre `migrations/20261224120000_bolsa_3d_medidas.sql` (una sola vez). Agrega el tipo de bolsa, sus medidas en centímetros, las fotos de los costados y la base, y el depósito `modelos` para los escaneos 3D (.glb). Después, en el panel, la sección "Bolsa en la tienda 3D" de cada café tiene todo eso. Hasta que lo corras, los cafés se siguen guardando como antes (solo la sección nueva avisa que falta).
