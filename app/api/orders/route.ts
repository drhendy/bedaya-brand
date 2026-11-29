import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import { DEFAULT_COMMISSION_RATE, type Order } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ mode: getStoreMode(), orders: await store.listOrders() });
}

// إنشاء طلب بنموذج الوساطة: بيانات المشتري الحقيقية تُحفظ في جدول
// منفصل لا يقرأه العارض، وصف الطلب نفسه يحمل "مشتري عبر المنصة" فقط.
// تُحذف الأرقام من الملاحظة حتى لا تُستخدم للتواصل خارج المنصة.
function sanitizeNote(note: string): string {
  return note.replace(/\+?\d[\d\s-]{8,}\d/g, "…").trim();
}

function orderCode(): string {
  return `BB-${String(Date.now()).slice(-6)}`;
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.productId || !body.buyerName || !body.buyerPhone) {
    return NextResponse.json({ error: "productId, buyerName and buyerPhone are required" }, { status: 400 });
  }
  const order: Order = {
    id: `o${Date.now()}`,
    code: orderCode(),
    productId: String(body.productId),
    buyerName: String(body.buyerName),
    buyerPhone: String(body.buyerPhone),
    note: body.note ? sanitizeNote(String(body.note)) : undefined,
    qty: Number(body.qty || 1),
    kind: body.kind === "wholesale" ? "wholesale" : "retail",
    status: "new",
    commissionRate: DEFAULT_COMMISSION_RATE,
    commissionStatus: "pending",
    createdAt: new Date().toISOString(),
  };
  const contact = {
    orderId: order.id,
    buyerName: String(body.buyerName),
    buyerPhone: String(body.buyerPhone),
    address: body.address ? String(body.address) : undefined,
  };
  const saved = await store.addOrder(order, contact);
  return NextResponse.json({ mode: getStoreMode(), order: saved }, { status: 201 });
}
