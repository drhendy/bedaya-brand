import { store } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Orders() {
  const orders = await store.listOrders();
  return (
    <div>
      <h1 className="text-3xl font-bold">الطلبات</h1>
      <p className="mt-2 text-gray-600">تابع حالة طلباتك هنا: جديد، قيد التجهيز، تم الشحن، تم التوصيل.</p>
      {orders.length === 0 ? (
        <p className="mt-6 border rounded-xl p-4">لا توجد طلبات بعد في هذا النشر. الطلبات الجديدة التي تُضاف عبر الـ API تظهر هنا لكل المستفيدين.</p>
      ) : (
        <ul className="mt-6 space-y-2">{orders.map((o) => <li key={o.id} className="border rounded p-3">{o.id} — {o.productId} — {o.qty} — {o.kind} — {o.status}</li>)}</ul>
      )}
    </div>
  );
}
