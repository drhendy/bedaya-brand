-- بداية براند — ترحيل ملفات المسوقين: إنشاء ملف لكل حساب عند التسجيل
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً ثم شغّله.
-- مطلوب مرة واحدة حتى تظهر حسابات المسوقين المسجلة وإعلاناتهم في صفحة الإدارة.
-- وقبل تشغيله يبقى قسم الحسابات في صفحة الإدارة فارغاً، وكل شيء آخر يعمل كما هو.
-- آمن عند إعادة التشغيل: كل عبارة فيه تتحقق قبل إنشائها أو تستخدم on conflict.

-- ===================== profiles: عمود التليفون =====================
alter table public.profiles add column if not exists phone text;

-- ===================== دالة إنشاء الملف عند التسجيل =====================
-- تُستدعى تلقائياً عند إنشاء أي حساب جديد في Supabase Auth،
-- فتنسخ بريده واسمه وتليفونه (من بيانات التسجيل) إلى جدول profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, phone, created_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.created_at, now())
  )
  on conflict (id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    phone = coalesce(excluded.phone, public.profiles.phone);
  return new;
end;
$$;

-- ===================== المشغّل على جدول المستخدمين =====================
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===================== تعبئة الحسابات المسجلة قبل الترحيل =====================
-- الحسابات التي سُجلت قبل تثبيت المشغّل (ومنها حسابات الاختبار) تُنسخ الآن.
insert into public.profiles (id, email, display_name, phone, created_at)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'display_name', ''),
  nullif(raw_user_meta_data ->> 'phone', ''),
  coalesce(created_at, now())
from auth.users
on conflict (id) do update set
  email = excluded.email,
  display_name = excluded.display_name,
  phone = coalesce(excluded.phone, public.profiles.phone);
