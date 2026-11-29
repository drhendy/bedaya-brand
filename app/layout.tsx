import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import AuthNav from "@/components/AuthNav";
import CartLink from "@/components/CartLink";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "بداية براند — كل براند كبير… بدأ بخطوة",
  description: "منصة واحدة: سوق + تمويل + دعم للمشروعات الصغيرة والطلاب والمنتجات اليدوية. بيع تجزئة وجملة، تمويل جماعي، سبونسر، مرشدون.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-white text-gray-900">
        <Header />
        <AuthNav />
        <CartLink />
        <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
