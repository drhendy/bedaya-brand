"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserClient } from "@/lib/auth-browser";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const sb = getBrowserClient();
    if (!sb) {
      setMessage("تسجيل الدخول غير مفعّل بعد — فعّل المصادقة في Supabase أولاً.");
      return;
    }
    setBusy(true);
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setMessage("تعذّر الدخول — تأكد من البريد وكلمة المرور.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold">تسجيل الدخول</h1>
      <p className="mt-2 text-gray-600">ادخل بحسابك لتدير مشروعاتك ومنتجاتك على المنصة.</p>
      <form onSubmit={submit} className="border rounded-xl p-4 mt-6 space-y-4">
        <div>
          <label className="font-bold">البريد الإلكتروني</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <div>
          <label className="font-bold">كلمة المرور</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <button type="submit" disabled={busy} className="bg-brand-green text-white px-5 py-2 rounded w-full">
          {busy ? "جارٍ الدخول…" : "دخول"}
        </button>
        {message && <p className="text-sm mt-2">{message}</p>}
      </form>
      <p className="text-sm mt-4">
        معندكش حساب؟ <Link href="/signup" className="text-brand-green underline">أنشئ حساباً جديداً</Link>
      </p>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
