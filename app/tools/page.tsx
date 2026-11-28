"use client";
import { useState } from "react";

export default function Tools() {
  const [price, setPrice] = useState(100);
  const [margin, setMargin] = useState(30);
  const [projectName, setProjectName] = useState("بداية براند");
  const suggested = Math.round(price * (1 + margin / 100));
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(projectName)}`;
  return (
    <div>
      <h1 className="text-3xl font-bold">أدوات مجانية</h1>
      <section className="border rounded-xl p-4 mt-6">
        <h2 className="font-bold text-xl">حاسبة تسعير</h2>
        <label className="block mt-2">التكلفة (جنيه) <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="border rounded px-2 py-1 w-32" /></label>
        <label className="block mt-2">هامش الربح % <input type="number" value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="border rounded px-2 py-1 w-32" /></label>
        <p className="mt-2">السعر المقترح: <b>{suggested} جنيه</b></p>
      </section>
      <section className="border rounded-xl p-4 mt-4">
        <h2 className="font-bold text-xl">فاتورة</h2>
        <p className="text-sm text-gray-600 mt-1">املأ بيانات الفاتورة في نموذج النشر، أو استخدم هذا النموذج السريع واطبع الصفحة.</p>
        <p className="mt-2">فاتورة رقم 1 — {projectName} — الإجمالي: {suggested} جنيه</p>
      </section>
      <section className="border rounded-xl p-4 mt-4">
        <h2 className="font-bold text-xl">كتالوج</h2>
        <p className="text-sm text-gray-600 mt-1">كتالوج مشروعك يُبنى تلقائياً من منتجاتك في صفحة السوق.</p>
      </section>
      <section className="border rounded-xl p-4 mt-4">
        <h2 className="font-bold text-xl">QR لمشروعك</h2>
        <label className="block mt-2">اسم المشروع <input value={projectName} onChange={(e) => setProjectName(e.target.value)} className="border rounded px-2 py-1" /></label>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrUrl} alt="QR لمشروعك" className="mt-3" width={200} height={200} />
      </section>
    </div>
  );
}
