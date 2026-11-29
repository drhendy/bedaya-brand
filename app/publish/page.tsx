// النشر يتطلب حساباً مسجّلاً — من دون دخول يُحوَّل المستخدم لصفحة الدخول.
// السعر إجباري، والتليفون اختياري ويظهر فقط لو وافق العارض على عرضه.
"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PROJECT_IDEAS, PROJECT_IDEAS_COUNT } from "@/lib/data";


const OTHER = "مشروع آخر — نشاط/خدمة مش موجودة في القائمة";

export default function Publish() {
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => { if (!d.authenticated) router.push("/login?next=/publish"); })
      .catch(() => {});
  }, [router]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [customName, setCustomName] = useState("");
  const [name, setName] = useState("");
  const [story, setStory] = useState("");
  const [isGraduation, setIsGraduation] = useState(false);
  const [university, setUniversity] = useState("");
  const [offerType, setOfferType] = useState<"product" | "service">("service");
  const [offerDescription, setOfferDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [phone, setPhone] = useState("");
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
    if (!price || Number(price) <= 0) { setMessage("السعر إجباري — اكتب سعر التجزئة بالجنيه."); return; }
    const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: finalName, owner: name, story, phone: phone.trim() || undefined, ...(university.trim() ? { university: university.trim() } : {}) }) });
    if (res.status === 401) { setMessage("سجّل الدخول أولاً من صفحة الدخول، ثم انشر مشروعك."); return; }
    if (!res.ok) { setMessage("حدث خطأ أثناء النشر، حاول مرة أخرى."); return; }
    const data = await res.json();
    const projectId = data?.project?.id;
    if (!projectId) { setMessage("تم نشر مشروعك بنجاح — سيظهر في السوق لكل المستفيدين."); return; }
    const retailPrice = Number(price || 0);
    const offerRes = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: finalName, projectId, type: offerType, description: offerDescription.trim() || story, retailPrice, wholesalePrice: retailPrice, minWholesaleQty: 1, ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}) }) });
    setMessage(offerRes.ok ? "تم نشر مشروعك ونشاطك/خدمتك بنجاح — سيظهران في السوق والرئيسية لكل المستفيدين." : "تم نشر مشروعك بنجاح، لكن لم تُضف الخدمة/المنتج — حاول إضافتها مرة أخرى.");
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">انشر مشروعك</h1>
      <p className="mt-2 text-gray-600">اختار مشروعك من {PROJECT_IDEAS_COUNT} فكرة في 17 مجالاً، أو اختار &quot;مشروع آخر&quot; واكتب نشاطك أو خدمتك بنفسك لو مش موجودة في القائمة.</p>
      <form onSubmit={submitProject} className="border rounded-xl p-4 mt-6 space-y-4">
        <div>
          <label className="font-bold">المشروع</label>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في 210 فكرة مشروع…" className="block w-full border rounded px-3 py-2 mt-1" />
          <select value={selected} onChange={(e) => setSelected(e.target.value)} className="block w-full border rounded px-3 py-2 mt-2" required>
            <option value="">— اختار المشروع —</option>
            <option value={OTHER}>{OTHER}</option>
            {ideas.map((x) => <option key={`${x.category}-${x.idea}`} value={x.idea}>{x.idea} ({x.category})</option>)}
          </select>
          <p className="text-sm text-gray-600 mt-1">مش لاقي نشاطك أو خدمتك؟ اختار «مشروع آخر» من أول القائمة واكتبها بنفسك.</p>
          <button type="button" onClick={() => setSelected(OTHER)} className="text-sm text-brand-green underline mt-1">نشاطي/خدمتي مش موجودة في القائمة — اكتبها بنفسك</button>
          {selected === OTHER && (
            <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="اكتب اسم النشاط أو الخدمة" className="block w-full border rounded px-3 py-2 mt-2" required />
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
        <div>
          <label className="font-bold">نوع العرض</label>
          <select value={offerType} onChange={(e) => setOfferType(e.target.value as "product" | "service")} className="block w-full border rounded px-3 py-2 mt-1">
            <option value="service">خدمة</option>
            <option value="product">منتج</option>
          </select>
        </div>
        <div>
          <label className="font-bold">وصف النشاط/الخدمة</label>
          <textarea value={offerDescription} onChange={(e) => setOfferDescription(e.target.value)} placeholder="اكتب وصف نشاطك أو خدمتك — مثلاً تصميم شعار وهوية بصرية" className="block w-full border rounded px-3 py-2 mt-1" rows={3} />
        </div>
        <div>
          <label className="font-bold">السعر (تجزئة، جنيه — إجباري)</label>
          <input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="مثلاً 500" className="block w-full border rounded px-3 py-2 mt-1" required />
        </div>
        <div>
          <label className="font-bold">رابط صورة المنتج (اختياري)</label>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="الصق رابط صورة منتجك — مثلاً https://…" className="block w-full border rounded px-3 py-2 mt-1" dir="ltr" />
          <p className="text-sm text-gray-600 mt-1">صورة المنتج تظهر في بطاقته في السوق وصفحة المشروع على طريقة المتاجر.</p>
        </div>
        <div>
          <label className="font-bold">تليفون التواصل (اختياري)</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="مثلاً 01xxxxxxxxx" className="block w-full border rounded px-3 py-2 mt-1" />
          <p className="text-sm text-gray-600 mt-1">رقمك لا يظهر علناً لأحد — يظهر للمشتري فقط بعد قبول طلبه، ويُستخدم كوسيلة تواصل عند التسليم. ولو ما كتبتش تليفون، هنستخدم رقم تليفون حسابك لو كنت مسجله.</p>
        </div>
        <div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" checked={isGraduation} onChange={(e) => { setIsGraduation(e.target.checked); if (!e.target.checked) setUniversity(""); }} />
            مشروع تخرج؟
          </label>
          {isGraduation && (
            <input value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="الجامعة — مثلاً جامعة القاهرة" className="block w-full border rounded px-3 py-2 mt-2" />
          )}
        </div>
        <button type="submit" className="bg-brand-green text-white px-5 py-2 rounded">نشر المشروع</button>
        {message && <p className="text-sm mt-2">{message}</p>}
      </form>
      <section className="border rounded-xl p-4 mt-6">
        <h2 className="font-bold text-xl">نشر منتج وجدولة لايف</h2>
        <p className="text-sm text-gray-600 mt-1">بتنشر مشروعك ونشاطك/خدمتك مع بعض من نفس النموذج، فيظهروا فوراً في السوق والرئيسية. وجدول لايف البيع من صفحة لايف.</p>
      </section>
    </div>
  );
}
