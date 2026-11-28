import { store } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Wholesale() {
  const products = await store.listProducts();
  const projects = await store.listProjects();
  return (
    <div>
      <h1 className="text-3xl font-bold">قسم الجملة B2B</h1>
      <p className="mt-2 text-gray-600">أسعار الكميات والحد الأدنى للطلب لأصحاب المحلات والمصانع. الشحن والتغليف موحد بسعر مخفّض للمنصة كلها.</p>
      <table className="w-full mt-6 border text-sm">
        <thead><tr className="bg-gray-100"><th className="p-2 text-right">المنتج</th><th className="p-2 text-right">المشروع</th><th className="p-2 text-right">سعر الجملة</th><th className="p-2 text-right">حد أدنى</th></tr></thead>
        <tbody>{products.map((pr) => <tr key={pr.id} className="border-t"><td className="p-2">{pr.name}</td><td className="p-2">{projects.find((p) => p.id === pr.projectId)?.name}</td><td className="p-2">{pr.wholesalePrice} جنيه</td><td className="p-2">{pr.minWholesaleQty}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
