// إتمام الشراء — بيانات المشتري (تبقى لدى الإدارة) ثم إنشاء الطلبات.
// الدفع عند الاستلام؛ العارض لا يرى بيانات المشتري إلا بعد موافقة الإدارة.
"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loadCart, clearCart, type CartItem } from "@/lib/cart";

interface ProductLite {
  id: string;
  name: string;
  projectId: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
}

interface CreatedOrder {
  id: string;
  code?: string;
  productId: string;
}

function CheckoutForm() {
  const params = useSearchParams();
  const buyNow = params.get("buyNow") ?? "";
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<ProductLite[]>([]);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<CreatedOrder[]>([]);

  useEffect(() => {
    const cart = buyNow ? [{ productId: buyNow, qty: 1 }] : loadCart();
    setItems(cart);
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => {});
  }, [buyNow]);

  const lines = items
    .map((it) => ({ ...it, product: products.find((p) => p.id === it.productId) }))
    .filter((l) => l.product);
  const unitPrice = (l: { qty: number; product?: ProductLite }) =>
    l.product ? (l.qty >= (l.product.minWholesaleQty || 10) ? l.product.wholesalePrice : l.product.retailPrice) : 0;
  const total = lines.reduce((n, l) => n + unitPrice(l) * l.qty, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    if (lines.length === 0) { setMessage("لا توجد منتجات في طلبك."); return; }
    setBusy(true);
    const made: CreatedOrder[] = [];
    for (const l of lines) {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: l.productId, buyerName, buyerPhone, address, qty: l.qty, kind: l.qty >= (l.product?.minWholesaleQty || 10) ? "wholesale" : "retail", note }),
      });
      if (!res.ok) { setBusy(false); setMessage("تعذّر إتمام طلبك — تأكد من البيانات وحاول مرة أخرى."); return; }
      const data = await res.json();
      if (data.order) made.push({ id: data.order.id, code: data.order.code, productId: l.productId });
    }
    setBusy(false);
    setCreated(made);
    if (!buyNow) clearCart();
  }

  if (created.length > 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold">تم استلام طلبك ✓</h1>
        <p className="mt-2 text-gray-600">طلبك وصل للعارضين عبر المنصة، وسيتم تأكيده والتواصل معك على تليفونك. الدفع عند الاستلام.</p>
        <ul className="mt-4 space-y-2">
          {created.map((o) => (
            <li key={o.id} className="border rounded-xl p-3">
              كود الطلب: <b dir="ltr">{o.code ?? o.id}</b> —{" "}
              <Link href={`/orders/${o.id}`} className="text-brand-green underline">تابع حالة طلبك</Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">إتمام الشراء</h1>
      {lines.length === 0 ? (
        <p className="mt-2 text-gray-600">لا توجد منتجات في طلبك — <Link href="/market" className="text-brand-green underline">تصفح السوق</Link></p>
      ) : (
        <>
          <ul className="mt-4 space-y-2">
            {lines.map((l) => (
              <li key={l.productId} className="border rounded-xl p-3">
                {l.product?.name} — الكمية {l.qty} × {unitPrice(l)} جنيه ({l.qty >= (l.product?.minWholesaleQty || 10) ? "جملة" : "تجزئة"}) = {unitPrice(l) * l.qty} جنيه
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xl">الإجمالي: <b>{total} جنيه</b> — الدفع عند الاستلام</p>
          <form onSubmit={submit} className="border rounded-xl p-4 mt-4 space-y-4 max-w-md">
            <div>
              <label className="font-bold">اسمك</label>
              <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
            </div>
            <div>
              <label className="font-bold">تليفونك</label>
              <input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
            </div>
            <div>
              <label className="font-bold">عنوان التسليم</label>
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" rows={2} required />
            </div>
            <div>
              <label className="font-bold">ملاحظة (اختياري)</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" rows={2} />
            </div>
            <button type="submit" disabled={busy} className="bg-brand-green text-white px-5 py-2 rounded w-full">
              {busy ? "جارٍ تأكيد الطلب…" : "تأكيد الطلب"}
            </button>
            {message && <p className="text-sm mt-2">{message}</p>}
          </form>
          <p className="text-sm text-gray-600 mt-3">بياناتك تصل لإدارة المنصة فقط، ولا يراها العارض إلا بعد موافقة الإدارة.</p>
        </>
      )}
    </div>
  );
}

export default function Checkout() {
  return (
    <Suspense>
      <CheckoutForm />
    </Suspense>
  );
}
