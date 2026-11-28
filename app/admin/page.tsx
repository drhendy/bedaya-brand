// الإدارة — للمشرف فقط، ولا تظهر لأي مستخدم آخر.
// من هنا يحذف المشرف أي مشروع أو منتج لا يتناسب مع سياسة المنصة.

import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { getCurrentAdmin } from "@/lib/auth";
import { deleteProjectAction, deleteProductAction } from "@/lib/actions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Admin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");

  const projects = await store.listProjects();
  const products = await store.listProducts();

  return (
    <div>
      <h1 className="text-3xl font-bold">إدارة المنصة</h1>
      <p className="mt-2 text-gray-600">
        صفحة المشرف فقط — {admin.email}. من هنا تحذف أي مشروع أو منتج لا يتناسب مع سياسة المنصة،
        ولا تظهر هذه الصفحة لأي مستخدم آخر.
      </p>
      <p className="mt-2 text-sm">إجمالي: {projects.length} مشروع — {products.length} منتج وخدمة.</p>

      <h2 className="text-2xl font-bold mt-8 mb-3">كل المشروعات</h2>
      <div className="space-y-3">
        {projects.map((p) => (
          <article key={p.id} className="border rounded-xl p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-52">
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-sm text-gray-600">{p.owner} — {p.category} {p.verified ? "✓ موثّق" : ""}</p>
            </div>
            <Link href={`/projects/${p.id}`} className="text-sm text-brand-green underline">عرض</Link>
            <form action={deleteProjectAction}>
              <input type="hidden" name="id" value={p.id} />
              <button className="text-sm text-red-600 underline">حذف المشروع</button>
            </form>
          </article>
        ))}
      </div>

      <h2 className="text-2xl font-bold mt-8 mb-3">كل المنتجات والخدمات</h2>
      <div className="space-y-3">
        {products.map((pr) => {
          const proj = projects.find((p) => p.id === pr.projectId);
          return (
            <article key={pr.id} className="border rounded-xl p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-52">
                <h3 className="font-bold">{pr.name}</h3>
                <p className="text-sm text-gray-600">{proj?.name ?? ""} — {pr.type === "service" ? "خدمة" : "منتج"} — {pr.retailPrice} جنيه</p>
              </div>
              <form action={deleteProductAction}>
                <input type="hidden" name="id" value={pr.id} />
                <button className="text-sm text-red-600 underline">حذف المنتج</button>
              </form>
            </article>
          );
        })}
      </div>
    </div>
  );
}
