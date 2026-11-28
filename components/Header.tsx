"use client";
import Link from "next/link";
import { useState } from "react";
import { CURRENCIES } from "@/lib/data";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/market", label: "السوق" },
  { href: "/funding", label: "التمويل الجماعي" },
  { href: "/wholesale", label: "الجملة B2B" },
  { href: "/universities", label: "الجامعات" },
  { href: "/mentors", label: "المرشدون" },
  { href: "/live", label: "لايف بيع" },
  { href: "/tools", label: "أدوات مجانية" },
  { href: "/publish", label: "انشر مشروعك" },
  { href: "/orders", label: "الطلبات" },
];

export default function Header() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [currency, setCurrency] = useState("EGP");
  return (
    <header className="bg-brand-green text-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="text-2xl">🌱</span>
          <span>بداية براند</span>
        </Link>
        <span className="text-sm text-green-100 hidden md:inline">كل براند كبير… بدأ بخطوة</span>
        <div className="mr-auto flex items-center gap-2">
          <select
            aria-label="العملة"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="text-black rounded px-2 py-1 text-sm"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code}</option>
            ))}
          </select>
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="bg-white text-brand-green rounded px-2 py-1 text-sm font-bold"
          >
            {lang === "ar" ? "EN" : "عربي"}
          </button>
        </div>
      </div>
      <nav className="bg-brand-dark overflow-x-auto">
        <div className="max-w-6xl mx-auto px-4 flex gap-4 py-2 text-sm whitespace-nowrap">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:underline">{n.label}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
