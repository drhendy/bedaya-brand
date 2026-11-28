// نموذج طلب منتج/خدمة — يصل الطلب لصاحب المنتج في صفحته الخاصة
// مع اسم المشتري وتليفونه، فيرد عليه مباشرة.
"use client";
import { useState } from "react";

export default function OrderForm({ productId, productName, retailPrice }: { productId: string; productName: string; retailPrice: number }) {
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [qty, setQty] = useState(1);
  const [kind, setKind] = useState<"retail" | "wholesale">("retail");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [orderId, setOrderId] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setBusy(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, buyerName, buyerPhone, qty, kind, note }),
    });
    setBusy(false);
    if (!res.ok) {
      setMessage("تعذّر إرسال الطلب — تأكد من البيانات وحاول مرة أخرى.");
      return;
    }
    const data = await res.json();
    setOrderId(data.order?.id ?? "");
    setMessage("تم إرسال طلبك لصاحب المنتج، وسيتواصل معك على تليفونك قريباً.");
    setBuyerName("");
    setBuyerPhone("");
    setNote("");
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="bg-brand-green text-white px-4 py-2 rounded mt-2">
        اطلب: {productName} — {retailPrice} جنيه
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="border rounded-xl p-4 mt-3 space-y-3 bg-brand-sand">
      <h3 className="font-bold">اطلب: {productName}</h3>
      <div>
        <label className="font-bold text-sm">اسمك</label>
        <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
      </div>
      <div>
        <label className="font-bold text-sm">تليفونك (ليرد عليك صاحب المنتج)</label>
        <input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
      </div>
      <div className="flex gap-3">
        <div>
          <label className="font-bold text-sm">الكمية</label>
          <input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} className="block w-24 border rounded px-3 py-2 mt-1" />
        </div>
        <div>
          <label className="font-bold text-sm">نوع الطلب</label>
          <select value={kind} onChange={(e) => setKind(e.target.value as "retail" | "wholesale")} className="block border rounded px-3 py-2 mt-1">
            <option value="retail">تجزئة</option>
            <option value="wholesale">جملة</option>
          </select>
        </div>
      </div>
      <div>
        <label className="font-bold text-sm">ملاحظة (اختياري)</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" rows={2} />
      </div>
      <button type="submit" disabled={busy} className="bg-brand-green text-white px-5 py-2 rounded">
        {busy ? "جارٍ الإرسال…" : "أرسل الطلب"}
      </button>
      {message && <p className="text-sm mt-2">{message}</p>}
      {orderId && (
        <p className="text-sm mt-2">
          تابع حالة طلبك من هنا: <a href={`/orders/${orderId}`} className="text-brand-green underline">صفحة تتبع الطلب</a>
        </p>
      )}
    </form>
  );
}
