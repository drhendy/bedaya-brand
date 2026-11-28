"use client";
import { useState } from "react";
import Link from "next/link";
import { signUpAction } from "@/lib/actions";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    if (password.length < 6) {
      setMessage("كلمة المرور لازم تكون 6 أحرف على الأقل.");
      return;
    }
    setBusy(true);
    const res = await signUpAction(name, email, password, phone);
    setBusy(false);
    if (!res.ok) {
      setMessage(res.error === "auth_not_configured"
        ? "إنشاء الحساب غير مفعّل بعد — فعّل المصادقة في Supabase أولاً."
        : "تعذّر إنشاء الحساب — جرّب بريداً آخر أو تأكد من البيانات.");
      return;
    }
    setMessage(res.needsConfirmation
      ? "تم إنشاء حسابك! وصلك بريد تأكيد — اضغط الرابط فيه، وبعدها سجّل الدخول من صفحة الدخول."
      : "تم إنشاء حسابك! سجّل الدخول من صفحة الدخول.");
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
          <label className="font-bold">رقم التليفون (للعارضين — اختياري)</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="مثلاً 01xxxxxxxxx" className="block w-full border rounded px-3 py-2 mt-1" />
          <p className="text-sm text-gray-600 mt-1">ده رقم التواصل اللي هيظهر في مشروعاتك، وهيتستخدم تلقائياً عند النشر لو ما كتبتش رقماً آخر.</p>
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
