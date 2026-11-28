import { MENTORS } from "@/lib/data";

export default function Mentors() {
  return (
    <div>
      <h1 className="text-3xl font-bold">المرشدون (Mentors)</h1>
      <p className="mt-2 text-gray-600">أصحاب خبرة يساعدوا الشباب مجاناً أو بمقابل بسيط. احجز جلسة من النموذج في صفحة النشر أو تواصل من هنا.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {MENTORS.map((m) => (
          <article key={m.id} className="border rounded-xl p-4">
            <h2 className="font-bold">{m.name}</h2>
            <p className="text-sm text-gray-600">{m.field}</p>
            <p className="mt-2">{m.free ? "جلسة مجانية" : `جلسة بـ ${m.price} جنيه`}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
