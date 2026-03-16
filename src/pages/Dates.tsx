import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore, ImportantDate } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, Star, RefreshCw } from 'lucide-react'
import { format, parseISO, differenceInDays, isBefore, addYears, isToday, isTomorrow } from 'date-fns'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const TYPES: ImportantDate['type'][] = ['Birthday','Anniversary','Graduation','Meeting','Holiday','Other']
const TYPE_EMOJI: Record<string,string> = {
  Birthday:'🎂', Anniversary:'💍', Graduation:'🎓', Meeting:'📋', Holiday:'🎉', Other:'⭐'
}
const TYPE_COLOR: Record<string,string> = {
  Birthday:'var(--accent-pink)', Anniversary:'var(--accent-purple)', Graduation:'var(--accent-gold)',
  Meeting:'var(--accent-cyan)', Holiday:'var(--accent-green)', Other:'var(--text-secondary)'
}
const TYPE_BG: Record<string,string> = {
  Birthday:'rgba(236,72,153,0.12)', Anniversary:'rgba(139,92,246,0.12)', Graduation:'rgba(245,158,11,0.12)',
  Meeting:'rgba(6,182,212,0.12)', Holiday:'rgba(16,185,129,0.12)', Other:'rgba(100,116,139,0.1)'
}

function getNextOccurrence(dateStr: string, recurring: boolean): Date {
  const d = parseISO(dateStr)
  if (!recurring) return d
  const now = new Date()
  let next = new Date(now.getFullYear(), d.getMonth(), d.getDate())
  if (isBefore(next, now)) next = addYears(next, 1)
  return next
}

function getDaysLabel(d: Date): { label: string; urgent: boolean } {
  if (isToday(d)) return { label: 'Today! 🎉', urgent: true }
  if (isTomorrow(d)) return { label: 'Tomorrow!', urgent: true }
  const diff = differenceInDays(d, new Date())
  if (diff < 0) return { label: 'Passed', urgent: false }
  if (diff <= 7) return { label: `In ${diff} days`, urgent: true }
  return { label: `${diff} days away`, urgent: false }
}

