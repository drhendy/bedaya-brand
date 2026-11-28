// عميل Supabase — بداية براند (يُستخدم من السيرفر فقط)
// يعيد null بأمان عندما لا تكون متغيرات البيئة موجودة، فيرجع
// التطبيق للمخزن التجريبي في الذاكرة (lib/store.ts).
// لا توجد مفاتيح أو روابط حقيقية هنا — القيم من متغيرات البيئة فقط:
//   NEXT_PUBLIC_SUPABASE_URL
//   SUPABASE_ANON_KEY

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    client = null;
    return client;
  }
  // مهم: طلبات Supabase تمر عبر fetch، وNext.js يخزّن نتائج fetch
  // في Server Components افتراضياً — فكانت صفحات القوائم تعرض
  // لقطة قديمة من البيانات رغم أن الـAPI يقرأ لحظياً.
  // fetch بـ cache: 'no-store' يلغي هذا التخزين تماماً.
  client = createClient(url, key, {
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, cache: "no-store" }),
    },
  });
  return client;
}
