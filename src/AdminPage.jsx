import { useEffect, useState, useRef } from 'react'
import { supabase, uploadImage } from './supabase'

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
  async function logout() { await supabase.auth.signOut() }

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
  const [groups, setGroups] = useState([])
  const [links, setLinks] = useState([])
  const [stats, setStats] = useState({})
  const [byDay, setByDay] = useState([])
  const [totalViews, setTotalViews] = useState(0)
  const [editing, setEditing] = useState(null)
  const [tab, setTab] = useState('links')

  async function loadAll() {
    const [p, g, l, s, d, v] = await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).single(),
      supabase.from('groups').select('*').order('sort_order', { ascending: true }),
      supabase.from('links').select('*').order('sort_order', { ascending: true }),
      supabase.from('click_stats').select('*'),
      supabase.from('clicks_by_day').select('*'),
      supabase.from('views').select('id', { count: 'exact', head: true }),
    ])
    if (p.data) setProfile(p.data)
    if (g.data) setGroups(g.data)
    if (l.data) setLinks(l.data)
    if (s.data) {
      const map = {}
      s.data.forEach(r => { map[r.link_id] = r.clicks })
      setStats(map)
    }
    if (d.data) setByDay(d.data)
    if (typeof v.count === 'number') setTotalViews(v.count)
  }
  useEffect(() => { loadAll() }, [])

  async function saveLink(link) {
    if (link.id) {
      await supabase.from('links').update({
        title: link.title, subtitle: link.subtitle, image: link.image,
        url: link.url, group_id: link.group_id || null,
      }).eq('id', link.id)
    } else {
      const maxOrder = links.reduce((m, x) => Math.max(m, x.sort_order || 0), 0)
      await supabase.from('links').insert({
        title: link.title, subtitle: link.subtitle, image: link.image,
        url: link.url, group_id: link.group_id || null, sort_order: maxOrder + 1,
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

  async function addGroup(name) {
    const maxOrder = groups.reduce((m, x) => Math.max(m, x.sort_order || 0), 0)
    await supabase.from('groups').insert({ name, sort_order: maxOrder + 1 })
    loadAll()
  }
  async function renameGroup(id, name) {
    await supabase.from('groups').update({ name }).eq('id', id)
    loadAll()
  }
  async function delGroup(id) {
    if (!confirm('Xoá nhóm này? (Link trong nhóm sẽ chuyển về "Chưa phân nhóm")')) return
    await supabase.from('groups').delete().eq('id', id)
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
          <button className={tab==='groups'?'tab on':'tab'} onClick={()=>setTab('groups')}>Nhóm</button>
          <button className={tab==='profile'?'tab on':'tab'} onClick={()=>setTab('profile')}>Trang</button>
          <button className={tab==='stats'?'tab on':'tab'} onClick={()=>setTab('stats')}>Thống kê</button>
        </div>

        {tab === 'links' && (
          <LinksTab links={links} groups={groups} stats={stats} editing={editing}
            setEditing={setEditing} saveLink={saveLink} delLink={delLink} move={move} />
        )}
        {tab === 'groups' && (
          <GroupsTab groups={groups} links={links}
            addGroup={addGroup} renameGroup={renameGroup} delGroup={delGroup} />
        )}
        {tab === 'profile' && profile && (
          <ProfileTab profile={profile} setProfile={setProfile} saveProfile={saveProfile} />
        )}
        {tab === 'stats' && (
          <StatsTab links={links} groups={groups} stats={stats} byDay={byDay} totalViews={totalViews} />
        )}
      </div>
    </div>
  )
}

function LinksTab({ links, groups, stats, editing, setEditing, saveLink, delLink, move }) {
  const groupName = id => groups.find(g => g.id === id)?.name || 'Chưa phân nhóm'
  return (
    <div>
      <button className="btn" onClick={() => setEditing({ title:'', subtitle:'', image:'', url:'', group_id:'' })}>
        + Thêm link
      </button>
      {links.map((link, i) => (
        <div key={link.id} className="row">
          {link.image && <img className="thumb" src={link.image} alt="" />}
          <div className="row-text">
            <b>{link.title}</b>
            <span className="muted">{groupName(link.group_id)} · {stats[link.id] || 0} click</span>
          </div>
          <button className="mini" onClick={()=>move(link,-1)} disabled={i===0}>↑</button>
          <button className="mini" onClick={()=>move(link,1)} disabled={i===links.length-1}>↓</button>
          <button className="mini" onClick={()=>setEditing(link)}>Sửa</button>
          <button className="mini del" onClick={()=>delLink(link.id)}>Xoá</button>
        </div>
      ))}
      {editing && (
        <LinkForm link={editing} groups={groups} onSave={saveLink} onCancel={()=>setEditing(null)} />
      )}
    </div>
  )
}

function LinkForm({ link, groups, onSave, onCancel }) {
  const [f, setF] = useState(link)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()

  async function pickImage(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setF({ ...f, image: url })
    } catch (err) {
      alert('Lỗi upload ảnh: ' + err.message)
    }
    setUploading(false)
  }

  return (
    <div className="form box">
      <label>Tên sản phẩm + giá</label>
      <input className="inp" value={f.title} onChange={e=>setF({...f,title:e.target.value})} />
      <label>Nhãn phụ (vd: Hot nhất tuần này) — để trống nếu không</label>
      <input className="inp" value={f.subtitle||''} onChange={e=>setF({...f,subtitle:e.target.value})} />
      <label>Nhóm</label>
      <select className="inp" value={f.group_id||''} onChange={e=>setF({...f,group_id:e.target.value})}>
        <option value="">Chưa phân nhóm</option>
        {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <label>Ảnh sản phẩm</label>
      <div className="img-row">
        {f.image && <img className="thumb" src={f.image} alt="" />}
        <button className="btn-ghost" onClick={()=>fileRef.current.click()} disabled={uploading}>
          {uploading ? 'Đang tải...' : (f.image ? 'Đổi ảnh' : 'Tải ảnh lên')}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
      </div>
      <label>Hoặc dán link ảnh</label>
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

function GroupsTab({ groups, links, addGroup, renameGroup, delGroup }) {
  const [newName, setNewName] = useState('')
  const count = id => links.filter(l => l.group_id === id).length
  return (
    <div>
      <div className="img-row">
        <input className="inp" placeholder="Tên nhóm mới (vd: Shopee, Mỹ phẩm...)" value={newName}
               onChange={e=>setNewName(e.target.value)} style={{marginBottom:0}} />
        <button className="btn" onClick={()=>{ if(newName.trim()){addGroup(newName.trim());setNewName('')} }}>Thêm</button>
      </div>
      <div style={{marginTop:14}}>
        {groups.map(g => (
          <div key={g.id} className="row">
            <input className="inp" defaultValue={g.name} style={{marginBottom:0,flex:1}}
                   onBlur={e=>{ if(e.target.value.trim() && e.target.value!==g.name) renameGroup(g.id, e.target.value.trim()) }} />
            <span className="muted">{count(g.id)} link</span>
            <button className="mini del" onClick={()=>delGroup(g.id)}>Xoá</button>
          </div>
        ))}
        {groups.length===0 && <p className="muted">Chưa có nhóm nào. Thêm nhóm để gom link theo chủ đề/nền tảng.</p>}
      </div>
    </div>
  )
}

function ProfileTab({ profile, setProfile, saveProfile }) {
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()
  async function pickAvatar(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setProfile({ ...profile, avatar: url })
    } catch (err) { alert('Lỗi upload: ' + err.message) }
    setUploading(false)
  }
  return (
    <div className="form">
      <label>Tên</label>
      <input className="inp" value={profile.name||''} onChange={e=>setProfile({...profile,name:e.target.value})} />
      <label>Ảnh đại diện</label>
      <div className="img-row">
        {profile.avatar && <img className="avatar-sm" src={profile.avatar} alt="" />}
        <button className="btn-ghost" onClick={()=>fileRef.current.click()} disabled={uploading}>
          {uploading ? 'Đang tải...' : 'Tải ảnh lên'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAvatar} />
      </div>
      <label>Hoặc dán link ảnh đại diện</label>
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
  )
}

function StatsTab({ links, groups, stats, byDay, totalViews }) {
  const totalClicks = Object.values(stats).reduce((a,b)=>a+b,0)
  const rate = totalViews > 0 ? ((totalClicks/totalViews)*100).toFixed(1) : '0.0'

  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0,10)
    const found = byDay.find(x => x.day === key)
    days.push({ label: `${d.getDate()}/${d.getMonth()+1}`, clicks: found ? found.clicks : 0 })
  }
  const maxDay = Math.max(1, ...days.map(d => d.clicks))

  const ranking = [...links].map(l => ({ ...l, c: stats[l.id]||0 }))
    .sort((a,b) => b.c - a.c).filter(l => l.c > 0)

  const byGroup = groups.map(g => ({
    name: g.name,
    clicks: links.filter(l => l.group_id === g.id).reduce((s,l)=>s+(stats[l.id]||0),0),
  }))
  const ungrouped = links.filter(l => !l.group_id).reduce((s,l)=>s+(stats[l.id]||0),0)
  if (ungrouped > 0) byGroup.push({ name: 'Chưa phân nhóm', clicks: ungrouped })

  return (
    <div>
      <div className="overview">
        <div className="ov-card"><span className="ov-label">Lượt xem</span><span className="ov-num">{totalViews}</span></div>
        <div className="ov-card"><span className="ov-label">Lượt click</span><span className="ov-num">{totalClicks}</span></div>
        <div className="ov-card"><span className="ov-label">Tỷ lệ click</span><span className="ov-num">{rate}%</span></div>
      </div>

      <h3 className="muted">Click 7 ngày gần nhất</h3>
      <div className="chart">
        {days.map((d,i) => (
          <div key={i} className="bar-col">
            <div className="bar-val">{d.clicks || ''}</div>
            <div className="bar" style={{height: `${(d.clicks/maxDay)*100}%`}}></div>
            <div className="bar-label">{d.label}</div>
          </div>
        ))}
      </div>

      <h3 className="muted">Xếp hạng sản phẩm nhiều click</h3>
      {ranking.length === 0 && <p className="muted">Chưa có click nào.</p>}
      {ranking.map((l, i) => (
        <div key={l.id} className="row">
          <span className="rank">#{i+1}</span>
          <div className="row-text"><b>{l.title}</b></div>
          <span className="badge">{l.c}</span>
        </div>
      ))}

      {byGroup.length > 0 && (
        <>
          <h3 className="muted">Click theo nhóm</h3>
          {byGroup.map((g,i) => (
            <div key={i} className="row">
              <div className="row-text"><b>{g.name}</b></div>
              <span className="badge">{g.clicks}</span>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
