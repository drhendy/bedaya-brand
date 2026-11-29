-- بداية براند — ترحيل نموذج الوساطة: الطلب المقنّع + العمولة + الإفصاح
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً ثم شغّله.
-- مطلوب مرة واحدة حتى يعمل إخفاء بيانات المشتري عن العارض وطلبات الإفصاح
-- والعمولات على الموقع الحي. وقبل تشغيله يعمل إنشاء الطلبات والسلة من دون كسر.

-- ===================== products: صورة المنتج =====================
alter table public.products add column if not exists image_url text;

-- ===================== orders: كود الطلب والعمولة =====================
alter table public.orders add column if not exists code text;
alter table public.orders add column if not exists commission_rate numeric not null default 0;
alter table public.orders add column if not exists commission_status text not null default 'pending'
  check (commission_status in ('pending', 'collected', 'waived'));

-- ===================== disclosure_requests: طلبات الإفصاح =====================
create table if not exists public.disclosure_requests (
  id text primary key,
  order_id text not null references public.orders (id) on delete cascade,
  seller_id uuid not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
create index if not exists disclosure_requests_order_idx on public.disclosure_requests (order_id);
create index if not exists disclosure_requests_seller_idx on public.disclosure_requests (seller_id);
alter table public.disclosure_requests enable row level security;
drop policy if exists "Requests insert own" on public.disclosure_requests;
create policy "Requests insert own" on public.disclosure_requests
  for insert to authenticated with check (seller_id = auth.uid());
drop policy if exists "Requests own or admin read" on public.disclosure_requests;
create policy "Requests own or admin read" on public.disclosure_requests
  for select to authenticated
  using (
    seller_id = auth.uid()
    or exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'))
  );
drop policy if exists "Requests admin update" on public.disclosure_requests;
create policy "Requests admin update" on public.disclosure_requests
  for update to authenticated
  using (exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')))
  with check (exists (select 1 from public.admins where email = (auth.jwt() ->> 'email')));

-- ===================== order_contacts: بيانات المشتري الحقيقية =====================
-- صف الطلب نفسه لا يحملها بعد الآن؛ هذا الجدول لا يقرأه العارض
-- إلا بعد موافقة الإدارة على طلب الإفصاح.
create table if not exists public.order_contacts (
  order_id text primary key references public.orders (id) on delete cascade,
  buyer_name text not null,
  buyer_phone text not null,
  address text,
  created_at timestamptz not null default now()
);
alter table public.order_contacts enable row level security;
drop policy if exists "Contacts open insert" on public.order_contacts;
create policy "Contacts open insert" on public.order_contacts
  for insert to anon, authenticated with check (true);
drop policy if exists "Contacts admin or approved seller" on public.order_contacts;
create policy "Contacts admin or approved seller" on public.order_contacts
  for select to authenticated
  using (
    exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'))
    or exists (
      select 1 from public.disclosure_requests dr
      join public.orders o on o.id = dr.order_id
      join public.products p on p.id = o."productId"
      where dr.order_id = order_contacts.order_id
        and dr.status = 'approved'
        and dr.seller_id = auth.uid()
        and p.owner_id = auth.uid()
    )
  );

