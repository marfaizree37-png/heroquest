import { useEffect } from 'react'

const CSS = `
.ks-wrap { min-height:100vh; background:var(--bg); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px; }
.ks-logo { font-size:17px; font-weight:800; color:var(--t1); letter-spacing:-.3px; margin-bottom:8px; }
.ks-logo span { color:var(--gold); }
.ks-sub { font-size:13px; color:var(--t2); font-weight:500; margin-bottom:40px; }
.ks-list { display:flex; flex-direction:column; gap:10px; width:100%; max-width:320px; }
.ks-card { background:var(--s2); border:1.5px solid var(--border); border-radius:var(--r-lg); padding:16px 20px; display:flex; align-items:center; gap:16px; cursor:pointer; transition:all .18s; }
.ks-card:active { transform:scale(.97); }
.ks-card:hover { border-color:var(--gold); background:var(--s3); }
.ks-av { font-size:36px; }
.ks-info { flex:1; }
.ks-name { font-size:16px; font-weight:700; color:var(--t1); }
.ks-pts { font-size:12px; color:var(--gold); font-weight:600; margin-top:2px; }
.ks-arrow { color:var(--t3); font-size:18px; }
.ks-parent-btn { margin-top:32px; background:none; border:none; color:var(--t3); font-size:12px; font-weight:600; cursor:pointer; font-family:var(--f); padding:8px; letter-spacing:.2px; }
`

export default function KidSelect({ kids, onSelect, onParentAccess }) {
  useEffect(() => {
    if (!document.getElementById('ks-css')) {
      const s = document.createElement('style')
      s.id = 'ks-css'
      s.textContent = CSS
      document.head.appendChild(s)
    }
  }, [])

  return (
    <div className="ks-wrap">
      <div className="ks-logo">Kid<span>Quest</span> ✨</div>
      <div className="ks-sub">Who's using the app?</div>

      <div className="ks-list">
        {kids.map(k => (
          <div key={k.id} className="ks-card" onClick={() => onSelect(k)}>
            <div className="ks-av">{k.avatar}</div>
            <div className="ks-info">
              <div className="ks-name">{k.name}</div>
              <div className="ks-pts">{k.points} pts · Level {k.level}</div>
            </div>
            <div className="ks-arrow">›</div>
          </div>
        ))}
      </div>

      <button className="ks-parent-btn" onClick={onParentAccess}>
        🔒 Parent access
      </button>
    </div>
  )
}
