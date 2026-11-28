import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { store, getStoreMode } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  const projects = await store.listProjects();
  const products = await store.listProducts();
  const mode = getStoreMode();
  const gradProjects = projects.filter((p) => p.university).slice(0, 3);
  return (
    <div>
      <section className="text-center py-10 bg-brand-sand rounded-xl">
        <div className="text-6xl">🌱</div>
        <h1 className="text-4xl font-bold mt-2">بداية براند</h1>
        <p className="text-xl mt-2">كل براند كبير… بدأ بخطوة</p>
        <p className="mt-4 max-w-2xl mx-auto">منصة واحدة لثلاثة جمهور: مشتري تجزئة، تاجر أو مصنع جملة، ممول أو سبونسر. سوق + تمويل + دعم للمشروعات الصغيرة والطلاب والمنتجات اليدوية.</p>
        <div className="flex gap-3 justify-center mt-6 flex-wrap">
          <Link href="/market" className="bg-brand-green text-white px-5 py-2 rounded">تسوّق الآن</Link>
          <Link href="/publish" className="bg-brand-orange text-white px-5 py-2 rounded">انشر مشروعك</Link>
          <Link href="/funding" className="bg-white border px-5 py-2 rounded">ادعم مشروعاً</Link>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-4 mt-8">
        <div className="border rounded-xl p-4"><h2 className="font-bold">🛒 مشتري (تجزئة)</h2><p className="text-sm mt-2">اشتري قطعة واحدة من مشروعات حقيقية بقصص حقيقية.</p></div>
        <div className="border rounded-xl p-4"><h2 className="font-bold">🏭 تاجر / مصنع (جملة)</h2><p className="text-sm mt-2">أسعار كميات والحد الأدنى للطلب لأصحاب المحلات.</p></div>
        <div className="border rounded-xl p-4"><h2 className="font-bold">💰 ممول / سبونسر</h2><p className="text-sm mt-2">موّل طلباً مسبقاً أو ارعَ مشروعاً وتابع تقدمه.</p></div>
      </section>
      <h2 className="text-2xl font-bold mt-10 mb-4">مشروعات مميزة</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
      <h2 className="text-2xl font-bold mt-10 mb-4">الجامعات ومشروعات التخرج</h2>
      {gradProjects.length > 0 ? (
        <div>
          <div className="grid md:grid-cols-3 gap-4">
            {gradProjects.map((p) => (
              <article key={p.id} className="border rounded-xl p-4">
                <h3 className="font-bold">{p.name}</h3>
                <p className="text-sm text-gray-600">{p.university} — {p.owner}</p>
              </article>
            ))}
          </div>
          <Link href="/universities" className="inline-block bg-brand-green text-white px-5 py-2 rounded mt-4">شوف كل مشروعات التخرج</Link>
        </div>
      ) : (
        <p className="text-gray-600">لسه مفيش مشروعات تخرج منشورة — <Link href="/publish" className="underline">انشر مشروعك</Link></p>
      )}
      {mode === "demo" ? (
        <p className="text-sm text-gray-500 mt-6">البيانات المعروضة تجريبية للعرض فقط — {products.length} منتجاً وخدمة من {projects.length} مشروعات.</p>
      ) : (
        <p className="text-sm text-gray-500 mt-6">{products.length} منتجاً وخدمة من {projects.length} مشروعات.</p>
      )}
    </div>
  );
}
