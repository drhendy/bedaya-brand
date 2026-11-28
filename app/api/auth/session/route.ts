import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

// هل المستخدم مسجّل دخوله؟ تستخدمها صفحة النشر للتحويل لصفحة الدخول.
export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ authenticated: Boolean(user) });
}
