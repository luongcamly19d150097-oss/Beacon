-- ====== CHẠY TRONG SUPABASE: SQL Editor → New query → Run ======
-- Thêm: nhóm link theo chủ đề/nền tảng + thống kê nâng cao

-- 1. Bảng nhóm (chủ đề / nền tảng)
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- 2. Thêm cột group_id vào links (link thuộc nhóm nào)
alter table public.links add column if not exists group_id uuid references public.groups(id) on delete set null;

-- 3. RLS cho groups
alter table public.groups enable row level security;

drop policy if exists "anon read groups" on public.groups;
create policy "anon read groups" on public.groups
  for select to anon, authenticated using (true);

drop policy if exists "auth manage groups" on public.groups;
create policy "auth manage groups" on public.groups
  for all to authenticated using (true) with check (true);

-- 4. View: click theo ngày (7 ngày gần nhất)
create or replace view public.clicks_by_day as
  select date_trunc('day', created_at)::date as day, count(*)::int as clicks
  from public.clicks
  group by 1 order by 1;

-- ====== STORAGE: tạo bucket 'images' để upload ảnh trực tiếp ======
-- Cách 1 (khuyên dùng): tạo bằng giao diện
--   Storage → New bucket → tên: images → tích Public → Create
-- Cách 2: chạy SQL dưới đây (nếu muốn tạo bằng lệnh)

insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

-- Cho khách xem ảnh (public read)
drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'images');

-- Cho user đăng nhập upload/sửa/xoá ảnh
drop policy if exists "auth write images" on storage.objects;
create policy "auth write images" on storage.objects
  for all to authenticated using (bucket_id = 'images') with check (bucket_id = 'images');
