import { PROJECTS } from "@/lib/data";

export default function Universities() {
  const grads = PROJECTS.filter((p) => p.university);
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
