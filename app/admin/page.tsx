// الإدارة — للمشرف فقط، ولا تظهر لأي مستخدم آخر.
// من هنا يحذف المشرف أي مشروع أو منتج لا يتناسب مع سياسة المنصة.

import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { getCurrentAdmin, getAuthServerClient } from "@/lib/auth";
import { deleteProjectAction, deleteProductAction, resolveDisclosureAction, setCommissionAction } from "@/lib/actions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Admin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");

  const projects = await store.listProjects();
  const products = await store.listProducts();
  const orders = await store.listOrders();
  const profiles = await store.listProfiles();
  const sb = getAuthServerClient();
  const disclosureRequests = await store.listAllDisclosureRequests(sb ?? undefined);
  const orderContacts = await Promise.all(
    orders.map(async (o) => ({ orderId: o.id, contact: await store.getOrderContact(o.id, sb ?? undefined).catch(() => undefined) }))
  );
  const contactOf = (orderId: string) => orderContacts.find((x) => x.orderId === orderId)?.contact;
  const orderValue = (o: (typeof orders)[number]) => {
    const pr = products.find((p) => p.id === o.productId);
    return ((o.kind === "wholesale" ? (pr?.wholesalePrice ?? 0) : (pr?.retailPrice ?? 0)) * o.qty);
  };
  const totalSales = orders.reduce((n, o) => n + orderValue(o), 0);
  const totalCommission = orders.reduce((n, o) => n + (orderValue(o) * (o.commissionRate ?? 0)) / 100, 0);

  return (
    <div>
      <h1 className="text-3xl font-bold">إدارة المنصة</h1>
      <p className="mt-2 text-gray-600">
        صفحة المشرف فقط — {admin.email}. من هنا تحذف أي مشروع أو منتج لا يتناسب مع سياسة المنصة،
        ولا تظهر هذه الصفحة لأي مستخدم آخر.
      </p>
      <p className="mt-2 text-sm">إجمالي: {projects.length} مشروع — {products.length} منتج وخدمة — {profiles.length} حساب مسجّل.</p>

      <h2 className="text-2xl font-bold mt-8 mb-3">حسابات المسوقين المسجلة ({profiles.length})</h2>
      <p className="text-sm text-gray-600 mb-3">كل حساب مسجل في المنصة مع إعلاناته (مشروعاته ومنتجاته) والطلبات الواصلة له وقيمة مبيعاته.</p>
      {profiles.length === 0 ? (
        <p className="text-gray-600">لا توجد حسابات مسجلة ظاهرة بعد — شغّل ترحيل <code dir="ltr">supabase/migration_profiles.sql</code> مرة واحدة في Supabase لتظهر الحسابات المسجلة هنا تلقائياً عند التسجيل.</p>
      ) : (
        <div className="space-y-3">
          {profiles.map((prof) => {
            const sellerProjects = projects.filter((p) => p.ownerId === prof.id);
            const sellerProducts = products.filter((pr) => pr.ownerId === prof.id);
            const sellerProductIds = new Set(sellerProducts.map((pr) => pr.id));
            const sellerOrders = orders.filter((o) => sellerProductIds.has(o.productId));
            const sellerSales = sellerOrders.reduce((n, o) => n + orderValue(o), 0);
            return (
              <article key={prof.id} className="border rounded-xl p-4">
                <p className="font-bold">{prof.displayName || prof.email}</p>
                <p className="text-sm text-gray-600" dir="ltr">{prof.email}</p>
                <p className="text-sm text-gray-600">
                  {prof.phone ? `التليفون: ${prof.phone} — ` : ""}مسجل منذ: {prof.createdAt.slice(0, 10)}
                </p>
                <p className="text-sm mt-2">
                  {sellerProjects.length} مشروع — {sellerProducts.length} منتج وخدمة — {sellerOrders.length} طلب واصل — قيمة المبيعات: {sellerSales} جنيه
                </p>
                {sellerProjects.length === 0 && sellerProducts.length === 0 ? (
                  <p className="text-sm text-gray-600 mt-2">لم ينشر إعلانات بعد.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {sellerProjects.map((sp) => (
                      <li key={sp.id} className="text-sm">
                        📣 <Link href={`/projects/${sp.id}`} className="text-brand-green underline">{sp.name}</Link>
                        {" — "}
                        {products.filter((pr) => pr.projectId === sp.id).map((pr) => `${pr.name} (${pr.retailPrice} جنيه)`).join("، ") || "بلا منتجات"}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      )}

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

      <h2 className="text-2xl font-bold mt-8 mb-3">طلبات الإفصاح عن بيانات المشترين ({disclosureRequests.filter((d) => d.status === "pending").length} بانتظار القرار)</h2>
      <p className="text-sm text-gray-600 mb-3">العارض يطلب بيانات المشتري ليجهز ويشحن — وافق ليظهر له الاسم والتليفون والعنوان في صفحته، أو ارفض ليبقى الطلب مقنّعاً.</p>
      {disclosureRequests.length === 0 ? (
        <p className="text-gray-600">لا توجد طلبات إفصاح بعد.</p>
      ) : (
        <div className="space-y-3">
          {disclosureRequests.map((d) => {
            const o = orders.find((x) => x.id === d.orderId);
            const pr = o ? products.find((p) => p.id === o.productId) : undefined;
            return (
              <article key={d.id} className="border rounded-xl p-4">
                <p className="font-bold">طلب إفصاح — كود الطلب <span dir="ltr">{o?.code ?? d.orderId}</span> — {pr?.name ?? ""} — الحالة: {d.status === "pending" ? "بانتظار القرار" : d.status === "approved" ? "تمت الموافقة" : "مرفوض"}</p>
                {d.status === "pending" && (
                  <div className="flex gap-2 mt-2">
                    <form action={resolveDisclosureAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="decision" value="approved" />
                      <button className="bg-brand-green text-white text-sm px-3 py-1 rounded">موافقة وإظهار بيانات المشتري للعارض</button>
                    </form>
                    <form action={resolveDisclosureAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="decision" value="rejected" />
                      <button className="border text-sm px-3 py-1 rounded">رفض</button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <h2 className="text-2xl font-bold mt-8 mb-3">كل الطلبات والعمولات ({orders.length})</h2>
      <p className="text-sm text-gray-600 mb-3">
        إجمالي قيمة الطلبات: {totalSales} جنيه — إجمالي العمولات المحددة: {Math.round(totalCommission)} جنيه.
        حدد نسبة العمولة لكل طلب وحالة تحصيلها؛ الافتراضي 0% في فترة الإطلاق.
      </p>
      {orders.length === 0 ? (
        <p className="text-gray-600">لا توجد طلبات بعد.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const pr = products.find((p) => p.id === o.productId);
            const proj = pr ? projects.find((p) => p.id === pr.projectId) : undefined;
            const value = orderValue(o);
            const contact = contactOf(o.id);
            return (
              <article key={o.id} className="border rounded-xl p-4">
                <p className="font-bold">{pr?.name ?? o.productId} — كود الطلب <span dir="ltr">{o.code ?? o.id}</span> — {proj?.name ?? ""} ({proj?.owner ?? ""})</p>
                <p className="text-sm mt-1">الكمية: {o.qty} — {o.kind === "wholesale" ? "جملة" : "تجزئة"} — قيمة الطلب: {value} جنيه — الحالة: {o.status}</p>
                <p className="text-sm">المشتري: {contact ? `${contact.buyerName} — ${contact.buyerPhone}${contact.address ? ` — ${contact.address}` : ""}` : "بياناته محفوظة (أو طلب قديم من قبل نموذج الوساطة)"}</p>
                <form action={setCommissionAction} className="flex gap-2 mt-2 flex-wrap items-center">
                  <input type="hidden" name="id" value={o.id} />
                  <label className="text-sm">عمولة %</label>
                  <input type="number" name="rate" min="0" max="100" defaultValue={o.commissionRate ?? 0} className="border rounded px-2 py-1 w-20" />
                  <span className="text-sm">= {Math.round((value * (o.commissionRate ?? 0)) / 100)} جنيه</span>
                  <select name="status" defaultValue={o.commissionStatus ?? "pending"} className="border rounded px-2 py-1">
                    <option value="pending">بانتظار التحصيل</option>
                    <option value="collected">تم التحصيل</option>
                    <option value="waived">معفاة</option>
                  </select>
                  <button className="bg-brand-green text-white text-sm px-3 py-1 rounded">حفظ العمولة</button>
                </form>
              </article>
            );
          })}
        </div>
      )}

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
