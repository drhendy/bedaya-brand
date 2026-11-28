// تتبع الطلب — صفحة عامة للمشتري برابط طلبه.
// تليفون العارض يظهر هنا فقط بعد قبول الطلب، وليس في صفحة المشروع العامة.
import Link from "next/link";
import { store } from "@/lib/store";
import { ORDER_STATUS_LABELS } from "@/lib/data";
import RatingForm from "@/components/RatingForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STEPS = ["new", "preparing", "shipped", "delivered"] as const;

export default async function OrderTracking({ params }: { params: { id: string } }) {
  const order = await store.getOrder(params.id);
  if (!order) {
    return (
      <div>
        <h1 className="text-3xl font-bold">الطلب غير موجود</h1>
        <p className="mt-2 text-gray-600">تأكد من رابط التتبع الذي وصلك بعد إرسال الطلب.</p>
      </div>
    );
  }
  const products = await store.listProducts();
  const product = products.find((p) => p.id === order.productId);
  const project = product ? await store.getProject(product.projectId) : undefined;
  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const phoneVisible = order.status !== "new" && order.status !== "cancelled";
  const ratings = await store.listRatingsByOrder(order.id);

  return (
    <div>
      <h1 className="text-3xl font-bold">تتبع طلبك</h1>
      <p className="text-gray-600 mt-1">
        {product?.name ?? order.productId} — {project?.name ?? ""} — الكمية: {order.qty} — {order.kind === "wholesale" ? "جملة" : "تجزئة"}
      </p>
      <p className="mt-3">
        الحالة الآن: <b>{ORDER_STATUS_LABELS[order.status]}</b>
      </p>
      {order.status !== "cancelled" && (
        <ol className="mt-3 space-y-1">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= stepIndex ? "font-bold" : "text-gray-500"}>
              {i <= stepIndex ? "✓" : "○"} {ORDER_STATUS_LABELS[s]}
            </li>
          ))}
        </ol>
      )}
      {order.status === "cancelled" && (
        <p className="mt-3 text-gray-600">صاحب المنتج اعتذر عن هذا الطلب. يمكنك طلب منتج آخر من المنصة.</p>
      )}
      {phoneVisible && project?.phone && (
        <p className="mt-4 border rounded-xl p-4">
          📞 تليفون صاحب المشروع للتنسيق على التسليم: <b dir="ltr">{project.phone}</b>
        </p>
      )}
      {phoneVisible && !project?.phone && (
        <p className="mt-4 text-gray-600">صاحب المشروع سيتواصل معك على تليفونك المسجّل في الطلب.</p>
      )}
      {order.status === "delivered" && ratings.length === 0 && product && project && (
        <RatingForm orderId={order.id} productId={product.id} projectId={project.id} />
      )}
      {ratings.length > 0 && (
        <p className="mt-4 text-gray-600">قيّمت هذا الطلب: {"★".repeat(ratings[0].stars)} ({ratings[0].stars} من 5)</p>
      )}
      <p className="mt-6 text-sm">
        <Link href="/market" className="text-brand-green underline">تصفح المزيد من المنتجات</Link>
      </p>
    </div>
  );
}
