-- Chạy đoạn này trong Supabase: SQL Editor → New query → Run

-- 1. Bảng lưu mỗi lượt click
create table if not exists public.clicks (
  id bigint generated always as identity primary key,
  link_id text not null,
  title text,
  created_at timestamptz default now()
);

-- 2. Bật RLS
alter table public.clicks enable row level security;

-- 3. Cho phép khách (anon) GHI click, KHÔNG cho đọc
--    (chị đọc thống kê bằng quyền admin trong dashboard Supabase)
create policy "anon can insert clicks"
  on public.clicks for insert
  to anon
  with check (true);


-- ====== XEM THỐNG KÊ ======
-- Tổng click mỗi link:
--   select link_id, title, count(*) as clicks
--   from public.clicks group by link_id, title order by clicks desc;

-- Click hôm nay:
--   select link_id, count(*) from public.clicks
--   where created_at >= current_date group by link_id order by 2 desc;
