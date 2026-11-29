// السلة — صفحة المشتري: عناصرها وكمياتها وإجماليها قبل إتمام الشراء.
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadCart, setCartQty, removeFromCart, clearCart, type CartItem } from "@/lib/cart";

interface ProductLite {
  id: string;
  name: string;
  projectId: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  description: string;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<ProductLite[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const lines = items
    .map((it) => ({ ...it, product: products.find((p) => p.id === it.productId) }))
    .filter((l) => l.product);
  // سعر القطعة: جملة لو الكمية بلغت الحد الأدنى، وتجزئة لو أقل
  const unitPrice = (l: { qty: number; product?: ProductLite }) =>
    l.product ? (l.qty >= (l.product.minWholesaleQty || 10) ? l.product.wholesalePrice : l.product.retailPrice) : 0;
  const total = lines.reduce((n, l) => n + unitPrice(l) * l.qty, 0);

  function changeQty(productId: string, qty: number) {
    setCartQty(productId, qty);
    setItems(loadCart());
  }

  if (!loaded) return <p>جارٍ تحميل السلة…</p>;
  if (lines.length === 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold">السلة</h1>
        <p className="mt-2 text-gray-600">سلتك فارغة — تصفح السوق وأضف ما يعجبك.</p>
        <p className="mt-4">
          <Link href="/market" className="text-brand-green underline">تصفح السوق</Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">السلة</h1>
      <div className="space-y-3 mt-4">
        {lines.map((l) => (
          <article key={l.productId} className="border rounded-xl p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-52">
              <h2 className="font-bold">{l.product?.name}</h2>
              <p className="text-sm text-gray-600">
                {l.qty >= (l.product?.minWholesaleQty || 10)
                  ? `سعر الجملة للقطعة: ${l.product?.wholesalePrice} جنيه (${l.product?.minWholesaleQty || 10} قطع فأكثر)`
                  : `سعر التجزئة للقطعة: ${l.product?.retailPrice} جنيه (أقل من ${l.product?.minWholesaleQty || 10} قطع)`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => changeQty(l.productId, l.qty - 1)} className="border rounded px-2 py-1">−</button>
              <span>{l.qty}</span>
              <button onClick={() => changeQty(l.productId, l.qty + 1)} className="border rounded px-2 py-1">+</button>
            </div>
            <b>{unitPrice(l) * l.qty} جنيه</b>
            <button onClick={() => { removeFromCart(l.productId); setItems(loadCart()); }} className="text-sm text-red-600 underline">حذف</button>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xl">الإجمالي: <b>{total} جنيه</b> — الدفع عند الاستلام</p>
      <div className="flex gap-3 mt-4">
        <button onClick={() => router.push("/checkout")} className="bg-brand-green text-white px-5 py-2 rounded">إتمام الشراء</button>
        <button onClick={() => { clearCart(); setItems([]); }} className="border px-5 py-2 rounded">إفراغ السلة</button>
      </div>
    </div>
  );
}
