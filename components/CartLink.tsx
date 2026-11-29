// رابط السلة في الترويسة مع عدد العناصر — يُحدَّث من localStorage.
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { cartCount } from "@/lib/cart";

export default function CartLink() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const refresh = () => setCount(cartCount());
    refresh();
    window.addEventListener("bedaya-cart-updated", refresh);
    return () => window.removeEventListener("bedaya-cart-updated", refresh);
  }, []);
  return (
    <nav className="max-w-6xl mx-auto px-4 py-1 text-sm">
      <Link href="/cart" className="text-brand-green underline">
        🛒 السلة {count > 0 ? `(${count})` : ""}
      </Link>
      <span className="text-gray-400 mx-2">|</span>
      <Link href="/market" className="text-gray-600 underline">
        تسوّق
      </Link>
    </nav>
  );
}
