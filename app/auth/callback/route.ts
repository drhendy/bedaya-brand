// بعد تأكيد البريد من رسالة Supabase: تبادل الكود بجلسة ثم تحويل المستخدم.
import { NextResponse, type NextRequest } from "next/server";
import { getAuthServerClient } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const sb = getAuthServerClient();
    if (sb) await sb.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
