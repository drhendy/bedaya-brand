// عميل المتصفح للمصادقة — للاستخدام في Client Components فقط
// (من دون next/headers حتى لا يكسر بناء الصفحات العميلة).
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export function supabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function supabaseAnonKey(): string {
  return process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function authConfigured(): boolean {
  return Boolean(supabaseUrl() && supabaseAnonKey());
}

export function getBrowserClient(): SupabaseClient | null {
  if (!authConfigured()) return null;
  return createBrowserClient(supabaseUrl(), supabaseAnonKey());
}
