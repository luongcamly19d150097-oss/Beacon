import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function AdminPage() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMsg, setAuthMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  async function login() {
    setAuthMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setAuthMsg('Sai email hoặc mật khẩu: ' + error.message)
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  if (!session) {
    return (
      <div className="page">
        <div className="card admin">
          <h1 className="name">Đăng nhập Admin</h1>
          <input className="inp" placeholder="Email" value={email}
                 onChange={e => setEmail(e.target.value)} />
          <input className="inp" type="password" placeholder="Mật khẩu" value={password}
                 onChange={e => setPassword(e.target.value)} />
          <button className="btn" onClick={login}>Đăng nhập</button>
          {authMsg && <p className="err">{authMsg}</p>}
        </div>
      </div>
    )
  }

  return <Dashboard onLogout={logout} email={session.user.email} />
}

function Dashboard({ onLogout, email }) {
  const [profile, setProfile] = useState(null)
  const [links, setLinks] = useState([])
  const [stats, setStats] = useState({})
  const [totalViews, setTotalViews] = useState(0)
  const [editing, setEditing] = useState(null) // link being edited (or 'new')
  const [tab, setTab] = useState('links')

  async function loadAll() {
    const [p, l, s, v] = await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).single(),
      supabase.from('links').select('*').order('sort_order', { ascending: true }),
      supabase.from('click_stats').select('*'),
      supabase.from('views').select('id', { count: 'exact', head: true }),
    ])
    if (p.data) setProfile(p.data)
    if (l.data) setLinks(l.data)
    if (s.data) {
      const map = {}
      s.data.forEach(r => { map[r.link_id] = r.clicks })
      setStats(map)
    }
    if (typeof v.count === 'number') setTotalViews(v.count)
  }
  useEffect(() => { loadAll() }, [])

  async function saveLink(link) {
    if (link.id) {
      await supabase.from('links').update({
        title: link.title, subtitle: link.subtitle, image: link.image, url: link.url,
      }).eq('id', link.id)
    } else {
      const maxOrder = links.reduce((m, x) => Math.max(m, x.sort_order || 0), 0)
      await supabase.from('links').insert({
        title: link.title, subtitle: link.subtitle, image: link.image, url: link.url,
        sort_order: maxOrder + 1,
      })
    }
    setEditing(null)
    loadAll()
  }

  async function delLink(id) {
    if (!confirm('Xoá link này?')) return
    await supabase.from('links').delete().eq('id', id)
    loadAll()
  }

  async function move(link, dir) {
    const idx = links.findIndex(l => l.id === link.id)
    const swap = links[idx + dir]
    if (!swap) return
    await supabase.from('links').update({ sort_order: swap.sort_order }).eq('id', link.id)
    await supabase.from('links').update({ sort_order: link.sort_order }).eq('id', swap.id)
    loadAll()
  }

  async function saveProfile() {
    await supabase.from('profile').update({
      name: profile.name, avatar: profile.avatar, bio: profile.bio,
      tiktok: profile.tiktok, instagram: profile.instagram, shopee: profile.shopee,
    }).eq('id', 1)
    alert('Đã lưu thông tin trang!')
  }

  return (
    <div className="page">
      <div className="card admin wide">
        <div className="topbar">
          <h1 className="name">Quản lý Beacon</h1>
          <div>
            <span className="muted">{email}</span>
            <button className="btn-ghost" onClick={onLogout}>Đăng xuất</button>
          </div>
        </div>

        <div className="tabs">
          <button className={tab==='links'?'tab on':'tab'} onClick={()=>setTab('links')}>Links</button>
          <button className={tab==='profile'?'tab on':'tab'} onClick={()=>setTab('profile')}>Trang</button>
          <button className={tab==='stats'?'tab on':'tab'} onClick={()=>setTab('stats')}>Thống kê</button>
        </div>

        {tab === 'links' && (
          <div>
            <button className="btn" onClick={() => setEditing({ title:'', subtitle:'', image:'', url:'' })}>
              + Thêm link
            </button>
            {links.map((link, i) => (
              <div key={link.id} className="row">
                {link.image && <img className="thumb" src={link.image} alt="" />}
                <div className="row-text">
                  <b>{link.title}</b>
                  <span className="muted">{stats[link.id] || 0} click</span>
                </div>
                <button className="mini" onClick={()=>move(link,-1)} disabled={i===0}>↑</button>
                <button className="mini" onClick={()=>move(link,1)} disabled={i===links.length-1}>↓</button>
                <button className="mini" onClick={()=>setEditing(link)}>Sửa</button>
                <button className="mini del" onClick={()=>delLink(link.id)}>Xoá</button>
              </div>
            ))}
            {editing && (
              <LinkForm link={editing} onSave={saveLink} onCancel={()=>setEditing(null)} />
            )}
          </div>
        )}

        {tab === 'profile' && profile && (
          <div className="form">
            <label>Tên</label>
            <input className="inp" value={profile.name||''} onChange={e=>setProfile({...profile,name:e.target.value})} />
            <label>Link ảnh đại diện</label>
            <input className="inp" value={profile.avatar||''} onChange={e=>setProfile({...profile,avatar:e.target.value})} />
            <label>Bio</label>
            <input className="inp" value={profile.bio||''} onChange={e=>setProfile({...profile,bio:e.target.value})} />
            <label>TikTok URL</label>
            <input className="inp" value={profile.tiktok||''} onChange={e=>setProfile({...profile,tiktok:e.target.value})} />
            <label>Instagram URL</label>
            <input className="inp" value={profile.instagram||''} onChange={e=>setProfile({...profile,instagram:e.target.value})} />
            <label>Shopee URL</label>
            <input className="inp" value={profile.shopee||''} onChange={e=>setProfile({...profile,shopee:e.target.value})} />
            <button className="btn" onClick={saveProfile}>Lưu trang</button>
          </div>
        )}

        {tab === 'stats' && (
          <div>
            {(() => {
              const totalClicks = Object.values(stats).reduce((a,b)=>a+b,0)
              const rate = totalViews > 0 ? ((totalClicks/totalViews)*100).toFixed(1) : '0.0'
              return (
                <div className="overview">
                  <div className="ov-card"><span className="ov-label">Lượt xem</span><span className="ov-num">{totalViews}</span></div>
                  <div className="ov-card"><span className="ov-label">Lượt click</span><span className="ov-num">{totalClicks}</span></div>
                  <div className="ov-card"><span className="ov-label">Tỷ lệ click</span><span className="ov-num">{rate}%</span></div>
                </div>
              )
            })()}
            <h3 className="muted">Click từng link</h3>
            {links.map(link => (
              <div key={link.id} className="row">
                <div className="row-text"><b>{link.title}</b></div>
                <span className="badge">{stats[link.id] || 0}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function LinkForm({ link, onSave, onCancel }) {
  const [f, setF] = useState(link)
  return (
    <div className="form box">
      <label>Tên sản phẩm + giá</label>
      <input className="inp" value={f.title} onChange={e=>setF({...f,title:e.target.value})} />
      <label>Nhãn phụ (vd: Hot nhất tuần này) — để trống nếu không</label>
      <input className="inp" value={f.subtitle||''} onChange={e=>setF({...f,subtitle:e.target.value})} />
      <label>Link ảnh sản phẩm</label>
      <input className="inp" value={f.image||''} onChange={e=>setF({...f,image:e.target.value})} />
      <label>Link affiliate (có tracking)</label>
      <input className="inp" value={f.url} onChange={e=>setF({...f,url:e.target.value})} />
      <div>
        <button className="btn" onClick={()=>onSave(f)} disabled={!f.title||!f.url}>Lưu</button>
        <button className="btn-ghost" onClick={onCancel}>Huỷ</button>
      </div>
    </div>
  )
}
