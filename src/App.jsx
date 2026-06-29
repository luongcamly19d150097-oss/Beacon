import { profile, socials, links } from './data'
import { supabase } from './supabase'

export default function App() {
  async function handleClick(link) {
    try {
      await supabase.from('clicks').insert({ link_id: link.id, title: link.title })
    } catch (e) {
      console.error('track error', e)
    }
    window.open(link.url, '_blank', 'noopener')
  }

  return (
    <div className="page">
      <div className="card">
        <img className="avatar" src={profile.avatar} alt={profile.name} />
        <h1 className="name">{profile.name}</h1>
        <p className="bio">{profile.bio}</p>

        <div className="socials">
          {socials.filter(s => s.url).map(s => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
               className="social" title={s.label}>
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
        </div>

        <p className="footer">© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </div>
  )
}
