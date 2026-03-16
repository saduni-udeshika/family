import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, Target, Trophy } from 'lucide-react'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const CATEGORIES = ['Savings','Holiday','Home Improvement','Vehicle','Education','Emergency Fund','Other']
const CAT_EMOJI: Record<string,string> = {
  Savings:'💰', Holiday:'✈️', 'Home Improvement':'🏗️',
  Vehicle:'🚗', Education:'🎓', 'Emergency Fund':'🛡️', Other:'⭐'
}

export default function Goals() {
  const { goals, members, addGoal, contributeToGoal, removeGoal } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [contribOpen, setContribOpen] = useState<string|null>(null)
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState('')
  const [category, setCategory] = useState('Savings')
  const [deadline, setDeadline] = useState('')
  const [contribMember, setContribMember] = useState('')
  const [contribAmount, setContribAmount] = useState('')

  const submit = () => {
    if (!title.trim()||!target) return
    addGoal({ title:title.trim(), targetAmount:parseFloat(target), currentAmount:0, category, deadline:deadline||undefined })
    setTitle(''); setTarget(''); setDeadline(''); setOpen(false)
  }

  const submitContrib = (goalId: string) => {
    if (!contribMember||!contribAmount) return
    contributeToGoal(goalId, contribMember, parseFloat(contribAmount))
    setContribMember(''); setContribAmount(''); setContribOpen(null)
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Family Goals"
        subtitle={`${goals.filter(g=>!g.achieved).length} active, ${goals.filter(g=>g.achieved).length} achieved`}
        gradient="var(--grad-gold)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> New Goal
          </button>
        }
      />

      {goals.length === 0 ? (
        <div className="empty-state">
          <Target size={48} />
          <p>No goals yet. Set a family goal<br />and work towards it together!</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:16, marginTop:8 }}>
          <AnimatePresence>
            {goals.map(g => {
              const pct = Math.min(100, (g.currentAmount / g.targetAmount) * 100)
              return (
                <motion.div key={g.id} layout initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,scale:0.95 }}>
                  <div className="card" style={{
                    background: g.achieved ? 'linear-gradient(135deg,rgba(16,185,129,0.1),rgba(6,182,212,0.08))' : undefined,
                    borderColor: g.achieved ? 'rgba(16,185,129,0.3)' : undefined,
                    position:'relative', overflow:'hidden'
                  }}>
                    {g.achieved && (
                      <div style={{ position:'absolute', top:12, right:44, color:'var(--accent-green)', display:'flex', alignItems:'center', gap:4, fontSize:'0.75rem', fontWeight:700 }}>
                        <Trophy size={14} /> Achieved!
                      </div>
                    )}
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <span style={{ fontSize:'1.8rem' }}>{CAT_EMOJI[g.category]||'⭐'}</span>
                        <div>
                          <div style={{ fontWeight:700, fontSize:'1rem' }}>{g.title}</div>
                          <span className="chip" style={{ fontSize:'0.68rem', marginTop:4 }}>{g.category}</span>
                        </div>
                      </div>
                      <button onClick={() => removeGoal(g.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', flexShrink:0 }}>
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Progress */}
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, alignItems:'center' }}>
                      <span style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Progress</span>
                      <span style={{ fontWeight:800, fontSize:'0.95rem' }}>
                        <span className="grad-text">${g.currentAmount.toFixed(0)}</span>
                        <span style={{ color:'var(--text-muted)', fontWeight:400 }}> / ${g.targetAmount.toFixed(0)}</span>
                      </span>
                    </div>
                    <div className="progress-track">
                      <motion.div
                        className="progress-fill"
                        style={{ background: g.achieved ? 'var(--grad-green)' : 'var(--grad-primary)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration:0.8, delay:0.1 }}
                      />
                    </div>
                    <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:4, textAlign:'right' }}>{pct.toFixed(0)}%</div>

                    {/* Contributors */}
                    {g.contributors.length > 0 && (
                      <div style={{ marginTop:12 }}>
                        <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:6 }}>Contributors</div>
                        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                          {g.contributors.map(c => {
                            const m = members.find(m=>m.id===c.memberId)
                            return m ? (
                              <div key={c.memberId} style={{ display:'flex', alignItems:'center', gap:4, background:'var(--bg-glass)', borderRadius:99, padding:'3px 10px 3px 4px', border:'1px solid var(--border)' }}>
                                <div className="avatar" style={{ width:20, height:20, background:m.color, fontSize:'0.6rem' }}>{m.emoji}</div>
                                <span style={{ fontSize:'0.72rem', fontWeight:600 }}>{m.name}</span>
                                <span style={{ fontSize:'0.72rem', color:'var(--accent-green)' }}>+${c.amount}</span>
                              </div>
                            ) : null
                          })}
                        </div>
                      </div>
                    )}

                    {!g.achieved && members.length > 0 && (
                      <button className="btn btn-ghost btn-sm btn-full" style={{ marginTop:12 }} onClick={() => setContribOpen(g.id)}>
                        <Plus size={14} /> Add Contribution
                      </button>
                    )}
                  </div>

                  {/* Contribute sheet */}
                  <AnimatePresence>
                    {contribOpen === g.id && (
                      <motion.div className="modal-overlay" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                        onClick={e => e.target===e.currentTarget && setContribOpen(null)}
                      >
                        <motion.div className="modal-sheet"
                          initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
                          transition={{ type:'spring', damping:28, stiffness:280 }}
                        >
                          <div className="modal-handle" />
                          <h2 className="modal-title">Add Contribution to "{g.title}"</h2>
                          <div className="form-group">
                            <label className="input-label">Member</label>
                            <select className="input" value={contribMember} onChange={e=>setContribMember(e.target.value)}>
                              <option value="">Select member</option>
                              {members.map(m=><option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="input-label">Amount ($)</label>
                            <input className="input" type="number" placeholder="0.00" value={contribAmount} onChange={e=>setContribAmount(e.target.value)} autoFocus />
                          </div>
                          <div style={{ display:'flex', gap:10 }}>
                            <button className="btn btn-ghost" style={{ flex:1 }} onClick={() => setContribOpen(null)}>Cancel</button>
                            <button className="btn btn-primary" style={{ flex:2 }} onClick={() => submitContrib(g.id)}><Plus size={16} /> Contribute</button>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add Goal */}
      <AnimatePresence>
        {open && (
          <motion.div className="modal-overlay" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={e => e.target===e.currentTarget && setOpen(false)}
          >
            <motion.div className="modal-sheet"
              initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
              transition={{ type:'spring', damping:28, stiffness:280 }}
            >
              <div className="modal-handle" />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h2 className="modal-title" style={{ margin:0 }}>New Family Goal</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div className="form-group">
                <label className="input-label">Goal Title</label>
                <input className="input" placeholder="e.g. Family Holiday to Bali" value={title} onChange={e=>setTitle(e.target.value)} autoFocus />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Target ($)</label>
                  <input className="input" type="number" placeholder="0" value={target} onChange={e=>setTarget(e.target.value)} />
                </div>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Deadline</label>
                  <input className="input" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginTop:14 }}>
                <label className="input-label">Category</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {CATEGORIES.map(c=>(
                    <button key={c} onClick={()=>setCategory(c)}
                      className={`chip ${category===c?'chip-active':''}`}
                      style={{ cursor:'pointer', border:'1px solid var(--border)' }}>
                      {CAT_EMOJI[c]} {c}
                    </button>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary btn-full" style={{ marginTop:8 }} onClick={submit}>
                <Target size={18} /> Create Goal
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
