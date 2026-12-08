// صفحتي — لوحة تحكم كل مستخدم: مشروعاته ومنتجاته والطلبات الواصلة له.
// لا يراها إلا صاحب الحساب نفسه.

import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { getCurrentUser, getAuthServerClient } from "@/lib/auth";
import { deleteProjectAction, deleteProductAction, signOutAction, updatePhoneAction, updateOrderStatusAction } from "@/lib/actions";
import RequestDisclosureButton from "@/components/RequestDisclosureButton";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const myProjects = await store.listProjectsByOwner(user.id);
  const myProducts = await store.listProductsByOwner(user.id);
  const myProductIds = new Set(myProducts.map((p) => p.id));
  const allOrders = await store.listOrders();
  const myOrders = allOrders.filter((o) => myProductIds.has(o.productId));

  // حفظ بيانات الملف الشخصي (للعرض في الإدارة) — لا يوقف الصفحة لو فشل.
  // قبل تشغيل migration_profiles.sql قد لا يوجد عمود phone، فيُعاد الحفظ بدونه.
  const sb = getAuthServerClient();
  if (sb) {
    const profileRow = { id: user.id, email: user.email ?? "", display_name: user.user_metadata?.display_name ?? "", phone: user.user_metadata?.phone ?? null };
    const { error } = await sb.from("profiles").upsert(profileRow, { onConflict: "id" });
    if (error) {
      await sb.from("profiles").upsert(
        { id: user.id, email: user.email ?? "", display_name: user.user_metadata?.display_name ?? "" },
        { onConflict: "id" }
      );
    }
  }
  // بيانات المشتري لكل طلب — تظهر فقط بعد موافقة الإدارة على الإفصاح.
  const orderExtras = await Promise.all(
    myOrders.map(async (o) => ({
      orderId: o.id,
      contact: await store.getOrderContact(o.id, sb ?? undefined).catch(() => undefined),
      request: (await store.listDisclosureRequestsByOrder(o.id, sb ?? undefined).catch(() => [] as never[])).slice(-1)[0],
    }))
  );
  const extrasOf = (orderId: string) => orderExtras.find((x) => x.orderId === orderId);

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-3xl font-bold">صفحتي</h1>
        <span className="text-sm text-gray-600">{user.email}</span>
        <form action={signOutAction} className="mr-auto">
          <button className="border rounded px-3 py-1 text-sm">تسجيل الخروج</button>
        </form>
      </div>
      <p className="mt-2 text-gray-600">
        من هنا تدير شغلك على المنصة: مشروعاتك ومنتجاتك، والطلبات اللي وصلتك من المشترين.
      </p>
      <form action={updatePhoneAction} className="border rounded-xl p-4 mt-4 max-w-md">
        <label className="font-bold">رقم تليفوني للتواصل (للعارضين)</label>
        <div className="flex gap-2 mt-2">
          <input name="phone" defaultValue={user.user_metadata?.phone ?? ""} placeholder="مثلاً 01xxxxxxxxx" className="flex-1 border rounded px-3 py-2" />
          <button className="bg-brand-green text-white px-4 py-2 rounded">حفظ</button>
        </div>
        <p className="text-sm text-gray-600 mt-2">الرقم ده بيظهر في مشروعاتك كوسيلة تواصل، وبيتستخدم تلقائياً عند النشر لو ما كتبتش رقماً آخر في نموذج النشر.</p>
      </form>
      <div className="mt-4">
        <Link href="/publish" className="inline-block bg-brand-green text-white px-5 py-2 rounded">
          + انشر مشروعاً أو منتجاً جديداً
        </Link>
      </div>

      <h2 className="text-2xl font-bold mt-8 mb-3">مشروعاتي ({myProjects.length})</h2>
      {myProjects.length === 0 ? (
        <p className="text-gray-600">لسه ما نشرت مشروعات — ابدأ من زر النشر فوق.</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {myProjects.map((p) => (
            <article key={p.id} className="border rounded-xl p-4">
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-sm text-gray-600">{p.category}</p>
              <p className="text-sm mt-1">التمويل: {p.fundingRaised} / {p.fundingGoal} جنيه</p>
              <div className="flex gap-2 mt-3">
                <Link href={`/projects/${p.id}`} className="text-sm text-brand-green underline">عرض</Link>
                <form action={deleteProjectAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="text-sm text-red-600 underline">حذف</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2 className="text-2xl font-bold mt-8 mb-3">منتجاتي وخدماتي ({myProducts.length})</h2>
      {myProducts.length === 0 ? (
        <p className="text-gray-600">لسه ما نشرت منتجات أو خدمات.</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {myProducts.map((pr) => (
            <article key={pr.id} className="border rounded-xl p-4">
              <h3 className="font-bold">{pr.name}</h3>
              <p className="text-sm text-gray-600">{pr.type === "service" ? "خدمة" : "منتج"}</p>
              <p className="text-sm mt-1">تجزئة: {pr.retailPrice} جنيه — جملة: {pr.wholesalePrice} جنيه</p>
              <form action={deleteProductAction} className="mt-2">
                <input type="hidden" name="id" value={pr.id} />
                <button className="text-sm text-red-600 underline">حذف</button>
              </form>
            </article>
          ))}
        </div>
      )}

      <h2 className="text-2xl font-bold mt-8 mb-3">الطلبات الواصلة لي ({myOrders.length})</h2>
      <p className="text-sm text-gray-600 mb-3">
        دي طلبات المشترين على منتجاتك — بيانات المشتري محفوظة لدى إدارة المنصة ولا تظهر لك إلا بعد موافقتها،
        فاطلب الإفصاح عنها من كل طلب لتجهز وتشحن.
      </p>
      {myOrders.length === 0 ? (
        <p className="text-gray-600">لسه ما وصلك طلبات.</p>
      ) : (
        <div className="space-y-3">
          {myOrders.map((o) => {
            const pr = myProducts.find((p) => p.id === o.productId);
            const unit = o.kind === "wholesale" ? (pr?.wholesalePrice ?? 0) : (pr?.retailPrice ?? 0);
            const total = unit * o.qty;
            const rate = o.commissionRate ?? 0;
            const extras = extrasOf(o.id);
            return (
              <article key={o.id} className="border rounded-xl p-4">
                <h3 className="font-bold">{pr?.name ?? o.productId} — كود الطلب <span dir="ltr">{o.code ?? o.id}</span></h3>
                {extras?.contact ? (
                  <p className="text-sm mt-1">المشتري: {extras.contact.buyerName} — تليفون: <span dir="ltr">{extras.contact.buyerPhone}</span>{extras.contact.address ? ` — العنوان: ${extras.contact.address}` : ""}</p>
                ) : (
                  <div className="text-sm mt-1">
                    <p>المشتري: مشتري عبر المنصة — بياناته محفوظة لدى الإدارة.</p>
                    <div className="mt-2">
                      {extras?.request?.status === "pending" ? (
                        <p className="text-gray-600">طلب الإفصاح بانتظار موافقة الإدارة.</p>
                      ) : extras?.request?.status === "rejected" ? (
                        <p className="text-gray-600">رفضت الإدارة طلب الإفصاح عن هذا الطلب.</p>
                      ) : (
                        <RequestDisclosureButton orderId={o.id} />
                      )}
                    </div>
                  </div>
                )}
                <p className="text-sm">الكمية: {o.qty} — {o.kind === "wholesale" ? "جملة" : "تجزئة"} — قيمة الطلب: {total} جنيه — الحالة: {o.status === "new" ? "طلب جديد" : o.status === "preparing" ? "تم القبول — قيد التجهيز" : o.status === "shipped" ? "تم الشحن" : o.status === "delivered" ? "تم التسليم" : "ملغي"}</p>
                <p className="text-sm text-gray-600">عمولة المنصة على هذا الطلب: {rate}% ({Math.round((total * rate) / 100)} جنيه) — الحالة: {o.commissionStatus === "collected" ? "تم التحصيل" : o.commissionStatus === "waived" ? "معفاة" : "بانتظار التحصيل"}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {o.status === "new" && (
                    <>
                      <form action={updateOrderStatusAction}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value="preparing" />
                        <button className="bg-brand-green text-white text-sm px-3 py-1 rounded">قبول الطلب</button>
                      </form>
                      <form action={updateOrderStatusAction}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value="cancelled" />
                        <button className="border text-sm px-3 py-1 rounded">رفض الطلب</button>
                      </form>
                    </>
                  )}
                  {o.status === "preparing" && (
                    <form action={updateOrderStatusAction}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="status" value="shipped" />
                      <button className="bg-brand-green text-white text-sm px-3 py-1 rounded">تم الشحن</button>
                    </form>
                  )}
                  {o.status === "shipped" && (
                    <form action={updateOrderStatusAction}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="status" value="delivered" />
                      <button className="bg-brand-green text-white text-sm px-3 py-1 rounded">تم التسليم</button>
                    </form>
                  )}
                </div>
                {o.note && <p className="text-sm mt-1">ملاحظة: {o.note}</p>}
                <p className="text-xs text-gray-500 mt-1">{o.createdAt}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
