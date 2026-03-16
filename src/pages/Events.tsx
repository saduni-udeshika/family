import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore, FamilyEvent } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, CheckSquare, Square, MapPin, Clock, CalendarDays } from 'lucide-react'
import { format, parseISO } from 'date-fns'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const TYPES: FamilyEvent['type'][] = ['Dinner','Party','Outing','Meeting','Other']
const TYPE_EMOJI: Record<string,string> = { Dinner:'🍽️', Party:'🎉', Outing:'🌿', Meeting:'📋', Other:'📅' }
const TYPE_GRAD: Record<string,string> = {
  Dinner:'rgba(249,115,22,0.15)', Party:'rgba(139,92,246,0.15)',
  Outing:'rgba(16,185,129,0.15)', Meeting:'rgba(6,182,212,0.15)', Other:'rgba(100,116,139,0.15)'
}

export default function Events() {
  const { events, members, addEvent, addEventTask, toggleEventTask, removeEvent } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [taskInput, setTaskInput] = useState<Record<string,string>>({})
  const [expanded, setExpanded] = useState<string|null>(null)
  const [title, setTitle]   = useState('')
  const [type, setType]     = useState<FamilyEvent['type']>('Dinner')
  const [date, setDate]     = useState(new Date().toISOString().split('T')[0])
  const [time, setTime]     = useState('')
  const [location, setLocation] = useState('')
  const [organizer, setOrganizer] = useState('')
  const [guests, setGuests] = useState('')

  const submit = () => {
    if (!title.trim()) return
    addEvent({ title:title.trim(), type, date, time:time||undefined, location:location.trim()||undefined, organizer, guests:guests.trim()||undefined })
    setTitle(''); setTime(''); setLocation(''); setGuests(''); setOpen(false)
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Events"
        subtitle={`${events.length} planned`}
        gradient="var(--grad-warm)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Plan
          </button>
        }
      />

      {events.length === 0 ? (
        <div className="empty-state"><CalendarDays size={48} /><p>No events planned yet.<br />Schedule a family dinner or outing!</p></div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14, marginTop:8 }}>
          <AnimatePresence>
            {events.map(ev => {
              const done = ev.tasks.filter(t=>t.done).length
              const isExpanded = expanded === ev.id
              return (
                <motion.div key={ev.id} layout initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,scale:0.95 }}>
                  <div className="card" style={{ background:TYPE_GRAD[ev.type], borderColor:`${TYPE_GRAD[ev.type].replace('0.15','0.4')}` }}>
                    {/* Header */}
                    <div style={{ display:'flex', alignItems:'flex-start', gap:10 }} onClick={() => setExpanded(isExpanded ? null : ev.id)} role="button">
                      <div style={{ fontSize:'2rem', flexShrink:0, lineHeight:1 }}>{TYPE_EMOJI[ev.type]}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:700, fontSize:'1rem' }} className="truncate">{ev.title}</div>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:5 }}>
                          <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:'0.76rem', color:'var(--text-muted)' }}>
                            <CalendarDays size={12} /> {format(parseISO(ev.date),'MMM d, yyyy')}
                          </span>
                          {ev.time && <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:'0.76rem', color:'var(--text-muted)' }}>
                            <Clock size={12} /> {ev.time}
                          </span>}
                          {ev.location && <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:'0.76rem', color:'var(--text-muted)' }}>
                            <MapPin size={12} /> {ev.location}
                          </span>}
                        </div>
                        {ev.tasks.length > 0 && (
                          <div style={{ marginTop:8 }}>
                            <div className="progress-track" style={{ height:4 }}>
                              <div className="progress-fill" style={{ width:`${(done/ev.tasks.length)*100}%` }} />
                            </div>
                            <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:3 }}>{done}/{ev.tasks.length} tasks done</div>
                          </div>
                        )}
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); removeEvent(ev.id) }}
                        style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', flexShrink:0 }}>
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Expanded tasks */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }}>
                          <div className="divider" />
                          {ev.tasks.length > 0 && (
                            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:10 }}>
                              {ev.tasks.map(task => (
                                <div key={task.id} style={{ display:'flex', alignItems:'center', gap:8 }}>
                                  <button onClick={() => toggleEventTask(ev.id, task.id)} style={{ background:'none', border:'none', cursor:'pointer', color: task.done ? 'var(--accent-green)' : 'var(--text-muted)', flexShrink:0 }}>
                                    {task.done ? <CheckSquare size={18} /> : <Square size={18} />}
                                  </button>
                                  <span style={{ flex:1, fontSize:'0.88rem', textDecoration: task.done ? 'line-through' : 'none', color: task.done ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                                    {task.title}
                                  </span>
                                  {task.assignedTo && (
                                    <span style={{ fontSize:'0.7rem', color:'var(--accent-cyan)' }}>
                                      {members.find(m=>m.id===task.assignedTo)?.emoji}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                          <div style={{ display:'flex', gap:8 }}>
                            <input
                              className="input"
                              placeholder="Add a task..."
                              value={taskInput[ev.id] || ''}
                              onChange={e => setTaskInput(p=>({...p,[ev.id]:e.target.value}))}
                              onKeyDown={e => {
                                if (e.key==='Enter' && taskInput[ev.id]?.trim()) {
                                  addEventTask(ev.id, taskInput[ev.id].trim())
                                  setTaskInput(p=>({...p,[ev.id]:''}))
                                }
                              }}
                              style={{ fontSize:'0.85rem' }}
                            />
                            <button className="btn btn-primary btn-sm" onClick={() => {
                              if (taskInput[ev.id]?.trim()) {
                                addEventTask(ev.id, taskInput[ev.id].trim())
                                setTaskInput(p=>({...p,[ev.id]:''}))
                              }
                            }}><Plus size={14} /></button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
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
                <h2 className="modal-title" style={{ margin:0 }}>Plan an Event</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div className="form-group">
                <label className="input-label">Event Name</label>
                <input className="input" placeholder="e.g. Sunday Family Dinner" value={title} onChange={e=>setTitle(e.target.value)} autoFocus />
              </div>

              <div className="form-group">
                <label className="input-label">Type</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {TYPES.map(t=>(
                    <button key={t} onClick={()=>setType(t)}
                      className={`btn btn-sm ${type===t?'btn-primary':'btn-ghost'}`}
                      style={{ fontSize:'0.78rem' }}>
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
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Time</label>
                  <input className="input" type="time" value={time} onChange={e=>setTime(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginTop:14 }}>
                <label className="input-label">Location</label>
                <input className="input" placeholder="e.g. Home, Park..." value={location} onChange={e=>setLocation(e.target.value)} />
              </div>

              {members.length > 0 && (
                <div className="form-group">
                  <label className="input-label">Organizer</label>
                  <select className="input" value={organizer} onChange={e=>setOrganizer(e.target.value)}>
                    <option value="">Select organizer</option>
                    {members.map(m=><option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="input-label">Guests</label>
                <input className="input" placeholder="e.g. Grandma, Uncle Tom..." value={guests} onChange={e=>setGuests(e.target.value)} />
              </div>

              <button className="btn btn-primary btn-full" onClick={submit}>
                <CalendarDays size={18} /> Create Event
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
