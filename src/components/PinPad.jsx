import { useState, useEffect } from 'react'

/* ─── styles injected once ─── */
const PIN_CSS = `
.pin-wrap { min-height:100vh; background:var(--bg); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px; }
.pin-avatar { font-size:56px; margin-bottom:12px; }
.pin-name { font-size:22px; font-weight:800; color:var(--t1); letter-spacing:-.4px; margin-bottom:4px; }
.pin-hint { font-size:13px; color:var(--t2); font-weight:500; margin-bottom:36px; }
.pin-dots { display:flex; gap:14px; margin-bottom:36px; }
.pin-dot { width:16px; height:16px; border-radius:50%; border:2px solid var(--border-med); transition:all .15s; }
.pin-dot.filled { background:var(--gold); border-color:var(--gold); }
.pin-dot.error { background:var(--red); border-color:var(--red); animation:shake .3s ease; }
@keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
.pin-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; width:100%; max-width:280px; }
.pin-key { background:var(--s2); border:1px solid var(--border); border-radius:var(--r-lg); padding:18px 10px; font-size:22px; font-weight:700; color:var(--t1); cursor:pointer; text-align:center; transition:all .15s; font-family:var(--f); user-select:none; }
.pin-key:active { background:var(--s3); transform:scale(.94); }
.pin-key.empty { background:transparent; border-color:transparent; cursor:default; }
.pin-key.del { font-size:18px; color:var(--t2); }
.pin-back { margin-top:28px; background:none; border:none; color:var(--t3); font-size:13px; font-weight:600; cursor:pointer; font-family:var(--f); padding:8px; }
`

export default function PinPad({ kid, onSuccess, onBack, backLabel = 'Back' }) {
  const [pin, setPin]     = useState('')
  const [error, setError] = useState(false)

  // inject CSS once
  useEffect(() => {
    if (!document.getElementById('pin-css')) {
      const s = document.createElement('style')
      s.id = 'pin-css'
      s.textContent = PIN_CSS
      document.head.appendChild(s)
    }
  }, [])

  // check when 4 digits entered
  useEffect(() => {
    if (pin.length !== 4) return
    if (pin === kid.pin) {
      onSuccess()
    } else {
      setError(true)
      setTimeout(() => { setPin(''); setError(false) }, 700)
    }
  }, [pin])

  function press(val) {
    if (error) return
    if (val === 'del') { setPin(p => p.slice(0, -1)); return }
    if (pin.length >= 4) return
    setPin(p => p + val)
  }

  const keys = ['1','2','3','4','5','6','7','8','9','','0','del']

  return (
    <div className="pin-wrap">
      <div className="pin-avatar">{kid?.avatar || '👤'}</div>
      <div className="pin-name">Hi, {kid?.name}!</div>
      <div className="pin-hint">Enter your 4-digit PIN</div>

      <div className="pin-dots">
        {[0,1,2,3].map(i => (
          <div key={i} className={`pin-dot${pin.length > i ? (error ? ' error' : ' filled') : ''}`} />
        ))}
      </div>

      <div className="pin-grid">
        {keys.map((k, i) => (
          k === '' ? <div key={i} className="pin-key empty" /> :
          k === 'del' ? (
            <button key={i} className="pin-key del" onClick={() => press('del')}>⌫</button>
          ) : (
            <button key={i} className="pin-key" onClick={() => press(k)}>{k}</button>
          )
        ))}
      </div>

      {onBack && (
        <button className="pin-back" onClick={onBack}>{backLabel}</button>
      )}
    </div>
  )
}
