-- بداية براند — ترحيل الحسابات والإدارة والطلبات
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً ثم شغّله.
-- بعد التشغيل فعّل المصادقة بالبريد من: Authentication ← Providers ← Email (مفعّلة افتراضياً).
-- ملاحظة: لو تأكيد البريد مفعّل، المستخدم الجديد لازم يضغط رابط التأكيد في بريده قبل الدخول.
-- لإيقاف التأكيد مؤقتاً: Authentication ← Providers ← Email ← ألغِ "Confirm email".

-- ===================== profiles =====================
-- ملف كل مستخدم (صفحة خاصة به).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "Profiles public read" on public.profiles;
create policy "Profiles public read" on public.profiles
  for select using (true);
drop policy if exists "Profiles own write" on public.profiles;
create policy "Profiles own write" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- ===================== admins =====================
-- قائمة بريد المشرفين — الإدارة تظهر لهم فقط.
-- لإضافة مشرف: insert into public.admins (email) values ('someone@example.com');
create table if not exists public.admins (
  email text primary key
);
insert into public.admins (email) values ('drhendy1@gmail.com')
  on conflict (email) do nothing;
alter table public.admins enable row level security;
drop policy if exists "Admins read for authenticated" on public.admins;
create policy "Admins read for authenticated" on public.admins
  for select to authenticated using (true);

-- ===================== owner + phone =====================
alter table public.projects add column if not exists owner_id uuid references auth.users (id);
alter table public.projects add column if not exists phone text;
alter table public.products add column if not exists owner_id uuid references auth.users (id);
alter table public.orders add column if not exists buyer_phone text;
alter table public.orders add column if not exists note text;

-- ===================== RLS: projects =====================
-- القراءة للجميع، والنشر للمستخدمين المسجّلين فقط ويربط المشروع بحسابهم.
drop policy if exists "Anon insert" on public.projects;
drop policy if exists "Authenticated insert own project" on public.projects;
create policy "Authenticated insert own project" on public.projects
  for insert to authenticated with check (auth.uid() = owner_id);
-- الحذف والتعديل: لصاحب المشروع أو للمشرف فقط.
drop policy if exists "Owner or admin update project" on public.projects;
create policy "Owner or admin update project" on public.projects
  for update to authenticated
  using (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')))
  with check (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')));
drop policy if exists "Owner or admin delete project" on public.projects;
create policy "Owner or admin delete project" on public.projects
  for delete to authenticated
  using (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')));

-- ===================== RLS: products =====================
drop policy if exists "Anon insert" on public.products;
drop policy if exists "Authenticated insert own product" on public.products;
create policy "Authenticated insert own product" on public.products
  for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Owner or admin update product" on public.products;
create policy "Owner or admin update product" on public.products
  for update to authenticated
  using (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')))
  with check (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')));
drop policy if exists "Owner or admin delete product" on public.products;
create policy "Owner or admin delete product" on public.products
  for delete to authenticated
  using (auth.uid() = owner_id or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')));

-- ===================== RLS: orders =====================
-- الطلب متاح للزوار من دون حساب (الاسم والتليفون إجباريان في النموذج).
-- القراءة للجميع كما هي؛ لا سياسات حذف/تعديل عامة.
