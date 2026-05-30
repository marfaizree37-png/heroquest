import { useState, useRef } from 'react'

const CATS = [
  { id: 'chores',     label: 'Chores',     icon: '🧹' },
  { id: 'school',     label: 'School',     icon: '📚' },
  { id: 'health',     label: 'Health',     icon: '💪' },
  { id: 'kindness',   label: 'Kindness',   icon: '💛' },
  { id: 'creativity', label: 'Creativity', icon: '🎨' },
]

export default function KidView({
  kids, tasks, rewardReqs, rewards, campaigns, badges,
  completeTask, requestRedeem, showToast, forcedKidId,
}) {
  const [activeKidId, setActiveKidId] = useState(forcedKidId || kids[0]?.id || null)
  const [tab, setTab]                 = useState('home')
  const [completing, setCompleting]   = useState({})
  const [catFilter, setCatFilter]     = useState('all')
  const [showDone, setShowDone]       = useState(false)
  const [redeemModal, setRedeemModal] = useState(null)

  // keep activeKidId in sync if kids list changes
  const kid = kids.find(k => k.id === activeKidId) || kids[0] || null

  if (!kid) {
    return (
      <div className="empty" style={{ marginTop: 60 }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>👶</div>
        <div>No kids added yet.</div>
        <div style={{ fontSize: 12, marginTop: 6, color: 'var(--t3)' }}>
          Switch to Parent → Kids to add your first child.
        </div>
      </div>
    )
  }

  const kidTasks     = tasks.filter(t => t.kid_id === kid.id)
  const activeTasks  = kidTasks.filter(t => !completing[t.id])
  const doneTasks    = [] // completions tracked server-side; show active only
  const missions     = activeTasks.filter(t => t.task_type === 'special_mission')
  const rewardTasks  = activeTasks.filter(t => t.task_type === 'reward_task')
  const regular      = activeTasks.filter(t => t.task_type === 'regular')
  const filtered     = catFilter === 'all' ? regular : regular.filter(t => t.category === catFilter)
  const dailyActive  = regular.filter(t => t.frequency === 'daily')
  const lvProg       = kid.points % 100
  const pendingForKid = rewardReqs.filter(r => r.kid_id === kid.id)

  async function handleComplete(task) {
    setCompleting(p => ({ ...p, [task.id]: true }))
    await completeTask(task)
    setTimeout(() => {
      setCompleting(p => { const n = { ...p }; delete n[task.id]; return n })
    }, 460)
  }

  async function handleRedeem() {
    const ok = await requestRedeem(redeemModal, kid.id)
    if (ok) setRedeemModal(null)
  }

  function TaskRow({ t }) {
    const isCompleting = completing[t.id]
    return (
      <div
        className={`task-item${isCompleting ? ' completing' : ''}`}
        onClick={() => !isCompleting && handleComplete(t)}
      >
        <div className="task-chk" />
        <div className="task-ico">{t.icon}</div>
        <div className="task-body">
          <div className="task-title">{t.title}</div>
          <div className="task-meta">{t.frequency} · {CATS.find(c => c.id === t.category)?.label}</div>
        </div>
        <div className="task-pts-tag">+{t.points}</div>
      </div>
    )
  }

  return (
    <>
      {/* REDEEM MODAL */}
      {redeemModal && (
        <div className="overlay" onClick={() => setRedeemModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-icon">{redeemModal.icon}</div>
            <div className="modal-title">Confirm Request</div>
            <div className="modal-sub">
              Request <strong>{redeemModal.title}</strong> for{' '}
              <strong>{redeemModal.points_cost} pts</strong>?
              <br />Your parent will be notified to approve.
            </div>
            <div className="modal-btns">
              <button className="modal-cancel" onClick={() => setRedeemModal(null)}>Cancel</button>
              <button className="modal-confirm" onClick={handleRedeem}>Send Request</button>
            </div>
          </div>
        </div>
      )}

      {/* KID SWITCHER — hidden when device is locked to this kid */}
      {!forcedKidId && (
        <div className="kid-bar">
          {kids.map(k => (
            <div
              key={k.id}
              className={`kchip${k.id === kid.id ? ' on' : ''}`}
              onClick={() => { setActiveKidId(k.id); setCatFilter('all'); setTab('home') }}
            >
              <div className="kchip-av">{k.avatar}</div>
              <div>
                <div className="kchip-name">{k.name}</div>
                <div className="kchip-pts">{k.points} pts</div>
              </div>
              {k.streak >= 7 && <div className="fire-tag">🔥{k.streak}</div>}
            </div>
          ))}
        </div>
      )}

      {/* HERO */}
      <div style={{ padding: '16px 20px 0' }}>
        <div className="hero-card">
          <div className="hc-label">Total Points</div>
          <div className="hc-pts">{kid.points}<em>pts</em></div>
          <div className="hc-meta">
            <div className="lv-pill">Level {kid.level}</div>
            <div className="lv-track">
              <div className="lv-track-label">{lvProg}/100 to next level</div>
              <div className="lv-track-bar">
                <div className="lv-track-fill" style={{ width: `${lvProg}%` }} />
              </div>
            </div>
          </div>
          <div className="hc-avatar">{kid.avatar}</div>
        </div>
      </div>

      {/* ── HOME ── */}
      {tab === 'home' && <>
        {missions.length > 0 && (
          <div className="section">
            <div className="sec-row">
              <div className="sec-label">Special Missions</div>
              <span className="priority-pill">⚡ Priority</span>
            </div>
            {missions.map(t => (
              <div key={t.id}
                className={`mission-card${completing[t.id] ? ' completing' : ''}`}
                onClick={() => !completing[t.id] && handleComplete(t)}
              >
                <div className="mc-icon">{t.icon}</div>
                <div className="mc-body">
                  <div className="mc-tag">Special Mission</div>
                  <div className="mc-title">{t.title}</div>
                  <div className="mc-sub">{t.frequency} · {CATS.find(c => c.id === t.category)?.label}</div>
                </div>
                <div className="mc-pts">+{t.points}</div>
              </div>
            ))}
          </div>
        )}

        {rewardTasks.length > 0 && (
          <div className="section">
            <div className="sec-row">
              <div className="sec-label">Reward Tasks</div>
              <span className="tag tag-reward">🎯 Bonus pts</span>
            </div>
            {rewardTasks.map(t => (
              <div key={t.id}
                className={`rt-card${completing[t.id] ? ' completing' : ''}`}
                onClick={() => !completing[t.id] && handleComplete(t)}
              >
                <div className="task-chk" style={{ border: '2px solid rgba(245,166,35,.3)' }} />
                <div className="task-ico">{t.icon}</div>
                <div className="task-body">
                  <div className="task-title">{t.title}</div>
                  <div className="task-meta">{t.frequency}</div>
                </div>
                <div className="task-pts-tag">+{t.points}</div>
              </div>
            ))}
          </div>
        )}

        <div className="section">
          <div className="sec-row"><div className="sec-label">Active Campaigns</div></div>
          {campaigns.map(c => (
            <div key={c.id} className="camp-card"
              style={{ background: 'rgba(255,255,255,.02)', border: `1px solid ${c.color}30` }}>
              <div className="camp-header">
                <div className="camp-emoji">{c.emoji}</div>
                <div className="camp-title">{c.title}</div>
                <div className="camp-ends">Ends {c.ends}</div>
              </div>
              <div className="camp-desc">{c.desc}</div>
              <div className="camp-bar-bg">
                <div className="camp-bar-fill" style={{ width: `${(c.progress / c.goal) * 100}%`, background: c.color }} />
              </div>
              <div className="camp-foot">
                <span style={{ color: 'var(--t3)' }}>{c.progress}/{c.goal} done</span>
                <span style={{ color: c.color }}>{c.mystery ? 'Mystery reward' : `+${c.bonus} bonus pts`}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="section" style={{ paddingBottom: 20 }}>
          <div className="sec-row">
            <div className="sec-label">Today's Tasks</div>
            <button className="sec-action" onClick={() => setTab('tasks')}>See all</button>
          </div>
          <div className="sec-count" style={{ marginBottom: 10, marginTop: -8 }}>
            {dailyActive.length} remaining
          </div>
          {dailyActive.slice(0, 4).map(t => <TaskRow key={t.id} t={t} />)}
          {dailyActive.length === 0 && <div className="empty">All done for today 🎉</div>}
        </div>
      </>}

      {/* ── TASKS ── */}
      {tab === 'tasks' && <>
        {missions.length > 0 && (
          <div className="section">
            <div className="sec-row">
              <div className="sec-label">Special Missions</div>
              <span className="priority-pill">⚡ Priority</span>
            </div>
            {missions.map(t => (
              <div key={t.id}
                className={`mission-card${completing[t.id] ? ' completing' : ''}`}
                onClick={() => !completing[t.id] && handleComplete(t)}
              >
                <div className="mc-icon">{t.icon}</div>
                <div className="mc-body">
                  <div className="mc-tag">Special Mission</div>
                  <div className="mc-title">{t.title}</div>
                  <div className="mc-sub">{t.frequency}</div>
                </div>
                <div className="mc-pts">+{t.points}</div>
              </div>
            ))}
          </div>
        )}
        {rewardTasks.length > 0 && (
          <div className="section">
            <div className="sec-row"><div className="sec-label">Reward Tasks</div></div>
            {rewardTasks.map(t => (
              <div key={t.id}
                className={`rt-card${completing[t.id] ? ' completing' : ''}`}
                onClick={() => !completing[t.id] && handleComplete(t)}
              >
                <div className="task-chk" style={{ border: '2px solid rgba(245,166,35,.3)' }} />
                <div className="task-ico">{t.icon}</div>
                <div className="task-body">
                  <div className="task-title">{t.title}</div>
                  <div className="task-meta">{t.frequency}</div>
                </div>
                <div className="task-pts-tag">+{t.points}</div>
              </div>
            ))}
          </div>
        )}
        <div className="section" style={{ paddingBottom: 20 }}>
          <div className="sec-row"><div className="sec-label">All Tasks</div></div>
          <div className="filter-row">
            <button className={`fpill${catFilter === 'all' ? ' on' : ''}`} onClick={() => setCatFilter('all')}>All</button>
            {CATS.map(c => (
              <button key={c.id} className={`fpill${catFilter === c.id ? ' on' : ''}`} onClick={() => setCatFilter(c.id)}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
          {filtered.map(t => <TaskRow key={t.id} t={t} />)}
          {filtered.length === 0 && <div className="empty">No tasks in this category</div>}
        </div>
      </>}

      {/* ── REWARDS ── */}
      {tab === 'rewards' && (
        <div className="section" style={{ paddingBottom: 20 }}>
          <div className="sec-row">
            <div className="sec-label">Redeem Rewards</div>
            <span style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 700 }}>{kid.points} pts</span>
          </div>
          {pendingForKid.length > 0 && (
            <div className="pending-box">
              <div className="pending-box-title">⏳ Awaiting parent approval</div>
              {pendingForKid.map(r => (
                <div key={r.id} className="pending-box-row">{r.reward_icon} {r.reward_title} · {r.points_cost} pts</div>
              ))}
            </div>
          )}
          <div className="rew-grid">
            {rewards.map(r => {
              const isPending = rewardReqs.some(x => x.kid_id === kid.id && x.reward_title === r.title && x.status === 'pending')
              const canAfford = kid.points >= r.points_cost
              return (
                <div
                  key={r.id}
                  className={`rew-card${canAfford && !isPending ? ' can' : ''}${isPending ? ' pending-req' : ''}`}
                  onClick={() => !isPending && setRedeemModal(r)}
                >
                  <div className={`rew-badge rb-${r.reward_type}`}>{r.reward_type.replace('_', ' ')}</div>
                  {isPending && <div className="pending-label">Pending</div>}
                  <span className="rew-emoji">{r.icon}</span>
                  <div className="rew-name">{r.title}</div>
                  <div className="rew-cost">⭐ {r.points_cost}</div>
                </div>
              )
            })}
          </div>
          <div className="rew-hint">Green border = you have enough points to request</div>
        </div>
      )}

      {/* ── BADGES ── */}
      {tab === 'badges' && (
        <div className="section" style={{ paddingBottom: 20 }}>
          <div className="sec-row"><div className="sec-label">Achievements</div></div>
          <div className="badge-grid">
            {badges.map(b => (
              <div key={b.id} className={`badge-card${!b.earned ? ' locked' : ''}`}>
                {b.earned && <div className="badge-star">⭐</div>}
                <span className="badge-ico">{b.icon}</span>
                <div className="badge-name">{b.title}</div>
                <div className="badge-desc">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM NAV */}
      <div className="bot-nav">
        {[['home','🏠','Home'],['tasks','✅','Tasks'],['rewards','🎁','Rewards'],['badges','🏅','Badges']].map(([t,ic,lb]) => (
          <div key={t} className={`nav-it${tab === t ? ' on' : ''}`} onClick={() => setTab(t)}>
            <span className="nav-ico">{ic}</span>
            <span className="nav-lbl">{lb}</span>
            {tab === t && <div className="nav-dot" />}
          </div>
        ))}
      </div>
    </>
  )
}
