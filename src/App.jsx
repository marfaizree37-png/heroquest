import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import KidView from './components/KidView'
import ParentView from './components/ParentView'
import Toast from './components/Toast'

const STATIC_REWARDS = [
  { id: 'r1', title: 'Extra Screen Time (1hr)', icon: '📱', points_cost: 100, reward_type: 'privilege' },
  { id: 'r2', title: 'Pizza Night',              icon: '🍕', points_cost: 150, reward_type: 'cheat_meal' },
  { id: 'r3', title: 'Pocket Money ($5)',         icon: '💵', points_cost: 200, reward_type: 'money' },
  { id: 'r4', title: 'Choose Dinner Tonight',    icon: '🍜', points_cost: 80,  reward_type: 'privilege' },
  { id: 'r5', title: 'Sleepover Permission',     icon: '🌙', points_cost: 300, reward_type: 'privilege' },
  { id: 'r6', title: 'New Book / Comic',         icon: '📗', points_cost: 250, reward_type: 'gift' },
  { id: 'r7', title: 'Toy or Game Choice',       icon: '🎮', points_cost: 500, reward_type: 'gift' },
  { id: 'r8', title: 'Pocket Money ($10)',        icon: '💵', points_cost: 380, reward_type: 'money' },
]

const STATIC_CAMPAIGNS = [
  { id: 'c1', title: 'Summer Clean-Up Week', emoji: '☀️', desc: 'Complete 5 chore tasks to earn a bonus 50 pts.', progress: 3, goal: 5, bonus: 50, color: '#F97316', ends: 'Jun 1' },
  { id: 'c2', title: 'Kindness Marathon',     emoji: '💛', desc: '3 acts of kindness this month earns a mystery reward.', progress: 1, goal: 3, mystery: true, color: '#EAB308', ends: 'May 31' },
]

const STATIC_BADGES = [
  { id: 'b1', title: 'Early Bird',     icon: '🌅', desc: '7-day morning streak',    earned: true },
  { id: 'b2', title: 'Bookworm',       icon: '📚', desc: 'Read 10 days in a row',   earned: true },
  { id: 'b3', title: 'Kindness Hero',  icon: '🦸', desc: '5 acts of kindness',      earned: false },
  { id: 'b4', title: 'Clean Machine',  icon: '✨', desc: 'Clean room 4 weeks',      earned: true },
  { id: 'b5', title: 'Money Saver',    icon: '🐷', desc: 'Save 3 rewards',          earned: false },
  { id: 'b6', title: 'Legend',         icon: '👑', desc: 'Reach level 10',          earned: false },
]

