import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { TikTokIcon, InstagramIcon, ShopeeIcon } from './SocialIcons'

export default function PublicPage() {
  const [profile, setProfile] = useState(null)
  const [groups, setGroups] = useState([])
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [p, g, l] = await Promise.all([
        supabase.from('profile').select('*').eq('id', 1).single(),
        supabase.from('groups').select('*').order('sort_order', { ascending: true }),
        supabase.from('links').select('*').order('sort_order', { ascending: true }),
      ])
      if (p.data) setProfile(p.data)
      if (g.data) setGroups(g.data)
      if (l.data) setLinks(l.data)
      setLoading(false)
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
    { url: profile.tiktok, Icon: TikTokIcon, cls: 'tiktok' },
    { url: profile.instagram, Icon: InstagramIcon, cls: 'instagram' },
    { url: profile.shopee, Icon: ShopeeIcon, cls: 'shopee' },
  ].filter(s => s.url) : []

  // Gom link theo nhóm (giữ thứ tự nhóm); link không nhóm xếp cuối
  const sections = []
  groups.forEach(g => {
    const items = links.filter(l => l.group_id === g.id)
    if (items.length) sections.push({ name: g.name, items })
  })
  const ungrouped = links.filter(l => !l.group_id || !groups.find(g => g.id === l.group_id))
  if (ungrouped.length) sections.push({ name: groups.length ? '' : null, items: ungrouped })

  function LinkBtn({ link }) {
    return (
      <button className="link" onClick={() => handleClick(link)}>
        {link.image && <img className="thumb" src={link.image} alt="" />}
        <span className="link-text">
          <span className="link-title">{link.title}</span>
          {link.subtitle && <span className="link-sub">{link.subtitle}</span>}
        </span>
        <span className="arrow">→</span>
      </button>
    )
  }

  return (
    <div className="page">
      <div className="card">
        {profile?.avatar && <img className="avatar" src={profile.avatar} alt={profile.name} />}
        <h1 className="name">{profile?.name}</h1>
        <p className="bio">{profile?.bio}</p>

        <div className="socials">
          {socials.map((s, i) => (
            <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
               className={`social ${s.cls}`}>
              <s.Icon />
            </a>
          ))}
        </div>

        <div className="links">
          {sections.map((sec, i) => (
            <div key={i} className="section">
              {sec.name ? <h2 className="section-title">{sec.name}</h2> : null}
              {sec.items.map(link => <LinkBtn key={link.id} link={link} />)}
            </div>
          ))}
          {links.length === 0 && <p className="bio">Chưa có link nào. Vào /admin để thêm.</p>}
        </div>

        <p className="footer">© {new Date().getFullYear()} {profile?.name}</p>
      </div>
    </div>
  )
}
