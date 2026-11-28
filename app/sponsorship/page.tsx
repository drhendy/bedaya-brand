import { SPONSORSHIPS } from "@/lib/data";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Sponsorship() {
  const projects = await store.listProjects();
  return (
    <div>
      <h1 className="text-3xl font-bold">رعاية الشركات (سبونسر بالمشروع)</h1>
      <p className="mt-2 text-gray-600">شركات تدعم مشروعاً معيناً مقابل ظهور اسمها، وتتابع تقدمه.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {SPONSORSHIPS.map((s) => (
          <article key={s.id} className="border rounded-xl p-4">
            <h2 className="font-bold">{s.company}</h2>
            <p className="text-sm text-gray-600">يرعى: {projects.find((p) => p.id === s.projectId)?.name} — مستوى {s.level}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
