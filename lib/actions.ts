// Server Actions — بداية براند
// حذف مشروع/منتج (لصاحبه أو للمشرف)، وتسجيل الخروج.
// التحقق يتم هنا على السيرفر، وسياسات RLS في Supabase تمنع أي حذف غير مصرّح به.

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { getAuthServerClient, getCurrentUser, getCurrentAdmin, isAdminEmail } from "@/lib/auth";

export async function deleteProjectAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const project = await store.getProject(id);
  if (!project) return;
  const admin = await isAdminEmail(user.email);
  if (project.ownerId && project.ownerId !== user.id && !admin) return;
  if (!project.ownerId && !admin) return;
  const sb = getAuthServerClient();
  await store.deleteProject(id, sb ?? undefined);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/market");
}

export async function deleteProductAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const products = await store.listProducts();
  const product = products.find((p) => p.id === id);
  if (!product) return;
  const admin = await isAdminEmail(user.email);
  if (product.ownerId && product.ownerId !== user.id && !admin) return;
  if (!product.ownerId && !admin) return;
  const sb = getAuthServerClient();
  await store.deleteProduct(id, sb ?? undefined);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/market");
}

export async function signOutAction() {
  const sb = getAuthServerClient();
  if (sb) await sb.auth.signOut();
  redirect("/login");
}

// تسجيل الدخول وإنشاء الحساب من السيرفر — يستخدم مفتاح السيرفر
// (SUPABASE_ANON_KEY) فلا يحتاج المتصفح لأي مفتاح.
export async function signUpAction(name: string, email: string, password: string, phone?: string) {
  const sb = getAuthServerClient();
  if (!sb) return { ok: false, error: "auth_not_configured" as const };
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bedaya-brand.vercel.app";
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { display_name: name, ...(phone?.trim() ? { phone: phone.trim() } : {}) }, emailRedirectTo: `${site}/auth/callback` },
  });
  if (error) return { ok: false, error: "signup_failed" as const };
  // من دون جلسة يعني أن تأكيد البريد مفعّل — المستخدم يكمل من رابط البريد.
  if (!data.session) return { ok: true, needsConfirmation: true };
  return { ok: true, needsConfirmation: false };
}

export async function signInAction(email: string, password: string) {
  const sb = getAuthServerClient();
  if (!sb) return { ok: false, error: "auth_not_configured" as const };
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: "signin_failed" as const };
  return { ok: true };
}

// تغيير رقم تليفون التواصل من صفحة "صفحتي" — يُحفظ في بيانات الحساب
// ويُستخدم تلقائياً كرقم التواصل في مشروعات صاحبه عند النشر.
export async function updatePhoneAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const sb = getAuthServerClient();
  const phone = String(formData.get("phone") ?? "").trim();
  if (sb) await sb.auth.updateUser({ data: { phone } });
  revalidatePath("/dashboard");
}

const ORDER_STATUSES = ["preparing", "shipped", "delivered", "cancelled"] as const;

// قبول/رفض/شحن/تسليم الطلب — لصاحب المنتج أو للمشرف فقط.
export async function updateOrderStatusAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return;
  const order = await store.getOrder(id);
  if (!order) return;
  const myProducts = await store.listProductsByOwner(user.id);
  const admin = await isAdminEmail(user.email);
  if (!myProducts.some((p) => p.id === order.productId) && !admin) return;
  const sb = getAuthServerClient();
  try {
    await store.updateOrderStatus(id, status as (typeof ORDER_STATUSES)[number], sb ?? undefined);
  } catch {
    // غالباً سياسة RLS غير منفذة بعد — شغّل supabase/migration_orders_ratings.sql.
  }
  revalidatePath("/dashboard");
}

// طلب العارض من الإدارة الإفصاح عن بيانات مشتري طلب معيّن.
// يُستخدم من زر في صفحة "صفحتي" — يرجع نتيجة تُعرض للعارض.
export async function requestDisclosureAction(orderId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "login" as const };
  const order = await store.getOrder(orderId);
  if (!order) return { ok: false, error: "not_found" as const };
  const myProducts = await store.listProductsByOwner(user.id);
  if (!myProducts.some((p) => p.id === order.productId)) return { ok: false, error: "not_yours" as const };
  const sb = getAuthServerClient();
  try {
    const existing = await store.listDisclosureRequestsByOrder(orderId, sb ?? undefined);
    if (existing.some((d) => d.status === "pending" || d.status === "approved")) {
      return { ok: true, already: true };
    }
    await store.addDisclosureRequest(
      { id: `dr${Date.now()}`, orderId, sellerId: user.id, status: "pending", createdAt: new Date().toISOString() },
      sb ?? undefined
    );
    return { ok: true, already: false };
  } catch {
    return { ok: false, error: "not_configured" as const };
  }
}

// موافقة الإدارة أو رفضها لطلب إفصاح — من صفحة /admin.
export async function resolveDisclosureAction(formData: FormData) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "approved" && decision !== "rejected") return;
  const sb = getAuthServerClient();
  try {
    await store.updateDisclosureRequest(id, decision, sb ?? undefined);
  } catch {
    // جدول الطلبات غير منفذ بعد — شغّل supabase/migration_brokered_orders.sql.
  }
  revalidatePath("/admin");
}

// تحديد نسبة العمولة وحالة تحصيلها لطلب — من صفحة /admin فقط.
export async function setCommissionAction(formData: FormData) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");
  const id = String(formData.get("id") ?? "");
  const rate = Math.min(100, Math.max(0, Number(formData.get("rate") ?? 0) || 0));
  const status = String(formData.get("status") ?? "pending");
  if (!["pending", "collected", "waived"].includes(status)) return;
  const sb = getAuthServerClient();
  try {
    await store.updateOrderCommission(id, rate, status as "pending" | "collected" | "waived", sb ?? undefined);
  } catch {
    // أعمدة العمولة غير موجودة بعد — شغّل supabase/migration_brokered_orders.sql.
  }
  revalidatePath("/admin");
}
