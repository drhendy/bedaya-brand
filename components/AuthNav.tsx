// شريط روابط الحساب — يظهر حسب حالة الدخول.
// رابط «الإدارة» يظهر للمشرف فقط، ولا يراه بقية المستخدمين.
import Link from "next/link";
import { getCurrentUser, isAdminEmail } from "@/lib/auth";
import { signOutAction } from "@/lib/actions";

export default async function AuthNav() {
  const user = await getCurrentUser();
  const admin = user ? await isAdminEmail(user.email) : false;
  return (
    <div className="bg-brand-sand">
      <div className="max-w-6xl mx-auto px-4 py-1 flex gap-4 text-sm items-center">
        {user ? (
          <>
            <span className="text-gray-700">أهلاً، {user.user_metadata?.display_name ?? user.email}</span>
            <Link href="/dashboard" className="text-brand-green underline">صفحتي</Link>
            {admin && <Link href="/admin" className="text-brand-green underline font-bold">الإدارة</Link>}
            <form action={signOutAction} className="mr-auto">
              <button className="text-gray-600 underline">تسجيل الخروج</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="text-brand-green underline">تسجيل الدخول</Link>
            <Link href="/signup" className="text-brand-green underline">إنشاء حساب</Link>
            <span className="text-gray-500 mr-auto text-xs">سجّل دخولك عشان تنشر شغلك وتديره من صفحتك</span>
          </>
        )}
      </div>
    </div>
  );
}
