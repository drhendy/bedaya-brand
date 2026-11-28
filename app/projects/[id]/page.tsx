import { SPONSORSHIPS, sellerLevel } from "@/lib/data";
import { store } from "@/lib/store";
import OrderForm from "@/components/OrderForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProjectStory({ params }: { params: { id: string } }) {
  const project = await store.getProject(params.id);
  if (!project) {
    return (
      <div>
        <h1 className="text-3xl font-bold">المشروع غير موجود</h1>
      </div>
    );
  }
  const products = await store.listProducts(project.id);
  const sponsors = SPONSORSHIPS.filter((s) => s.projectId === project.id);
  const pct = project.fundingGoal > 0 ? Math.min(100, Math.round((project.fundingRaised / project.fundingGoal) * 100)) : 0;
  // مستوى العارض وسمعته على المنصة — تُحسب من عمليات البيع المؤكدة عبر المنصة.
  const sellerProducts = project.ownerId ? await store.listProductsByOwner(project.ownerId) : products;
  const sellerProductIds = new Set(sellerProducts.map((p) => p.id));
  const allOrders = await store.listOrders();
  const completedSales = allOrders.filter((o) => sellerProductIds.has(o.productId) && ["preparing", "shipped", "delivered"].includes(o.status)).length;
  const level = sellerLevel(completedSales);
  const ratingSummary = await store.getRatingSummary(project.id);
  const recentRatings = (await store.listRatingsByProject(project.id)).slice(0, 3);
  return (
    <div>
      <h1 className="text-3xl font-bold">{project.name}</h1>
      <p className="text-gray-600 mt-1">{project.owner} — {project.category}{project.university ? ` — ${project.university}` : ""}</p>
      {/* التليفون لا يظهر هنا — التواصل والطلب عبر المنصة، ويظهر رقم العارض للمشتري فقط بعد قبول طلبه. */}
      <p className="mt-2 text-sm text-gray-600">للتواصل والطلب استخدم نموذج الطلب بالأسفل — وتابع حالة طلبك من رابط التتبع، ويظهر لك رقم العارض بعد قبول الطلب.</p>
      <p className="mt-2">
        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">{level.badge}</span>
        <span className="text-sm text-gray-600 mr-2">أكمل {completedSales} عملية بيع عبر المنصة</span>
      </p>
      {ratingSummary.count > 0 && (
        <p className="mt-2">{"★".repeat(Math.round(ratingSummary.avg))} {ratingSummary.avg} من 5 — من {ratingSummary.count} تقييم</p>
      )}
      {project.verified && <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2">✓ مشروع موثّق</span>}
      <section className="mt-6"><h2 className="font-bold text-xl">قصة المشروع</h2><p className="mt-2">{project.story}</p><p className="mt-2 text-gray-600">ليه بدأ؟ {project.why}</p></section>
      <section className="mt-6"><h2 className="font-bold text-xl">قبل وبعد</h2><p className="mt-2">{project.beforeAfter}</p><p className="text-sm text-gray-500 mt-1">فيديو قصير (Reels): يرفع صاحب المشروع رابط الفيديو عند النشر.</p></section>
      <section className="mt-6"><h2 className="font-bold text-xl">التمويل الجماعي (Pre-order)</h2><p className="mt-2">تم جمع {project.fundingRaised} من {project.fundingGoal} جنيه ({pct}%)</p><div className="bg-gray-200 h-3 rounded mt-1"><div className="bg-brand-green h-3 rounded" style={{ width: `${pct}%` }} /></div></section>
      <section className="mt-6"><h2 className="font-bold text-xl">المنتجات والخدمات</h2><ul className="list-disc pr-5 mt-2">{products.map((p) => <li key={p.id}>{p.name} — تجزئة {p.retailPrice} جنيه / جملة {p.wholesalePrice} جنيه</li>)}</ul>
        <div className="mt-4 space-y-4">
          {products.map((p) => (
            <OrderForm key={p.id} productId={p.id} productName={p.name} retailPrice={p.retailPrice} />
          ))}
        </div>
      </section>
      {recentRatings.length > 0 && (
        <section className="mt-6">
          <h2 className="font-bold text-xl">آراء المشترين</h2>
          <ul className="mt-2 space-y-2">
            {recentRatings.map((r) => (
              <li key={r.id} className="border rounded-xl p-3">
                <p>{"★".repeat(r.stars)} ({r.stars} من 5)</p>
                {r.comment && <p className="text-sm mt-1">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {sponsors.length > 0 && <section className="mt-6"><h2 className="font-bold text-xl">الرعاة</h2><ul className="list-disc pr-5 mt-2">{sponsors.map((s) => <li key={s.id}>{s.company} — {s.level}</li>)}</ul></section>}
    </div>
  );
}
