import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ParentPinUnlock({ email, onSuccess, onBack }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleUnlock(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError('Wrong password. Try again.'); setLoading(false) }
    else onSuccess()
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 340 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🔒</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--t1)', letterSpacing: '-.4px' }}>Parent Access</div>
          <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 6, fontWeight: 400 }}>
            Enter your account password to unlock
          </div>
        </div>

        {error && (
          <div style={{
            background: 'var(--red-soft)', border: '1px solid rgba(239,68,68,.2)',
            borderRadius: 'var(--r-sm)', padding: '10px 14px', marginBottom: 16,
            fontSize: 13, color: 'var(--red)', textAlign: 'center', fontWeight: 500,
          }}>{error}</div>
        )}

        <form onSubmit={handleUnlock}>
          <div className="field-group" style={{ marginBottom: 16 }}>
            <div className="field-label">Password</div>
            <input className="fi" type="password" placeholder="Your account password"
              value={password} onChange={e => setPassword(e.target.value)}
              required autoFocus autoComplete="current-password" />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Unlocking...' : 'Unlock Parent View'}
          </button>
        </form>

        <button onClick={onBack} style={{
          display: 'block', width: '100%', marginTop: 14, background: 'none',
          border: 'none', color: 'var(--t3)', fontSize: 13, fontWeight: 600,
          cursor: 'pointer', fontFamily: 'var(--f)', padding: 8, textAlign: 'center',
        }}>← Back</button>
      </div>
    </div>
  )
}
