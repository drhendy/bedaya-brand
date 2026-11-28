"use client";
import { useState } from "react";
import Link from "next/link";
import { getBrowserClient } from "@/lib/auth-browser";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const sb = getBrowserClient();
    if (!sb) {
      setMessage("إنشاء الحساب غير مفعّل بعد — فعّل المصادقة في Supabase أولاً.");
      return;
    }
    if (password.length < 6) {
      setMessage("كلمة المرور لازم تكون 6 أحرف على الأقل.");
      return;
    }
    setBusy(true);
    const { error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { display_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) {
      setMessage("تعذّر إنشاء الحساب — جرّب بريداً آخر أو تأكد من البيانات.");
      return;
    }
    setMessage("تم إنشاء حسابك! لو وصلك بريد تأكيد، اضغط الرابط فيه، وبعدها سجّل الدخول من صفحة الدخول.");
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold">إنشاء حساب</h1>
      <p className="mt-2 text-gray-600">حسابك هو صفحتك الخاصة: تنشر منه مشروعاتك وتدير منتجاتك وطلباتك.</p>
      <form onSubmit={submit} className="border rounded-xl p-4 mt-6 space-y-4">
        <div>
          <label className="font-bold">الاسم</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <div>
          <label className="font-bold">البريد الإلكتروني</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <div>
          <label className="font-bold">كلمة المرور (6 أحرف على الأقل)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <button type="submit" disabled={busy} className="bg-brand-green text-white px-5 py-2 rounded w-full">
          {busy ? "جارٍ إنشاء الحساب…" : "إنشاء الحساب"}
        </button>
        {message && <p className="text-sm mt-2">{message}</p>}
      </form>
      <p className="text-sm mt-4">
        عندك حساب؟ <Link href="/login" className="text-brand-green underline">سجّل الدخول</Link>
      </p>
    </div>
  );
}
