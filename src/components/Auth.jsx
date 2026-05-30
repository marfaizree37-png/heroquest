import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Toast from './Toast'

export default function Auth({ showToast, toast }) {
  const [tab, setTab]         = useState('signin')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]       = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function handleSignIn(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoading(false)
  }

  async function handleSignUp(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name } },
    })
    if (error) setError(error.message)
    else setError('Check your email to confirm your account, then sign in.')
    setLoading(false)
  }

  return (
    <div className="auth-wrap">
      {toast && <Toast msg={toast.msg} type={toast.type} />}
      <div className="auth-box">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>✨</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--t1)', letterSpacing: '-.5px' }}>
            Kid<span style={{ color: 'var(--gold)' }}>Quest</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 4, fontWeight: 400 }}>
            Raise high-value kids through fun challenges
          </div>
        </div>

        <div className="auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <button className={`auth-tab${tab === 'signin' ? ' on' : ''}`} onClick={() => { setTab('signin'); setError('') }}>Sign In</button>
            <button className={`auth-tab${tab === 'signup' ? ' on' : ''}`} onClick={() => { setTab('signup'); setError('') }}>Create Account</button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          {tab === 'signin' ? (
            <form onSubmit={handleSignIn}>
              <div className="field-group" style={{ marginBottom: 12 }}>
                <div className="field-label">Email</div>
                <input className="fi" type="email" placeholder="you@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div className="field-group" style={{ marginBottom: 20 }}>
                <div className="field-label">Password</div>
                <input className="fi" type="password" placeholder="Your password" value={password}
                  onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
              </div>
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp}>
              <div className="field-group" style={{ marginBottom: 12 }}>
                <div className="field-label">Your Name</div>
                <input className="fi" type="text" placeholder="e.g. Sarah" value={name}
                  onChange={e => setName(e.target.value)} required />
              </div>
              <div className="field-group" style={{ marginBottom: 12 }}>
                <div className="field-label">Email</div>
                <input className="fi" type="email" placeholder="you@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} required autoComplete="email" />
              </div>
              <div className="field-group" style={{ marginBottom: 20 }}>
                <div className="field-label">Password</div>
                <input className="fi" type="password" placeholder="Min. 6 characters" value={password}
                  onChange={e => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
              </div>
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--t3)', fontWeight: 400 }}>
          Parent accounts only · Kids don't need a login
        </div>
      </div>
    </div>
  )
}
