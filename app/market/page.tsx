import Link from "next/link";
import { store } from "@/lib/store";
import CartButtons from "@/components/CartButtons";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Market() {
  const products = await store.listProducts();
  const projects = await store.listProjects();
  return (
    <div>
      <h1 className="text-3xl font-bold">السوق</h1>
      <p className="mt-2 text-gray-600">بيع تجزئة وجملة — سعر التجزئة للقطعة الواحدة، وسعر الجملة للكميات من الحد الأدنى.</p>
      <div className="grid md:grid-cols-3 gap-4 mt-6">
        {products.map((pr) => {
          const proj = projects.find((p) => p.id === pr.projectId);
          return (
            <article key={pr.id} className="border rounded-xl overflow-hidden">
              {pr.imageUrl ? (
                <img src={pr.imageUrl} alt={pr.name} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-brand-sand flex items-center justify-center text-4xl">📦</div>
              )}
              <div className="p-4">
                <h2 className="font-bold">{pr.name}</h2>
                <p className="text-sm text-gray-600">{proj?.name} — {pr.type === "service" ? "خدمة" : "منتج"}</p>
                <p className="text-sm mt-2">{pr.description}</p>
                <p className="mt-2">سعر القطعة في التجزئة: <b>{pr.retailPrice} جنيه</b></p>
                <p>سعر القطعة في الجملة: <b>{pr.wholesalePrice} جنيه</b> ({pr.minWholesaleQty} قطع فأكثر)</p>
                <CartButtons productId={pr.id} productName={pr.name} />
                {proj && (
                  <p className="mt-2 text-sm">
                    <Link href={`/projects/${proj.id}`} className="text-brand-green underline">عرض المشروع</Link>
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
