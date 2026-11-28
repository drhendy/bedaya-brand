import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { PROJECTS, PRODUCTS } from "@/lib/data";

export default function Home() {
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
        {PROJECTS.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
      <p className="text-sm text-gray-500 mt-6">البيانات المعروضة تجريبية للعرض فقط — {PRODUCTS.length} منتجاً وخدمة من {PROJECTS.length} مشروعات.</p>
    </div>
  );
}
