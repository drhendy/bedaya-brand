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
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [minWholesaleQty, setMinWholesaleQty] = useState("10");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [createdProjectId, setCreatedProjectId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const ideas = useMemo(() => {
    const all: { category: string; idea: string }[] = [];
    Object.entries(PROJECT_IDEAS).forEach(([category, list]) => list.forEach((idea) => all.push({ category, idea })));
    return query ? all.filter((x) => x.idea.includes(query) || x.category.includes(query)) : all;
  }, [query]);

  async function uploadImageFile(file: File): Promise<string> {
    // تصغير الصورة في المتصفح قبل الرفع (حد أقصى 1200px وجودة 80%) حتى لا تتجاوز حدود الرفع
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    if (!blob) throw new Error("resize");
    const fd = new FormData();
    fd.append("file", new File([blob], file.name.replace(/\.[a-zA-Z]+$/, "") + ".jpg", { type: "image/jpeg" }));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || String(res.status));
    return data.url as string;
  }

  async function submitProject(e: React.FormEvent) {
    e.preventDefault();
    const finalName = selected === OTHER ? customName : selected;
    const retailNum = Number(retailPrice);
    const wholesaleNum = Number(wholesalePrice);
    const minQtyNum = Number(minWholesaleQty);
    if (!finalName || !name) { setMessage("اكتب اسم المشروع واسم صاحبه."); return; }
    if (!retailNum || retailNum <= 0) { setMessage("اكتب سعر التجزئة للقطعة."); return; }
    if (!wholesaleNum || wholesaleNum <= 0) { setMessage("اكتب سعر الجملة للقطعة."); return; }
    if (wholesaleNum > retailNum) { setMessage("سعر الجملة للقطعة لازم يكون أقل من أو يساوي سعر التجزئة."); return; }
    if (!minQtyNum || minQtyNum < 2) { setMessage("الحد الأدنى للجملة لازم يكون قطعتين على الأقل (الافتراضي 10)."); return; }
    setMessage("");
    setCreatedProjectId("");
    const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: finalName, owner: name, story, phone: phone.trim() || undefined, ...(university.trim() ? { university: university.trim() } : {}) }) });
    const projectData = await res.json().catch(() => ({}));
    if (res.status === 401) { setMessage("سجّل الدخول أولاً من صفحة الدخول، ثم انشر مشروعك."); return; }
    if (!res.ok) { setMessage(`تعذّر نشر المشروع (خطأ ${res.status})${projectData.error ? ": " + projectData.error : ""} — حاول مرة أخرى.`); return; }
    const projectId = projectData?.project?.id as string | undefined;
    if (!projectId) { setMessage("تم نشر مشروعك بنجاح — سيظهر في السوق لكل المستفيدين."); return; }
    let finalImageUrl = imageUrl.trim();
    if (imageFile) {
      try {
        setUploading(true);
        finalImageUrl = await uploadImageFile(imageFile);
      } catch (err) {
        setUploading(false);
        setCreatedProjectId(projectId);
        setMessage("تم نشر المشروع، لكن تعذّر رفع الصورة" + (err instanceof Error && err.message.includes("storage") ? " — التخزين غير مفعّل بعد، شغّل ترحيل التخزين أو ضع رابط صورة." : " — حاول رفعها مرة أخرى من صفحتك.") + " مشروعك موجود في السوق.");
        return;
      }
      setUploading(false);
    }
    const offerRes = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: finalName, projectId, type: offerType, description: offerDescription.trim() || story, retailPrice: retailNum, wholesalePrice: wholesaleNum, minWholesaleQty: minQtyNum, ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}) }) });
    const offerData = await offerRes.json().catch(() => ({}));
    setCreatedProjectId(projectId);
    if (!offerRes.ok) {
      setMessage(`تم نشر مشروعك بنجاح، لكن لم تُضف الخدمة/المنتج (خطأ ${offerRes.status}${offerData.error ? ": " + offerData.error : ""}) — أضفها من صفحتك.`);
      return;
    }
    setMessage("تم نشر مشروعك ونشاطك/خدمتك بنجاح — ظهرا في السوق والرئيسية لكل المستفيدين.");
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
        <div className="border rounded-xl p-4 bg-brand-sand">
          <h3 className="font-bold">💰 الأسعار — اكتبها كعارض</h3>
          <div className="mt-3">
            <label className="font-bold">سعر التجزئة للقطعة (جنيه) *</label>
            <input type="number" min="1" value={retailPrice} onChange={(e) => setRetailPrice(e.target.value)} placeholder="مثلاً 200" className="block w-full border rounded px-3 py-2 mt-1" required />
            <p className="text-sm text-gray-600 mt-1">ده سعر القطعة الواحدة — وينطبق على أي كمية أقل من الحد الأدنى للجملة (قطعة أو قطعتين...).</p>
          </div>
          <div className="mt-3">
            <label className="font-bold">سعر الجملة للقطعة (جنيه) *</label>
            <input type="number" min="1" value={wholesalePrice} onChange={(e) => setWholesalePrice(e.target.value)} placeholder="مثلاً 150" className="block w-full border rounded px-3 py-2 mt-1" required />
            <p className="text-sm text-gray-600 mt-1">ده سعر القطعة داخل طلب الجملة — لازم يكون أقل من سعر التجزئة أو يساويه.</p>
          </div>
          <div className="mt-3">
            <label className="font-bold">الحد الأدنى للجملة (قطعة)</label>
            <input type="number" min="2" value={minWholesaleQty} onChange={(e) => setMinWholesaleQty(e.target.value)} className="block w-full border rounded px-3 py-2 mt-1" required />
            <p className="text-sm text-gray-600 mt-1">الافتراضي 10 قطع: أي طلب 10 قطع فأكثر يتحاسب بسعر الجملة للقطعة، وأي طلب أقل يتحاسب بسعر التجزئة.</p>
          </div>
        </div>
        <div>
          <label className="font-bold">صورة المنتج (اختياري)</label>
          <label className="block border-2 border-dashed rounded-xl p-4 mt-1 text-center cursor-pointer bg-white">
            <span className="text-2xl">📷</span>
            <span className="block font-bold mt-1">{imageFile ? imageFile.name : "ارفع صورة من جهازك"}</span>
            <span className="block text-sm text-gray-600">اضغط واختر صورة من الموبايل أو الكمبيوتر — تُصغَّر تلقائياً وتُرفع مع النشر</span>
            <input className="hidden" type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setImageFile(f); setImagePreview(URL.createObjectURL(f)); } }} />
          </label>
          {imagePreview && (
            <div className="mt-2 relative">
              <img src={imagePreview} alt="معاينة الصورة" className="w-full max-h-56 object-cover rounded-xl border" />
              <button type="button" className="absolute top-2 left-2 bg-white border rounded px-2 py-1 text-sm" onClick={() => { setImageFile(null); setImagePreview(""); }}>إزالة الصورة</button>
            </div>
          )}
          <p className="text-sm text-gray-600 mt-2">أو ضع رابط صورة جاهز بدلاً من الرفع:</p>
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
        <button type="submit" className="bg-brand-green text-white px-5 py-2 rounded" disabled={uploading}>{uploading ? "جارٍ رفع الصورة…" : "نشر المشروع"}</button>
        {message && <p className="text-sm mt-2">{message}</p>}
        {createdProjectId && (
          <div className="flex gap-3 flex-wrap mt-3">
            <a href={`/projects/${createdProjectId}`} className="bg-brand-green text-white px-4 py-2 rounded">عرض مشروعك في السوق</a>
            <a href="/dashboard" className="bg-white border px-4 py-2 rounded">إدارة مشروعاتي</a>
          </div>
        )}
      </form>
      <section className="border rounded-xl p-4 mt-6">
        <h2 className="font-bold text-xl">نشر منتج وجدولة لايف</h2>
        <p className="text-sm text-gray-600 mt-1">بتنشر مشروعك ونشاطك/خدمتك مع بعض من نفس النموذج، فيظهروا فوراً في السوق والرئيسية. وجدول لايف البيع من صفحة لايف.</p>
      </section>
    </div>
  );
}
