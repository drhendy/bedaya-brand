// أزرار الشراء على طريقة المتاجر: أضف إلى السلة / اشترِ الآن.
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";

export default function CartButtons({ productId, productName }: { productId: string; productName: string }) {
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function add() {
    addToCart(productId, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function buyNow() {
    addToCart(productId, 1);
    router.push("/checkout");
  }

  return (
    <div className="flex gap-2 mt-3 flex-wrap">
      <button onClick={add} className="border border-brand-green text-brand-green px-4 py-2 rounded">
        {added ? "✓ أُضيف إلى السلة" : "أضف إلى السلة"}
      </button>
      <button onClick={buyNow} className="bg-brand-green text-white px-4 py-2 rounded" aria-label={`اشترِ الآن: ${productName}`}>
        اشترِ الآن
      </button>
    </div>
  );
}
