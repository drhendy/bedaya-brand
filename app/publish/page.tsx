"use client";
import { useMemo, useState } from "react";
import { PROJECT_IDEAS, PROJECT_IDEAS_COUNT } from "@/lib/data";

const OTHER = "مشروع آخر — مش موجود في القائمة";

export default function Publish() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [customName, setCustomName] = useState("");
  const [name, setName] = useState("");
  const [story, setStory] = useState("");
  const [message, setMessage] = useState("");

  const ideas = useMemo(() => {
    const all: { category: string; idea: string }[] = [];
    Object.entries(PROJECT_IDEAS).forEach(([category, list]) => list.forEach((idea) => all.push({ category, idea })));
    return query ? all.filter((x) => x.idea.includes(query) || x.category.includes(query)) : all;
  }, [query]);

  async function submitProject(e: React.FormEvent) {
    e.preventDefault();
    const finalName = selected === OTHER ? customName : selected;
    if (!finalName || !name) { setMessage("اكتب اسم المشروع واسم صاحبه."); return; }
    const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: finalName, owner: name, story }) });
    setMessage(res.ok ? "تم نشر مشروعك بنجاح — سيظهر في السوق لكل المستفيدين." : "حدث خطأ أثناء النشر، حاول مرة أخرى.");
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">انشر مشروعك</h1>
      <p className="mt-2 text-gray-600">اختار مشروعك من {PROJECT_IDEAS_COUNT} فكرة في 17 مجالاً، أو اختار &quot;مشروع آخر&quot; واكتب اسم مشروع جديد.</p>
      <form onSubmit={submitProject} className="border rounded-xl p-4 mt-6 space-y-4">
        <div>
          <label className="font-bold">المشروع</label>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في 210 فكرة مشروع…" className="block w-full border rounded px-3 py-2 mt-1" />
          <select value={selected} onChange={(e) => setSelected(e.target.value)} className="block w-full border rounded px-3 py-2 mt-2" required>
            <option value="">— اختار المشروع —</option>
            {ideas.map((x) => <option key={`${x.category}-${x.idea}`} value={x.idea}>{x.idea} ({x.category})</option>)}
            <option value={OTHER}>{OTHER}</option>
          </select>
          {selected === OTHER && (
            <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="اكتب اسم المشروع الجديد" className="block w-full border rounded px-3 py-2 mt-2" required />
          )}
        </div>
        <div>
          <label className="font-bold">اسم صاحب المشروع</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <div>
          <label className="font-bold">قصة المشروع (ليه بدأت؟)</label>
          <textarea value={story} onChange={(e) => setStory(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" rows={3} />
        </div>
        <button type="submit" className="bg-brand-green text-white px-5 py-2 rounded">نشر المشروع</button>
        {message && <p className="text-sm mt-2">{message}</p>}
      </form>
      <section className="border rounded-xl p-4 mt-6">
        <h2 className="font-bold text-xl">نشر منتج وجدولة لايف</h2>
        <p className="text-sm text-gray-600 mt-1">بعد نشر المشروع، أضف منتجاتك من نفس قائمة المشروع عبر API المنتجات، وجدول لايف البيع من صفحة لايف.</p>
      </section>
    </div>
  );
}
