import { useState } from 'react'

const CATS = [
  { id: 'chores',     label: 'Chores',     icon: '🧹' },
  { id: 'school',     label: 'School',     icon: '📚' },
  { id: 'health',     label: 'Health',     icon: '💪' },
  { id: 'kindness',   label: 'Kindness',   icon: '💛' },
  { id: 'creativity', label: 'Creativity', icon: '🎨' },
]
const TASK_TYPES = [
  { id: 'regular',        label: 'Regular Task',    icon: '📋' },
  { id: 'special_mission',label: 'Special Mission', icon: '🌟' },
  { id: 'reward_task',    label: 'Reward Task',     icon: '🎯' },
]
const AVATARS = ['🦁','🐉','🦊','🐻','🐼','🦄','🐯','🦋','🦅','🐬','🌟','⚡']

export default function ParentView({
  kids, tasks, pendingApprovals, rewardReqs,
  approveTaskCompletion, rejectTaskCompletion,
  approveRedeem, rejectRedeem,
  addKid, addTask, deductPoints,
  updateKidPin, lockDeviceToKidMode, unlockDeviceToFamily,
  deviceMode, lockedKidId,
  showToast,
}) {
  const [pTab, setPTab] = useState('overview')
  const [editModal, setEditModal] = useState(null) // { type:'task'|'redeem', item, pts, title }

  /* ── ADD TASK form state ── */
  const [newTask, setNewTask] = useState({
    title: '', cat: 'chores', type: 'regular',
    pts: 10, freq: 'daily', icon: '⭐', kidId: kids[0]?.id || '',
  })
  const [taskLoading, setTaskLoading] = useState(false)

  /* ── BAD BEHAVIOUR form state ── */
  const [badForm, setBadForm] = useState({
    reason: '', pts: 10, kidId: kids[0]?.id || '',
  })
  const [badLoading, setBadLoading] = useState(false)

  /* ── ADD KID form state ── */
  const [kidForm, setKidForm] = useState({ name: '', age: '', avatar: '🦁' })
  const [kidLoading, setKidLoading] = useState(false)

  const totalPending = pendingApprovals.length + rewardReqs.length

  /* ── HANDLERS ── */
  async function handleAddTask(e) {
    e.preventDefault()
    if (!newTask.title.trim() || !newTask.kidId) return
    setTaskLoading(true)
    const ok = await addTask({
      title: newTask.title, cat: newTask.cat, type: newTask.type,
      pts: newTask.pts, freq: newTask.freq, icon: newTask.icon,
      kidId: newTask.kidId,
    })
    if (ok) setNewTask(p => ({ ...p, title: '', pts: 10 }))
    setTaskLoading(false)
  }

  async function handleDeduct(e) {
    e.preventDefault()
    if (!badForm.reason.trim() || !badForm.kidId) return
    setBadLoading(true)
    await deductPoints({ reason: badForm.reason, pts: badForm.pts, kidId: badForm.kidId })
    setBadForm(p => ({ ...p, reason: '', pts: 10 }))
    setBadLoading(false)
  }

  async function handleAddKid(e) {
    e.preventDefault()
    if (!kidForm.name.trim() || !kidForm.age) return
    setKidLoading(true)
    const ok = await addKid(kidForm)
    if (ok) setKidForm({ name: '', age: '', avatar: '🦁' })
    setKidLoading(false)
  }

  async function handleEditApprove() {
    if (editModal.type === 'task') await approveTaskCompletion(editModal.item, editModal.pts)
    else await approveRedeem(editModal.item, editModal.pts)
    setEditModal(null)
  }

  return (
    <>
      {/* EDIT MODAL */}
      {editModal && (
        <div className="overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-icon">
              {editModal.type === 'task' ? editModal.item.icon || '📋' : editModal.item.reward_icon || '🎁'}
            </div>
            <div className="modal-title">Edit & Approve</div>
            <div className="modal-sub">Adjust the title or points before approving.</div>
            <input className="edit-input" value={editModal.title}
              onChange={e => setEditModal(p => ({ ...p, title: e.target.value }))}
              placeholder="Title" />
            <input className="edit-input" type="number" value={editModal.pts}
              onChange={e => setEditModal(p => ({ ...p, pts: Number(e.target.value) }))}
              placeholder="Points" />
            <div className="modal-btns">
              <button className="modal-cancel" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="modal-confirm-green" onClick={handleEditApprove}>Save & Approve</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="par-hdr">
        <div className="par-hdr-top">
          <div>
            <div className="par-greeting">Dashboard</div>
            <div className="par-date">{new Date().toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' })} · KidQuest</div>
          </div>
        </div>
        <div className="par-stats-grid">
          <div className="pstat">
            <div className="pstat-val gold">{kids.reduce((a, k) => a + k.points, 0)}</div>
            <div className="pstat-label">Total Pts</div>
          </div>
          <div className="pstat">
            <div className={`pstat-val${totalPending > 0 ? ' alert' : ''}`}>{totalPending}</div>
            <div className="pstat-label">Needs Review</div>
          </div>
          <div className="pstat">
            <div className="pstat-val">{kids.length}</div>
            <div className="pstat-label">Kids</div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="par-tabs">
        <button className={`par-tab${pTab === 'overview' ? ' on' : ''}`} onClick={() => setPTab('overview')}>Overview</button>
        <button className={`par-tab${pTab === 'manage'   ? ' on' : ''}`} onClick={() => setPTab('manage')}>Manage</button>
        <button className={`par-tab${pTab === 'kids'     ? ' on' : ''}`} onClick={() => setPTab('kids')}>Kids</button>
      </div>

      {/* ── OVERVIEW ── */}
      {pTab === 'overview' && (
        <div style={{ padding: '20px' }}>

          {/* Task Approvals */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--t1)' }}>Task Approvals</div>
            {pendingApprovals.length > 0 && (
              <span style={{ background:'var(--green-soft)', color:'var(--green)', borderRadius:100, padding:'2px 10px', fontSize:11, fontWeight:700 }}>
                {pendingApprovals.length} pending
              </span>
            )}
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="empty-state" style={{ marginBottom: 20 }}>
              <div className="empty-ico">✅</div>
              <div className="empty-msg">No pending task approvals</div>
            </div>
          ) : (
            <div className="appr-list" style={{ marginBottom: 20 }}>
              {pendingApprovals.map(p => {
                const k = kids.find(x => x.id === p.kid_id)
                return (
                  <div key={p.id} className="appr-item task-type">
                    <div className="appr-emo">{p._icon || p.icon || '📋'}</div>
                    <div className="appr-info">
                      <div className="appr-who">{k?.avatar} {k?.name}</div>
                      <div className="appr-what">"{p.note || p._title || p.task}"</div>
                      <div className="appr-pts">+{p._points || p.points || 0} pts</div>
                    </div>
                    <div className="appr-actions">
                      <button className="btn-ico edit" title="Edit"
                        onClick={() => setEditModal({ type:'task', item:p, pts: p._points || p.points || 0, title: p.note || p._title || '' })}>
                        ✏️
                      </button>
                      <button className="btn-ico ok" title="Approve" onClick={() => approveTaskCompletion(p)}>✓</button>
                      <button className="btn-ico no" title="Reject"  onClick={() => rejectTaskCompletion(p.id)}>✕</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="divider" />

          {/* Reward Requests */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 10, marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--t1)' }}>Reward Requests</div>
            {rewardReqs.length > 0 && (
              <span style={{ background:'var(--gold-soft)', color:'var(--gold)', borderRadius:100, padding:'2px 10px', fontSize:11, fontWeight:700 }}>
                {rewardReqs.length} pending
              </span>
            )}
          </div>

          {rewardReqs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-ico">🎁</div>
              <div className="empty-msg">No reward requests</div>
            </div>
          ) : (
            <div className="appr-list">
              {rewardReqs.map(r => {
                const k = kids.find(x => x.id === r.kid_id)
                return (
                  <div key={r.id} className="appr-item redeem-type">
                    <div className="appr-emo">{r.reward_icon}</div>
                    <div className="appr-info">
                      <div className="appr-who">{k?.avatar} {k?.name}</div>
                      <div className="appr-what">{r.reward_title}</div>
                      <div className="appr-pts">{r.points_cost} pts to deduct</div>
                    </div>
                    <div className="appr-actions">
                      <button className="btn-ico edit" title="Edit"
                        onClick={() => setEditModal({ type:'redeem', item:r, pts:r.points_cost, title:r.reward_title })}>
                        ✏️
                      </button>
                      <button className="btn-ico ok" title="Approve" onClick={() => approveRedeem(r)}>✓</button>
                      <button className="btn-ico no" title="Reject"  onClick={() => rejectRedeem(r.id)}>✕</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── MANAGE ── */}
      {pTab === 'manage' && (
        <div style={{ padding: '20px' }}>

          {/* ADD TASK */}
          <form className="form-card" onSubmit={handleAddTask}>
            <div className="form-card-title">Add New Task</div>
            <div className="form-card-sub">Create a task, special mission, or reward task for a child.</div>

            <div className="field-group">
              <div className="field-label">Task Title</div>
              <input className="fi" placeholder="e.g. Tidy up the living room"
                value={newTask.title}
                onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                required />
            </div>

            <div className="field-group">
              <div className="field-label">Task Type</div>
              <select className="fs" value={newTask.type}
                onChange={e => setNewTask(p => ({ ...p, type: e.target.value }))}>
                {TASK_TYPES.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
              </select>
            </div>

            <div className="field-group">
              <div className="field-label">Category & Frequency</div>
              <div className="fi-row">
                <select className="fs" value={newTask.cat}
                  onChange={e => setNewTask(p => ({ ...p, cat: e.target.value }))}>
                  {CATS.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
                <select className="fs" value={newTask.freq}
                  onChange={e => setNewTask(p => ({ ...p, freq: e.target.value }))}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Points & Assign To</div>
              <div className="fi-row">
                <input className="fi" type="number" placeholder="Points"
                  value={newTask.pts} min={1} max={500}
                  onChange={e => setNewTask(p => ({ ...p, pts: e.target.value }))} />
                <select className="fs" value={newTask.kidId}
                  onChange={e => setNewTask(p => ({ ...p, kidId: e.target.value }))}>
                  {kids.length === 0
                    ? <option value="">— Add a kid first —</option>
                    : kids.map(k => <option key={k.id} value={k.id}>{k.avatar} {k.name}</option>)
                  }
                </select>
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={taskLoading || kids.length === 0}>
              {taskLoading ? 'Adding...' : 'Add Task'}
            </button>
          </form>

          {/* DEDUCT POINTS */}
          <form className="form-card danger" onSubmit={handleDeduct}>
            <div className="form-card-title">Deduct Points</div>
            <div className="form-card-sub">Deduct points for bad behaviour or rule-breaking.</div>

            <div className="field-group">
              <div className="field-label">Reason</div>
              <input className="fi" placeholder="e.g. Lied about finishing homework"
                value={badForm.reason}
                onChange={e => setBadForm(p => ({ ...p, reason: e.target.value }))}
                required />
            </div>

            <div className="field-group">
              <div className="field-label">Points & Child</div>
              <div className="fi-row">
                <input className="fi" type="number" placeholder="Pts to deduct"
                  value={badForm.pts} min={1} max={500}
                  onChange={e => setBadForm(p => ({ ...p, pts: e.target.value }))} />
                <select className="fs" value={badForm.kidId}
                  onChange={e => setBadForm(p => ({ ...p, kidId: e.target.value }))}>
                  {kids.length === 0
                    ? <option value="">— Add a kid first —</option>
                    : kids.map(k => <option key={k.id} value={k.id}>{k.avatar} {k.name}</option>)
                  }
                </select>
              </div>
            </div>

            <button className="btn-danger" type="submit" disabled={badLoading || kids.length === 0}>
              {badLoading ? 'Deducting...' : 'Deduct Points'}
            </button>
          </form>
        </div>
      )}

      {/* ── KIDS ── */}
      {pTab === 'kids' && (
        <div style={{ padding: '20px' }}>

          {/* Kids list with PIN management */}
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--t1)', marginBottom: 12 }}>Your Kids</div>

          {kids.length === 0 ? (
            <div className="empty-state" style={{ marginBottom: 20 }}>
              <div className="empty-ico">👶</div>
              <div className="empty-msg">No kids added yet. Add your first child below.</div>
            </div>
          ) : (
            kids.map(k => (
              <KidPinCard
                key={k.id} kid={k}
                onSetPin={updateKidPin}
                onLockDevice={lockDeviceToKidMode}
                deviceMode={deviceMode}
                lockedKidId={lockedKidId}
              />
            ))
          )}

          <div className="divider" />

          {/* Device mode info */}
          {deviceMode === 'kid_locked' && (
            <div style={{
              background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.15)',
              borderRadius: 'var(--r-md)', padding: '14px 16px', marginBottom: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)' }}>🔒 Device locked to Kid Mode</div>
                <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 3 }}>
                  Kids can't access Parent View without your password
                </div>
              </div>
              <button onClick={unlockDeviceToFamily} style={{
                background: 'none', border: '1px solid rgba(239,68,68,.3)', borderRadius: 'var(--r-sm)',
                padding: '6px 12px', fontSize: 12, fontWeight: 700, color: 'var(--red)',
                cursor: 'pointer', fontFamily: 'var(--f)', flexShrink: 0,
              }}>Unlock</button>
            </div>
          )}

          <div className="divider" />

          {/* Add Kid Form */}
          <form className="form-card" onSubmit={handleAddKid}>
            <div className="form-card-title">Add Child Account</div>
            <div className="form-card-sub">Create a new profile for your child. No login required for kids.</div>

            <div className="field-group">
              <div className="field-label">Name & Age</div>
              <div className="fi-row">
                <input className="fi" placeholder="Child's name"
                  value={kidForm.name}
                  onChange={e => setKidForm(p => ({ ...p, name: e.target.value }))}
                  required />
                <input className="fi" type="number" placeholder="Age"
                  value={kidForm.age} min={2} max={17}
                  style={{ maxWidth: 80 }}
                  onChange={e => setKidForm(p => ({ ...p, age: e.target.value }))}
                  required />
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Choose Avatar</div>
              <div className="av-grid">
                {AVATARS.map(av => (
                  <div key={av}
                    className={`av-opt${kidForm.avatar === av ? ' on' : ''}`}
                    onClick={() => setKidForm(p => ({ ...p, avatar: av }))}>
                    {av}
                  </div>
                ))}
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={kidLoading}>
              {kidLoading ? 'Adding...' : 'Add Child'}
            </button>
          </form>
        </div>
      )}
    </>
  )
}

/* ── KID PIN CARD ── */
function KidPinCard({ kid, onSetPin, onLockDevice, deviceMode, lockedKidId }) {
  const [editing, setEditing] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [saving, setSaving] = useState(false)

  async function savePin() {
    if (pinInput.length !== 4 || !/^\d{4}$/.test(pinInput)) return
    setSaving(true)
    await onSetPin(kid.id, pinInput)
    setPinInput('')
    setEditing(false)
    setSaving(false)
  }

  const isLockedToThis = deviceMode === 'kid_locked' && lockedKidId === kid.id

  return (
    <div style={{
      background: 'var(--s2)', borderRadius: 'var(--r-md)', padding: '14px 16px',
      marginBottom: 10, border: `1px solid ${isLockedToThis ? 'rgba(245,166,35,.4)' : 'var(--border)'}`,
    }}>
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: editing ? 14 : 0 }}>
        <div style={{ fontSize: 32 }}>{kid.avatar}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--t1)' }}>
            {kid.name}
            {isLockedToThis && <span style={{ fontSize:10, background:'var(--gold-soft)', color:'var(--gold)', borderRadius:4, padding:'2px 6px', marginLeft:8, fontWeight:700 }}>LOCKED</span>}
          </div>
          <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 2 }}>
            Level {kid.level} · {kid.points} pts
            {kid.pin
              ? <span style={{ color:'var(--green)', marginLeft:8 }}>● PIN set</span>
              : <span style={{ color:'var(--red)', marginLeft:8 }}>● No PIN</span>
            }
          </div>
        </div>
      </div>

      {/* Actions */}
      {!editing && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => { setEditing(true); setPinInput('') }} style={{
            flex: 1, background: 'var(--s3)', border: '1px solid var(--border-med)',
            borderRadius: 'var(--r-sm)', padding: '8px 12px', fontSize: 12, fontWeight: 700,
            color: 'var(--t1)', cursor: 'pointer', fontFamily: 'var(--f)',
          }}>
            {kid.pin ? '✏️ Change PIN' : '🔐 Set PIN'}
          </button>
          <button onClick={() => onLockDevice(kid.id)} style={{
            flex: 1, background: isLockedToThis ? 'var(--red-soft)' : 'var(--gold-soft)',
            border: `1px solid ${isLockedToThis ? 'rgba(239,68,68,.2)' : 'rgba(245,166,35,.2)'}`,
            borderRadius: 'var(--r-sm)', padding: '8px 12px', fontSize: 12, fontWeight: 700,
            color: isLockedToThis ? 'var(--red)' : 'var(--gold)', cursor: 'pointer', fontFamily: 'var(--f)',
          }}>
            {isLockedToThis ? '🔓 Unlock device' : '🔒 Lock this device'}
          </button>
        </div>
      )}

      {/* PIN input */}
      {editing && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8 }}>
            Enter new 4-digit PIN for {kid.name}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="fi" type="password" inputMode="numeric" maxLength={4}
              placeholder="e.g. 1234" value={pinInput}
              onChange={e => setPinInput(e.target.value.replace(/\D/g,'').slice(0,4))}
              style={{ letterSpacing: 8, fontSize: 20, textAlign: 'center' }}
              autoFocus
            />
            <button onClick={savePin} disabled={pinInput.length !== 4 || saving} style={{
              background: 'var(--green)', border: 'none', borderRadius: 'var(--r-sm)',
              padding: '11px 16px', fontSize: 13, fontWeight: 700, color: '#0A0A0F',
              cursor: 'pointer', fontFamily: 'var(--f)', flexShrink: 0,
            }}>
              {saving ? '...' : 'Save'}
            </button>
            <button onClick={() => setEditing(false)} style={{
              background: 'var(--s3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)',
              padding: '11px 14px', fontSize: 13, fontWeight: 700, color: 'var(--t2)',
              cursor: 'pointer', fontFamily: 'var(--f)', flexShrink: 0,
            }}>✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
