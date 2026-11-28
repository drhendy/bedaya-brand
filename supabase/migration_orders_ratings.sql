-- بداية براند — ترحيل حالات الطلبات والتقييمات
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً ثم شغّله.
-- مطلوب مرة واحدة حتى تعمل أزرار قبول/رفض/شحن/تسليم الطلبات والتقييمات على الموقع الحي.

-- ===================== حالة "ملغي" للطلبات =====================
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('new', 'preparing', 'shipped', 'delivered', 'cancelled'));

-- ===================== تحديث حالة الطلب =====================
-- يسمح به لصاحب المنتج (مالك المنتج المطلوب) أو للمشرف فقط.
drop policy if exists "Owner or admin update order status" on public.orders;
create policy "Owner or admin update order status" on public.orders
  for update to authenticated
  using (
    exists (select 1 from public.products where products.id = orders."productId" and products.owner_id = auth.uid())
    or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'))
  )
  with check (
    exists (select 1 from public.products where products.id = orders."productId" and products.owner_id = auth.uid())
    or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'))
  );

-- ===================== ratings =====================
-- تقييم واحد لكل طلب، من المشتري بعد استلام طلبه.
create table if not exists public.ratings (
  id text primary key,
  order_id text not null unique references public.orders (id) on delete cascade,
  product_id text not null,
  project_id text not null,
  stars integer not null check (stars between 1 and 5),
  comment text,
  buyer_name text,
  created_at timestamptz not null default now()
);
create index if not exists ratings_project_id_idx on public.ratings (project_id);
alter table public.ratings enable row level security;
drop policy if exists "Ratings public read" on public.ratings;
create policy "Ratings public read" on public.ratings
  for select using (true);
drop policy if exists "Ratings open insert" on public.ratings;
create policy "Ratings open insert" on public.ratings
  for insert to anon, authenticated with check (true);