export default function Dates() {
  const { dates, members, addDate, removeDate } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [title, setTitle]   = useState('')
  const [date, setDate]     = useState('')
  const [type, setType]     = useState<ImportantDate['type']>('Birthday')
  const [memberId, setMemberId] = useState('')
  const [recurring, setRecurring] = useState(true)
  const [note, setNote]     = useState('')

  const submit = () => {
    if (!title.trim() || !date) return
    addDate({ title:title.trim(), date, type, memberId:memberId||undefined, recurring, note:note.trim()||undefined })
    setTitle(''); setDate(''); setNote(''); setMemberId(''); setOpen(false)
  }

  // Sort by next occurrence
  const sorted = [...dates].sort((a, b) => {
    const da = getNextOccurrence(a.date, a.recurring)
    const db = getNextOccurrence(b.date, b.recurring)
    return da.getTime() - db.getTime()
  })

  const upcoming = sorted.filter(d => {
    const next = getNextOccurrence(d.date, d.recurring)
    return differenceInDays(next, new Date()) >= 0
  })
  const past = sorted.filter(d => {
    const next = getNextOccurrence(d.date, d.recurring)
    return differenceInDays(next, new Date()) < 0
  })

  const renderItem = (d: ImportantDate) => {
    const next = getNextOccurrence(d.date, d.recurring)
    const { label, urgent } = getDaysLabel(next)
    const member = members.find(m => m.id === d.memberId)

    return (
      <motion.div key={d.id} layout initial={{ opacity:0,x:-16 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,scale:0.9 }}>
        <div className="card" style={{ display:'flex', alignItems:'center', gap:12, background:TYPE_BG[d.type], borderColor:TYPE_COLOR[d.type].replace('var','').replace('(','').replace(')','') }}>
          <div style={{
            width:50, height:50, borderRadius:14, flexShrink:0,
            background:TYPE_BG[d.type], display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem',
            border:`1px solid ${TYPE_COLOR[d.type]}44`
          }}>
            {TYPE_EMOJI[d.type]}
          </div>

          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontWeight:700, fontSize:'0.95rem' }} className="truncate">{d.title}</span>
              {d.recurring && <RefreshCw size={11} color="var(--text-muted)" />}
            </div>
            <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:3 }}>
              {format(parseISO(d.date), 'MMM d')}
              {member && <span style={{ color:member.color }}> · {member.emoji} {member.name}</span>}
            </div>
            <div style={{
              marginTop:4, fontSize:'0.75rem', fontWeight:700, display:'inline-block',
              padding:'1px 8px', borderRadius:99,
              color: urgent ? '#fff' : 'var(--text-muted)',
              background: urgent ? TYPE_COLOR[d.type] : 'var(--bg-glass)'
            }}>
              {label}
            </div>
          </div>

          <button onClick={() => removeDate(d.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', flexShrink:0 }}>
            <Trash2 size={16} />
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Important Dates"
        subtitle={`${dates.length} saved`}
        gradient="var(--grad-gold)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add
          </button>
        }
      />

      {dates.length === 0 ? (
        <div className="empty-state">
          <Star size={48} />
          <p>No important dates saved yet.<br />Add birthdays, anniversaries & more!</p>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <>
              <div className="section-heading"><h2>📅 Upcoming</h2></div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                <AnimatePresence>{upcoming.map(renderItem)}</AnimatePresence>
              </div>
            </>
          )}

          {past.length > 0 && (
            <>
              <div className="section-heading"><h2 style={{ color:'var(--text-muted)' }}>Passed</h2></div>
              <div style={{ display:'flex', flexDirection:'column', gap:10, opacity:0.6 }}>
                <AnimatePresence>{past.map(renderItem)}</AnimatePresence>
              </div>
            </>
          )}
        </>
      )}

      <AnimatePresence>
        {open && (
          <motion.div className="modal-overlay" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={e => e.target===e.currentTarget && setOpen(false)}
          >
            <motion.div className="modal-sheet"
              initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
              transition={{ type:'spring', damping:28, stiffness:280 }}
              style={{ maxHeight:'90vh', overflowY:'auto' }}
            >
              <div className="modal-handle" />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h2 className="modal-title" style={{ margin:0 }}>Add Important Date</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div className="form-group">
                <label className="input-label">Title</label>
                <input className="input" placeholder="e.g. Mom's Birthday" value={title} onChange={e=>setTitle(e.target.value)} autoFocus />
              </div>

              <div className="form-group">
                <label className="input-label">Type</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {TYPES.map(t=>(
                    <button key={t} onClick={()=>setType(t)}
                      className={`chip ${type===t?'chip-active':''}`}
                      style={{ cursor:'pointer' }}>
                      {TYPE_EMOJI[t]} {t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Date</label>
                  <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
                </div>
                {members.length > 0 && (
                  <div className="form-group" style={{ margin:0 }}>
                    <label className="input-label">For member</label>
                    <select className="input" value={memberId} onChange={e=>setMemberId(e.target.value)}>
                      <option value="">Anyone</option>
                      {members.map(m=><option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginTop:14 }}>
                <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
                  <div
                    onClick={() => setRecurring(!recurring)}
                    style={{
                      width:44, height:24, borderRadius:12,
                      background: recurring ? 'var(--accent-purple)' : 'var(--bg-card2)',
                      border:'1px solid var(--border)', position:'relative', transition:'background 0.2s', cursor:'pointer'
                    }}
                  >
                    <div style={{
                      position:'absolute', top:2, left: recurring ? 22 : 2,
                      width:18, height:18, borderRadius:'50%', background:'#fff',
                      transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.3)'
                    }} />
                  </div>
                  <span className="input-label" style={{ margin:0 }}>Recurring yearly <RefreshCw size={12} /></span>
                </label>
              </div>

              <div className="form-group">
                <label className="input-label">Note (optional)</label>
                <input className="input" placeholder="Any extra notes..." value={note} onChange={e=>setNote(e.target.value)} />
              </div>

              <button className="btn btn-primary btn-full" onClick={submit}>
                <Star size={18} /> Save Date
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
