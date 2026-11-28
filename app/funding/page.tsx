import { store } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Funding() {
  const projects = await store.listProjects();
  return (
    <div>
      <h1 className="text-3xl font-bold">التمويل الجماعي — طلب مسبق (Pre-order)</h1>
      <p className="mt-2 text-gray-600">الممول يدفع مقدماً ويستلم المنتج لما يتصنع. تابع تقدم كل حملة هنا.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {projects.map((p) => {
          const pct = p.fundingGoal > 0 ? Math.min(100, Math.round((p.fundingRaised / p.fundingGoal) * 100)) : 0;
          return (
            <article key={p.id} className="border rounded-xl p-4">
              <h2 className="font-bold">{p.name}</h2>
              <p className="text-sm mt-1">{p.fundingRaised} / {p.fundingGoal} جنيه ({pct}%)</p>
              <div className="bg-gray-200 h-2 rounded mt-2"><div className="bg-brand-green h-2 rounded" style={{ width: `${pct}%` }} /></div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
