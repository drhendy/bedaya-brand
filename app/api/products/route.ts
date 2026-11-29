import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import { getAuthServerClient, getCurrentUser } from "@/lib/auth";
import type { Product } from "@/lib/data";

export async function GET(req: Request) {
  const projectId = new URL(req.url).searchParams.get("projectId") || undefined;
  return NextResponse.json({ mode: getStoreMode(), products: await store.listProducts(projectId) });
}

export async function POST(req: Request) {
  // النشر يتطلب حساباً مسجّلاً — المنتج يُربط بحساب صاحبه.
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "login required" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.name || !body.projectId) {
    return NextResponse.json({ error: "name and projectId are required" }, { status: 400 });
  }
  if (!body.retailPrice || Number(body.retailPrice) <= 0) {
    return NextResponse.json({ error: "retailPrice is required" }, { status: 400 });
  }
  // لا يضيف أحد منتجاً لمشروع غير مشروعه.
  const project = await store.getProject(String(body.projectId));
  if (project?.ownerId && project.ownerId !== user.id) {
    return NextResponse.json({ error: "not your project" }, { status: 403 });
  }
  const product: Product = {
    id: `pr${Date.now()}`,
    projectId: String(body.projectId),
    name: String(body.name),
    ownerId: user.id,
    type: body.type === "service" ? "service" : "product",
    retailPrice: Number(body.retailPrice),
    wholesalePrice: Number(body.wholesalePrice || body.retailPrice),
    minWholesaleQty: Number(body.minWholesaleQty || 1),
    description: String(body.description || ""),
    imageUrl: body.imageUrl ? String(body.imageUrl) : undefined,
  };
  const sb = getAuthServerClient();
  await store.addProduct(product, sb ?? undefined);
  return NextResponse.json({ mode: getStoreMode(), product }, { status: 201 });
}
