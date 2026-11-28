// نصوص عربي / إنجليزي — تبديل اللغة من الترويسة
export type Lang = "ar" | "en";

export const STRINGS: Record<Lang, Record<string, string>> = {
  ar: {
    tagline: "كل براند كبير… بدأ بخطوة",
    home: "الرئيسية",
    market: "السوق",
    funding: "التمويل",
    wholesale: "الجملة",
    universities: "الجامعات",
    mentors: "المرشدون",
    live: "لايف بيع",
    tools: "أدوات مجانية",
    publish: "انشر مشروعك",
    orders: "الطلبات",
    sponsorship: "الرعاية",
    retail: "تجزئة",
    sponsor: "ممول / سبونسر",
  },
  en: {
    tagline: "Every big brand… started with a step",
    home: "Home",
    market: "Market",
    funding: "Funding",
    wholesale: "Wholesale",
    universities: "Universities",
    mentors: "Mentors",
    live: "Live selling",
    tools: "Free tools",
    publish: "Publish your project",
    orders: "Orders",
    sponsorship: "Sponsorship",
    retail: "Retail",
    sponsor: "Sponsor",
  },
};
