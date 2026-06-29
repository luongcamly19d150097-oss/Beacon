# Trang Beacon affiliate của Cẩm Ly

Trang gom link sản phẩm affiliate, có đếm click từng link qua Supabase.
Stack: React + Vite + Supabase + Vercel.

---

## A. Chạy thử trên máy (5 phút)

```bash
# Mở Terminal, cd vào đúng thư mục project trước (nhớ kiểm tra dòng prompt!)
cd đường/dẫn/tới/beacon

npm install
cp .env.example .env     # rồi mở .env điền 2 giá trị Supabase ở bước B
npm run dev
```

Mở link localhost hiện ra để xem.

---

## B. Tạo Supabase (1 lần)

1. Vào supabase.com → tạo project mới (hoặc dùng project có sẵn).
2. Vào **SQL Editor → New query** → dán toàn bộ nội dung file `supabase_setup.sql` → **Run**.
3. Vào **Project Settings → API**, copy:
   - Project URL → dán vào `VITE_SUPABASE_URL`
   - anon public key → dán vào `VITE_SUPABASE_ANON_KEY`
   (điền vào file `.env`)

---

## C. Sửa nội dung (chỉ sửa 1 file: `src/data.js`)

- `profile`: tên, ảnh đại diện, bio
- `socials`: link TikTok / Instagram / Shopee
- `links`: từng sản phẩm
  - **url phải là link affiliate có tracking** (Shopee/TikTok Affiliate), KHÔNG dùng link gốc
  - `id`: mã ngắn không dấu, KHÔNG trùng nhau (dùng để đếm click)

Ảnh: có thể dán link ảnh bất kỳ (hoặc up ảnh lên Supabase Storage rồi lấy link).

---

## D. Deploy lên Vercel

1. Push code lên GitHub.
2. Vào vercel.com → New Project → chọn repo này.
3. Mục **Environment Variables**, thêm 2 biến:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. Vercel cho link dạng `ten-app.vercel.app`.
5. (Tùy chọn) Gắn **domain riêng**: mua domain → Vercel → Settings → Domains.

Link cuối cùng → bỏ vào **bio TikTok / Instagram**.

---

## E. Xem link nào nhiều click

Vào Supabase → SQL Editor, chạy:

```sql
select link_id, title, count(*) as clicks
from public.clicks
group by link_id, title
order by clicks desc;
```

Link nào click cao = sản phẩm khách thích → đẩy mạnh review.
