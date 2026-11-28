// المصادقة — بداية براند (سيرفر فقط)
// تسجيل الدخول بحساب (بريد + كلمة مرور) عبر Supabase Auth.
// - كل مستخدم له صفحة خاصة (لوحة التحكم) يدير منها مشروعاته ومنتجاته.
// - الإدارة للمشرف فقط، وتُعرف من جدول admins في قاعدة البيانات
//   (بريد المشرف الافتراضي drhendy1@gmail.com — يُدار من Supabase).
// - من دون إعداد Supabase تُعاد null بأمان، فيعمل الموقع في وضع العرض.

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
function supabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

// السيرفر يرى SUPABASE_ANON_KEY (غير معلن للمتصفح) ويقبل البديل العام.
function serverAnonKey(): string {
  return process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function authConfigured(): boolean {
  return Boolean(supabaseUrl() && serverAnonKey());
}

export function getAuthServerClient(): SupabaseClient | null {
  if (!supabaseUrl() || !serverAnonKey()) return null;
  const cookieStore = cookies();
  return createServerClient(supabaseUrl(), serverAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // يُستدعى من Server Component — الكتابة تتم في الـmiddleware.
        }
      },
    },
  });
}

export async function getCurrentUser(): Promise<User | null> {
  const sb = getAuthServerClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

/** هل هذا البريد مشرف؟ يُفحص من جدول admins (يُدار من Supabase). */
export async function isAdminEmail(email: string | undefined | null): Promise<boolean> {
  if (!email) return false;
  const sb = getAuthServerClient();
  if (!sb) return false;
  const { data } = await sb.from("admins").select("email").eq("email", email).maybeSingle();
  return Boolean(data);
}

export async function getCurrentAdmin(): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  return (await isAdminEmail(user.email)) ? user : null;
}