export default function App() {
  const [session, setSession]         = useState(undefined) // undefined = loading
  const [mode, setMode]               = useState('kid')
  const [toast, setToast]             = useState(null)
  const [kids, setKids]               = useState([])
  const [tasks, setTasks]             = useState([])
  const [rewardReqs, setRewardReqs]   = useState([])
  const [pendingApprovals, setPendingApprovals] = useState([])
  const [loading, setLoading]         = useState(false)
  const toastRef = { current: null }

  /* ── AUTH ─────────────────────────────────── */
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  /* ── LOAD DATA when signed in ─────────────── */
  useEffect(() => {
    if (!session) return
    loadAll()
  }, [session])

  async function loadAll() {
    setLoading(true)
    const uid = session.user.id
    const [{ data: kidsData }, { data: tasksData }, { data: reqsData }, { data: approvalsData }] =
      await Promise.all([
        supabase.from('kids').select('*').eq('parent_id', uid).order('created_at'),
        supabase.from('tasks').select('*').eq('parent_id', uid).eq('is_active', true).order('created_at'),
        supabase.from('reward_requests').select('*').eq('parent_id', uid).eq('status', 'pending').order('requested_at', { ascending: false }),
        supabase.from('task_completions').select('*').eq('parent_id', uid).eq('status', 'pending').order('completed_at', { ascending: false }),
      ])
    setKids(kidsData || [])
    setTasks(tasksData || [])
    setRewardReqs(reqsData || [])
    setPendingApprovals(approvalsData || [])
    setLoading(false)
  }

  /* ── TOAST ────────────────────────────────── */
  function showToast(msg, type = 'good') {
    setToast({ msg, type })
    clearTimeout(toastRef.current)
    toastRef.current = setTimeout(() => setToast(null), 2600)
  }

  /* ── SIGN OUT ─────────────────────────────── */
  async function signOut() {
    await supabase.auth.signOut()
    setKids([]); setTasks([]); setRewardReqs([]); setPendingApprovals([])
  }

  /* ── COMPLETE TASK ────────────────────────── */
  async function completeTask(task) {
    const uid = session.user.id
    // optimistic — add completion row as pending
    const tempId = 'tmp_' + Date.now()
    const row = {
      id: tempId, task_id: task.id, kid_id: task.kid_id, parent_id: uid,
      completed_date: new Date().toISOString().split('T')[0],
      completed_at: new Date().toISOString(),
      status: 'pending',
      note: task.title,
      _points: task.points, _icon: task.icon, _title: task.title,
    }
    if (task.task_type === 'regular') {
      // regular tasks auto-approve — just add points
      setKids(prev => prev.map(k => k.id === task.kid_id ? { ...k, points: k.points + task.points } : k))
      const { error } = await supabase.from('task_completions').insert({
        task_id: task.id, kid_id: task.kid_id, parent_id: uid,
        completed_date: new Date().toISOString().split('T')[0],
        status: 'approved', note: task.title,
      })
      if (!error) {
        await supabase.from('kids').update({ points: (kids.find(k => k.id === task.kid_id)?.points || 0) + task.points })
          .eq('id', task.kid_id)
      }
      showToast(`+${task.points} points earned!`)
    } else {
      // special / reward tasks go to parent for approval
      setPendingApprovals(prev => [row, ...prev])
      await supabase.from('task_completions').insert({
        task_id: task.id, kid_id: task.kid_id, parent_id: uid,
        completed_date: new Date().toISOString().split('T')[0],
        status: 'pending', note: task.title,
      })
      showToast('Submitted for parent approval 🔔')
    }
  }

  /* ── APPROVE TASK ─────────────────────────── */
  async function approveTaskCompletion(item, overridePts) {
    const pts = overridePts ?? item._points ?? item.points ?? 0
    const kidId = item.kid_id
    setPendingApprovals(prev => prev.filter(x => x.id !== item.id))
    setKids(prev => prev.map(k => k.id === kidId ? { ...k, points: k.points + pts } : k))
    await Promise.all([
      supabase.from('task_completions').update({ status: 'approved' }).eq('id', item.id),
      supabase.from('kids').update({ points: (kids.find(k => k.id === kidId)?.points || 0) + pts }).eq('id', kidId),
    ])
    showToast(`Approved — +${pts} pts added`)
  }

  async function rejectTaskCompletion(id) {
    setPendingApprovals(prev => prev.filter(x => x.id !== id))
    await supabase.from('task_completions').update({ status: 'rejected' }).eq('id', id)
    showToast('Task rejected', 'bad')
  }

  /* ── REDEEM REQUEST ───────────────────────── */
  async function requestRedeem(reward, kidId) {
    const uid = session.user.id
    const kid = kids.find(k => k.id === kidId)
    if (!kid || kid.points < reward.points_cost) { showToast('Not enough points', 'bad'); return false }
    const newReq = {
      parent_id: uid, kid_id: kidId,
      reward_id: reward.id || reward.id,
      reward_title: reward.title, reward_icon: reward.icon,
      points_cost: reward.points_cost, status: 'pending',
    }
    const { data, error } = await supabase.from('reward_requests').insert(newReq).select().single()
    if (!error && data) {
      setRewardReqs(prev => [data, ...prev])
      showToast('Request sent to parent ✓')
      return true
    }
    return false
  }

  async function approveRedeem(req, overridePts) {
    const pts = overridePts ?? req.points_cost
    const kid = kids.find(k => k.id === req.kid_id)
    if (!kid || kid.points < pts) { showToast('Insufficient points', 'bad'); return }
    setRewardReqs(prev => prev.filter(r => r.id !== req.id))
    setKids(prev => prev.map(k => k.id === req.kid_id ? { ...k, points: k.points - pts } : k))
    await Promise.all([
      supabase.from('reward_requests').update({ status: 'approved', resolved_at: new Date().toISOString() }).eq('id', req.id),
      supabase.from('kids').update({ points: (kid.points - pts) }).eq('id', req.kid_id),
    ])
    showToast(`Reward approved for ${kid.name}`)
  }

  async function rejectRedeem(id) {
    setRewardReqs(prev => prev.filter(r => r.id !== id))
    await supabase.from('reward_requests').update({ status: 'rejected', resolved_at: new Date().toISOString() }).eq('id', id)
    showToast('Request declined', 'bad')
  }

  /* ── ADD KID ──────────────────────────────── */
  async function addKid(form) {
    const uid = session.user.id
    const { data, error } = await supabase.from('kids').insert({
      parent_id: uid, name: form.name, age: Number(form.age),
      avatar: form.avatar, points: 0, level: 1, streak: 0,
    }).select().single()
    if (!error && data) {
      setKids(prev => [...prev, data])
      showToast(`${form.name} added`)
      return true
    }
    showToast('Failed to add kid', 'bad')
    return false
  }

  /* ── ADD TASK ─────────────────────────────── */
  async function addTask(form) {
    const uid = session.user.id
    const { data, error } = await supabase.from('tasks').insert({
      parent_id: uid, kid_id: form.kidId,
      title: form.title, category: form.cat, task_type: form.type,
      points: Number(form.pts), frequency: form.freq, icon: form.icon, is_active: true,
    }).select().single()
    if (!error && data) {
      setTasks(prev => [...prev, data])
      showToast('Task added')
      return true
    }
    showToast('Failed to add task', 'bad')
    return false
  }

  /* ── DEDUCT POINTS ────────────────────────── */
  async function deductPoints(form) {
    const uid = session.user.id
    const kid = kids.find(k => k.id === form.kidId)
    if (!kid) return
    const pts = Number(form.pts)
    const newPts = Math.max(0, kid.points - pts)
    setKids(prev => prev.map(k => k.id === form.kidId ? { ...k, points: newPts } : k))
    await Promise.all([
      supabase.from('deductions').insert({ parent_id: uid, kid_id: form.kidId, reason: form.reason, points: pts }),
      supabase.from('kids').update({ points: newPts }).eq('id', form.kidId),
    ])
    showToast(`−${pts} pts from ${kid.name}`, 'bad')
  }

  /* ── SHARED STATE (pass down) ─────────────── */
  const sharedData = {
    kids, tasks, rewardReqs, pendingApprovals,
    rewards: STATIC_REWARDS,
    campaigns: STATIC_CAMPAIGNS,
    badges: STATIC_BADGES,
    showToast, completeTask,
    approveTaskCompletion, rejectTaskCompletion,
    requestRedeem, approveRedeem, rejectRedeem,
    addKid, addTask, deductPoints,
  }

  /* ── RENDER ───────────────────────────────── */

  // Loading session
  if (session === undefined) {
    return <div className="splash"><div style={{ fontSize: 32, animation: 'toastIn .4s ease' }}>✨</div></div>
  }

  // Not signed in
  if (!session) {
    return <Auth onAuth={() => {}} showToast={showToast} toast={toast} />
  }

  // Signed in but loading data
  if (loading) {
    return (
      <div className="splash">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>✨</div>
          <div style={{ fontSize: 14, color: 'var(--t2)', fontWeight: 600 }}>Loading your family...</div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      <div className="app">
        {/* HEADER */}
        <div className="hdr">
          <div className="hdr-logo">Kid<span>Quest</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="seg">
              <button className={`seg-btn${mode === 'kid' ? ' on' : ''}`} onClick={() => setMode('kid')}>Kid View</button>
              <button className={`seg-btn${mode === 'parent' ? ' on' : ''}`} onClick={() => setMode('parent')}>Parent</button>
            </div>
            <button
              onClick={signOut}
              style={{ background: 'none', border: 'none', color: 'var(--t3)', fontSize: 18, cursor: 'pointer', padding: '4px 6px' }}
              title="Sign out"
            >↩</button>
          </div>
        </div>

        {mode === 'kid'
          ? <KidView {...sharedData} />
          : <ParentView {...sharedData} />
        }
      </div>
    </div>
  )
}
