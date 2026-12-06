// Cliente de Supabase para LEER datos públicos (cafés publicados y ajustes) sin sesión.
import { createClient } from "@supabase/supabase-js";
import { urlSupabase, clavePublica, supabaseConfigurado } from "./config";

let cliente = null;

export function clientePublico() {
  if (!supabaseConfigurado) return null;
  cliente ??= createClient(urlSupabase, clavePublica, { auth: { persistSession: false } });
  return cliente;
}
