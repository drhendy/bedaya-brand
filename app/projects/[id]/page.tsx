import { notFound } from "next/navigation";
import { PRODUCTS, PROJECTS, SPONSORSHIPS } from "@/lib/data";

export default function ProjectStory({ params }: { params: { id: string } }) {
  const project = PROJECTS.find((p) => p.id === params.id);
  if (!project) return notFound();
  const products = PRODUCTS.filter((p) => p.projectId === project.id);
  const sponsors = SPONSORSHIPS.filter((s) => s.projectId === project.id);
  const pct = Math.min(100, Math.round((project.fundingRaised / project.fundingGoal) * 100));
  return (
    <div>
      <h1 className="text-3xl font-bold">{project.name}</h1>
      <p className="text-gray-600 mt-1">{project.owner} — {project.category}{project.university ? ` — ${project.university}` : ""}</p>
      {project.verified && <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-2">✓ مشروع موثّق</span>}
      <section className="mt-6"><h2 className="font-bold text-xl">قصة المشروع</h2><p className="mt-2">{project.story}</p><p className="mt-2 text-gray-600">ليه بدأ؟ {project.why}</p></section>
      <section className="mt-6"><h2 className="font-bold text-xl">قبل وبعد</h2><p className="mt-2">{project.beforeAfter}</p><p className="text-sm text-gray-500 mt-1">فيديو قصير (Reels): يرفع صاحب المشروع رابط الفيديو عند النشر.</p></section>
      <section className="mt-6"><h2 className="font-bold text-xl">التمويل الجماعي (Pre-order)</h2><p className="mt-2">تم جمع {project.fundingRaised} من {project.fundingGoal} جنيه ({pct}%)</p><div className="bg-gray-200 h-3 rounded mt-1"><div className="bg-brand-green h-3 rounded" style={{ width: `${pct}%` }} /></div></section>
      <section className="mt-6"><h2 className="font-bold text-xl">المنتجات والخدمات</h2><ul className="list-disc pr-5 mt-2">{products.map((p) => <li key={p.id}>{p.name} — تجزئة {p.retailPrice} جنيه / جملة {p.wholesalePrice} جنيه</li>)}</ul></section>
      {sponsors.length > 0 && <section className="mt-6"><h2 className="font-bold text-xl">الرعاة</h2><ul className="list-disc pr-5 mt-2">{sponsors.map((s) => <li key={s.id}>{s.company} — {s.level}</li>)}</ul></section>}
    </div>
  );
}
