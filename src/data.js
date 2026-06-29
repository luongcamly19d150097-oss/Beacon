// ====== CHỈNH SỬA Ở ĐÂY ======
// Thông tin trang của chị
export const profile = {
  name: 'Cẩm Ly',
  avatar: 'https://via.placeholder.com/200', // dán link ảnh đại diện của chị
  bio: 'Săn deal mỗi ngày 🛒 | Link sản phẩm bên dưới 👇',
}

// Mạng xã hội (để trống '' nếu không dùng)
export const socials = [
  { label: 'TikTok', url: 'https://tiktok.com/@camly', icon: '🎵' },
  { label: 'Instagram', url: 'https://instagram.com/camly', icon: '📷' },
  { label: 'Shopee', url: 'https://shopee.vn/camly', icon: '🛍️' },
]

// Danh sách link affiliate
// id: mã ngắn không dấu, không trùng nhau (dùng để đếm click)
// LƯU Ý: url phải là link affiliate có tracking (Shopee/TikTok Affiliate), KHÔNG dùng link gốc
export const links = [
  {
    id: 'hoodie-199k',
    title: 'Áo hoodie unisex - 199k',
    subtitle: 'Hot nhất tuần này',
    image: 'https://via.placeholder.com/80',
    url: 'https://shope.ee/your-affiliate-link-1',
  },
  {
    id: 'son-tint',
    title: 'Son tint lì lâu trôi - 89k',
    subtitle: '',
    image: 'https://via.placeholder.com/80',
    url: 'https://shope.ee/your-affiliate-link-2',
  },
  {
    id: 'tui-deo',
    title: 'Túi đeo chéo da PU - 150k',
    subtitle: '',
    image: 'https://via.placeholder.com/80',
    url: 'https://shope.ee/your-affiliate-link-3',
  },
]
