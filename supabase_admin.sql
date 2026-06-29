-- ====== CHẠY TRONG SUPABASE: SQL Editor → New query → Run ======
-- (Bảng clicks đã tạo trước đó. File này thêm bảng links + cập nhật.)

-- 1. Bảng lưu các link (thay cho file data.js)
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text default '',
  image text default '',
  url text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- 2. Bảng cấu hình trang (tên, ảnh đại diện, bio, social)
create table if not exists public.profile (
  id int primary key default 1,
  name text default 'Cẩm Ly',
  avatar text default '',
  bio text default '',
  tiktok text default '',
  instagram text default '',
  shopee text default '',
  constraint single_row check (id = 1)
);
insert into public.profile (id) values (1) on conflict (id) do nothing;

-- 3. Bật RLS
alter table public.links enable row level security;
alter table public.profile enable row level security;

-- 4. Khách (anon) CHỈ ĐƯỢC ĐỌC links + profile để hiển thị trang
drop policy if exists "anon read links" on public.links;
create policy "anon read links" on public.links
  for select to anon, authenticated using (true);

drop policy if exists "anon read profile" on public.profile;
create policy "anon read profile" on public.profile
  for select to anon, authenticated using (true);

-- 5. Chỉ user ĐÃ ĐĂNG NHẬP mới được thêm/sửa/xoá links + profile
drop policy if exists "auth manage links" on public.links;
create policy "auth manage links" on public.links
  for all to authenticated using (true) with check (true);

drop policy if exists "auth manage profile" on public.profile;
create policy "auth manage profile" on public.profile
  for all to authenticated using (true) with check (true);

-- 6. Cho user đăng nhập ĐỌC bảng clicks để xem thống kê
drop policy if exists "auth read clicks" on public.clicks;
create policy "auth read clicks" on public.clicks
  for select to authenticated using (true);

-- 7. View đếm click theo từng link (tiện cho trang admin)
create or replace view public.click_stats as
  select link_id, title, count(*)::int as clicks, max(created_at) as last_click
  from public.clicks
  group by link_id, title;


-- ====== BỔ SUNG: ĐẾM LƯỢT XEM TRANG (VIEWS) ======

-- 8. Bảng lưu mỗi lượt mở trang
create table if not exists public.views (
  id bigint generated always as identity primary key,
  created_at timestamptz default now()
);

alter table public.views enable row level security;

-- Khách (anon) được GHI 1 view khi mở trang
drop policy if exists "anon insert views" on public.views;
create policy "anon insert views" on public.views
  for insert to anon with check (true);

-- User đăng nhập được ĐỌC views để xem thống kê
drop policy if exists "auth read views" on public.views;
create policy "auth read views" on public.views
  for select to authenticated using (true);
