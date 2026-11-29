-- بداية براند — ترحيل رفع صور المنتجات (Supabase Storage)
-- التشغيل: في Supabase Dashboard افتح SQL Editor والصق هذا الملف كاملاً ثم شغّله.
-- مطلوب مرة واحدة حتى يعمل رفع الصور من جهاز العارض في نموذج النشر.
-- وقبل تشغيله يبقى حقل رابط الصورة شغالاً كبديل.

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Product images public read" on storage.objects;
create policy "Product images public read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "Product images authenticated upload" on storage.objects;
create policy "Product images authenticated upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');

drop policy if exists "Product images owner delete" on storage.objects;
create policy "Product images owner delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');
