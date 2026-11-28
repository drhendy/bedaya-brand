// نموذج تقييم المشتري بعد استلام الطلب — يظهر في صفحة تتبع الطلب.
"use client";
import { useState } from "react";

export default function RatingForm({ orderId, productId, projectId }: { orderId: string; productId: string; projectId: string }) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setBusy(true);
    const res = await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, productId, projectId, stars, comment }),
    });
    setBusy(false);
    if (!res.ok) {
      setMessage("تعذّر حفظ التقييم — يمكن أنك قيّمت هذا الطلب من قبل.");
      return;
    }
    setMessage("شكراً! تم حفظ تقييمك وسيظهر في صفحة المشروع.");
  }

  return (
    <form onSubmit={submit} className="border rounded-xl p-4 mt-3 space-y-3 bg-brand-sand">
      <h3 className="font-bold">قيّم تجربتك مع هذا الطلب</h3>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStars(n)}
            className={`text-2xl px-1 ${n <= stars ? "text-yellow-500" : "text-gray-300"}`}
            aria-label={`${n} نجوم`}
          >
            ★
          </button>
        ))}
        <span className="text-sm self-center mr-2">{stars} من 5</span>
      </div>
      <div>
        <label className="font-bold text-sm">تعليق (اختياري)</label>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" rows={2} />
      </div>
      <button type="submit" disabled={busy} className="bg-brand-green text-white px-5 py-2 rounded">
        {busy ? "جارٍ الحفظ…" : "أرسل التقييم"}
      </button>
      {message && <p className="text-sm mt-2">{message}</p>}
    </form>
  );
}
