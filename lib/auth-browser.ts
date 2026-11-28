// عميل المتصفح للمصادقة — للاستخدام في Client Components فقط
// (من دون next/headers حتى لا يكسر بناء الصفحات العميلة).
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export function supabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

// ملاحظة: المتصفح لا يرى إلا المتغيرات التي تبدأ بـ NEXT_PUBLIC_
// لذلك مفتاح anon للمتصفح لازم يكون NEXT_PUBLIC_SUPABASE_ANON_KEY
// (نفس قيمة SUPABASE_ANON_KEY، لكن بالبادئة العامة).
export function supabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function authConfigured(): boolean {
  return Boolean(supabaseUrl() && supabaseAnonKey());
}

export function getBrowserClient(): SupabaseClient | null {
  if (!authConfigured()) return null;
  return createBrowserClient(supabaseUrl(), supabaseAnonKey());
}
