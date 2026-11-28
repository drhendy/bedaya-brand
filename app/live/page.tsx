import { LIVE_SESSIONS } from "@/lib/data";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Live() {
  const projects = await store.listProjects();
  return (
    <div>
      <h1 className="text-3xl font-bold">لايف بيع</h1>
      <p className="mt-2 text-gray-600">جلسات بيع مباشرة يعرض فيها صاحب المشروع منتجه ويرد على الأسئلة.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {LIVE_SESSIONS.map((l) => (
          <article key={l.id} className="border rounded-xl p-4">
            <h2 className="font-bold">{l.title}</h2>
            <p className="text-sm text-gray-600">{projects.find((p) => p.id === l.projectId)?.name} — {l.date}</p>
            <button className="mt-3 bg-brand-green text-white px-4 py-2 rounded">سجّل تذكير</button>
          </article>
        ))}
      </div>
    </div>
  );
}
