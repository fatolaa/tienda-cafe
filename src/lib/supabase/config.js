// Datos de conexión a Supabase. Se configuran en Vercel (y en .env.local para probar en tu computadora).
// Si faltan, la tienda sigue funcionando con los datos de respaldo de src/data/.
export const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabaseConfigurado = Boolean(urlSupabase && clavePublica);
