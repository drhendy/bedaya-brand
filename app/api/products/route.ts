import { NextResponse } from "next/server";
import { store, getStoreMode } from "@/lib/store";
import type { Product } from "@/lib/data";

export async function GET(req: Request) {
  const projectId = new URL(req.url).searchParams.get("projectId") || undefined;
  return NextResponse.json({ mode: getStoreMode(), products: await store.listProducts(projectId) });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.name || !body.projectId) {
    return NextResponse.json({ error: "name and projectId are required" }, { status: 400 });
  }
  const product: Product = {
    id: `pr${Date.now()}`,
    projectId: String(body.projectId),
    name: String(body.name),
    type: body.type === "service" ? "service" : "product",
    retailPrice: Number(body.retailPrice || 0),
    wholesalePrice: Number(body.wholesalePrice || 0),
    minWholesaleQty: Number(body.minWholesaleQty || 1),
    description: String(body.description || ""),
  };
  await store.addProduct(product);
  return NextResponse.json({ mode: getStoreMode(), product }, { status: 201 });
}
