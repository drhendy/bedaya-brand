import { store } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Universities() {
  const projects = await store.listProjects();
  const grads = projects.filter((p) => p.university);
  return (
    <div>
      <h1 className="text-3xl font-bold">الجامعات ومشروعات التخرج</h1>
      <p className="mt-2 text-gray-600">مشروعات التخرج تتعرض هنا وتتقيّم من الدكاترة والممولين، وممكن حد يتبناها بعد التخرج.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {grads.map((p) => (
          <article key={p.id} className="border rounded-xl p-4">
            <h2 className="font-bold">{p.name}</h2>
            <p className="text-sm text-gray-600">{p.university} — {p.owner}</p>
            <p className="text-sm mt-2">{p.story}</p>
            <p className="text-sm mt-2">التقييم: ⭐⭐⭐⭐ (تقييم تجريبي)</p>
          </article>
        ))}
      </div>
    </div>
  );
}
