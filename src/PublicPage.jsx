import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function PublicPage() {
  const [profile, setProfile] = useState(null)
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [p, l] = await Promise.all([
        supabase.from('profile').select('*').eq('id', 1).single(),
        supabase.from('links').select('*').order('sort_order', { ascending: true }),
      ])
      if (p.data) setProfile(p.data)
      if (l.data) setLinks(l.data)
      setLoading(false)
      // Ghi 1 lượt xem trang (không chặn hiển thị nếu lỗi)
      supabase.from('views').insert({}).then(() => {}, () => {})
    }
    load()
  }, [])

  async function handleClick(link) {
    try {
      await supabase.from('clicks').insert({ link_id: link.id, title: link.title })
    } catch (e) { console.error(e) }
    window.open(link.url, '_blank', 'noopener')
  }

  if (loading) return <div className="page"><div className="card">Đang tải...</div></div>

  const socials = profile ? [
    { url: profile.tiktok, icon: '🎵' },
    { url: profile.instagram, icon: '📷' },
    { url: profile.shopee, icon: '🛍️' },
  ].filter(s => s.url) : []

  return (
    <div className="page">
      <div className="card">
        {profile?.avatar && <img className="avatar" src={profile.avatar} alt={profile.name} />}
        <h1 className="name">{profile?.name}</h1>
        <p className="bio">{profile?.bio}</p>

        <div className="socials">
          {socials.map((s, i) => (
            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="social">
              <span>{s.icon}</span>
            </a>
          ))}
        </div>

        <div className="links">
          {links.map(link => (
            <button key={link.id} className="link" onClick={() => handleClick(link)}>
              {link.image && <img className="thumb" src={link.image} alt="" />}
              <span className="link-text">
                <span className="link-title">{link.title}</span>
                {link.subtitle && <span className="link-sub">{link.subtitle}</span>}
              </span>
              <span className="arrow">→</span>
            </button>
          ))}
          {links.length === 0 && <p className="bio">Chưa có link nào. Vào /admin để thêm.</p>}
        </div>

        <p className="footer">© {new Date().getFullYear()} {profile?.name}</p>
      </div>
    </div>
  )
}
