import { NextResponse } from "next/server";
import { store } from "@/lib/store";

// تقييم المشتري بعد استلام الطلب — تقييم واحد لكل طلب.
export async function POST(req: Request) {
  const body = await req.json();
  const stars = Number(body.stars);
  if (!body.orderId || !body.productId || !body.projectId || !(stars >= 1 && stars <= 5)) {
    return NextResponse.json({ error: "orderId, productId, projectId and stars 1-5 are required" }, { status: 400 });
  }
  const order = await store.getOrder(String(body.orderId));
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (order.productId !== String(body.productId)) {
    return NextResponse.json({ error: "order/product mismatch" }, { status: 400 });
  }
  if (order.status !== "delivered") {
    return NextResponse.json({ error: "rating is allowed after delivery only" }, { status: 400 });
  }
  const existing = await store.listRatingsByOrder(order.id);
  if (existing.length > 0) {
    return NextResponse.json({ error: "order already rated" }, { status: 409 });
  }
  let rating;
  try {
    rating = await store.addRating({
    id: `r${Date.now()}`,
    orderId: order.id,
    productId: String(body.productId),
    projectId: String(body.projectId),
    stars,
    comment: body.comment ? String(body.comment) : undefined,
    buyerName: body.buyerName ? String(body.buyerName) : undefined,
    createdAt: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "ratings unavailable" }, { status: 503 });
  }
  return NextResponse.json({ rating }, { status: 201 });
}

export async function GET(req: Request) {
  const projectId = new URL(req.url).searchParams.get("projectId");
  if (!projectId) return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  const summary = await store.getRatingSummary(projectId);
  const ratings = await store.listRatingsByProject(projectId);
  return NextResponse.json({ ...summary, ratings });
}
