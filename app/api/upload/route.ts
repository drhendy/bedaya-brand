import { NextResponse } from "next/server";
import { getAuthServerClient, getCurrentUser } from "@/lib/auth";

// رفع صورة منتج من جهاز العارض إلى Supabase Storage (bucket: product-images).
// يتطلب تسجيل دخول، ويقبل الصور فقط حتى 5 ميجابايت (النموذج يصغّرها قبل الرفع).
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "login required" }, { status: 401 });
  }
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "only images are allowed" }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "file too large (max 5MB)" }, { status: 400 });
  }
  const sb = getAuthServerClient();
  if (!sb) {
    return NextResponse.json({ error: "storage not configured" }, { status: 503 });
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${Date.now()}-${safeName}`;
  const { error } = await sb.storage.from("product-images").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    const missing = /bucket|not found|does not exist/i.test(error.message);
    return NextResponse.json(
      { error: missing ? "storage bucket not configured — run supabase/migration_storage.sql" : error.message },
      { status: missing ? 503 : 500 }
    );
  }
  const { data } = sb.storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl }, { status: 201 });
}
