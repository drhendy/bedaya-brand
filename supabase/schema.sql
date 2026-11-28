-- بداية براند — مخطط قاعدة البيانات (Supabase / PostgreSQL)
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً
-- ثم شغّل supabase/seed.sql لزرع البيانات التجريبية.
-- أسماء الأعمدة مطابقة تماماً لحقول الأنواع في lib/data.ts
-- (Project و Product و Order) — بما فيها الأسماء camelCase.

-- ===================== projects =====================
create table if not exists public.projects (
  id text primary key,
  name text not null,
  owner text not null,
  category text not null default 'عام',
  story text not null default '',
  why text not null default '',
  verified boolean not null default false,
  university text,
  "beforeAfter" text not null default '',
  "videoUrl" text,
  "fundingGoal" integer not null default 0,
  "fundingRaised" integer not null default 0,
  created_at timestamptz not null default now()
);

-- ===================== products =====================
create table if not exists public.products (
  id text primary key,
  "projectId" text not null references public.projects (id) on delete cascade,
  name text not null,
  type text not null default 'product'
    check (type in ('product', 'service')),
  "retailPrice" integer not null default 0,
  "wholesalePrice" integer not null default 0,
  "minWholesaleQty" integer not null default 1,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists products_project_id_idx
  on public.products ("projectId");

-- ===================== orders =====================
create table if not exists public.orders (
  id text primary key,
  "productId" text not null references public.products (id) on delete cascade,
  "buyerName" text not null,
  qty integer not null default 1,
  kind text not null default 'retail'
    check (kind in ('retail', 'wholesale')),
  status text not null default 'new'
    check (status in ('new', 'preparing', 'shipped', 'delivered')),
  "createdAt" timestamptz not null default now()
);

create index if not exists orders_product_id_idx
  on public.orders ("productId");

-- ===================== RLS =====================
-- القراءة للجميع، والإضافة للمستخدمين المجهولين (anon) — لأن نشر
-- مشروع/منتج وطلب الشراء متاحان من دون تسجيل دخول.
-- لا توجد سياسات تعديل أو حذف عامة: التعديل/الحذف مرفوض افتراضياً.
alter table public.projects enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public read" on public.projects;
create policy "Public read" on public.projects
  for select to anon, authenticated using (true);

drop policy if exists "Anon insert" on public.projects;
create policy "Anon insert" on public.projects
  for insert to anon, authenticated with check (true);

drop policy if exists "Public read" on public.products;
create policy "Public read" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Anon insert" on public.products;
create policy "Anon insert" on public.products
  for insert to anon, authenticated with check (true);

drop policy if exists "Public read" on public.orders;
create policy "Public read" on public.orders
  for select to anon, authenticated using (true);

drop policy if exists "Anon insert" on public.orders;
create policy "Anon insert" on public.orders
  for insert to anon, authenticated with check (true);
