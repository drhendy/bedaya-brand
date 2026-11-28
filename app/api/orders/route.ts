import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import type { Order } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ mode: getStoreMode(), orders: await store.listOrders() });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.productId || !body.buyerName || !body.buyerPhone) {
    return NextResponse.json({ error: "productId, buyerName and buyerPhone are required" }, { status: 400 });
  }
  const order: Order = {
    id: `o${Date.now()}`,
    productId: String(body.productId),
    buyerName: String(body.buyerName),
    buyerPhone: String(body.buyerPhone),
    note: body.note ? String(body.note) : undefined,
    qty: Number(body.qty || 1),
    kind: body.kind === "wholesale" ? "wholesale" : "retail",
    status: "new",
    createdAt: new Date().toISOString(),
  };
  await store.addOrder(order);
  return NextResponse.json({ mode: getStoreMode(), order }, { status: 201 });
}
