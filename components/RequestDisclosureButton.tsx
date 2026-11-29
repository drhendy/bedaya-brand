// زر طلب الإفصاح عن بيانات المشتري من الإدارة — في صفحة العارض.
"use client";
import { useState } from "react";
import { requestDisclosureAction } from "@/lib/actions";

export default function RequestDisclosureButton({ orderId }: { orderId: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    const res = await requestDisclosureAction(orderId);
    setBusy(false);
    if (!res.ok) {
      setMessage(res.error === "not_configured" ? "هذه الميزة تحتاج تشغيل ترحيل الطلبات الوسيطة في Supabase أولاً." : "تعذّر إرسال الطلب — حاول مرة أخرى.");
      return;
    }
    setMessage(res.already ? "طلبك مسجّل بالفعل لدى الإدارة." : "تم إرسال طلبك إلى الإدارة — ستظهر لك بيانات المشتري هنا بعد الموافقة.");
  }

  return (
    <div>
      <button onClick={send} disabled={busy} className="bg-brand-green text-white text-sm px-3 py-1 rounded">
        {busy ? "جارٍ الإرسال…" : "طلب بيانات المشتري من الإدارة"}
      </button>
      {message && <p className="text-sm mt-1">{message}</p>}
    </div>
  );
}
