// سلة التسوق — محفوظة في متصفح المشتري (localStorage)، من دون حساب.
// كل عنصر: منتج + كمية. تُرسل كطلبات منفصلة عند إتمام الشراء.
export interface CartItem {
  productId: string;
  qty: number;
}

const KEY = "bedaya-cart-v1";

export function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => x.productId && x.qty > 0) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("bedaya-cart-updated"));
}

export function addToCart(productId: string, qty = 1) {
  const items = loadCart();
  const found = items.find((x) => x.productId === productId);
  if (found) found.qty += qty;
  else items.push({ productId, qty });
  saveCart(items);
}

export function setCartQty(productId: string, qty: number) {
  let items = loadCart();
  if (qty <= 0) items = items.filter((x) => x.productId !== productId);
  else {
    const found = items.find((x) => x.productId === productId);
    if (found) found.qty = qty;
  }
  saveCart(items);
}

export function removeFromCart(productId: string) {
  saveCart(loadCart().filter((x) => x.productId !== productId));
}

export function clearCart() {
  saveCart([]);
}

export function cartCount(): number {
  return loadCart().reduce((n, x) => n + x.qty, 0);
}
