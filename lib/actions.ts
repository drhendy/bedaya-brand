// Server Actions — بداية براند
// حذف مشروع/منتج (لصاحبه أو للمشرف)، وتسجيل الخروج.
// التحقق يتم هنا على السيرفر، وسياسات RLS في Supabase تمنع أي حذف غير مصرّح به.

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { getAuthServerClient, getCurrentUser, isAdminEmail } from "@/lib/auth";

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
