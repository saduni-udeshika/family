import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useFamilyStore } from '../store'
import { ShoppingCart, Wallet, Target, CalendarDays, Star, Package, Users, Plus, Bell } from 'lucide-react'
import { format, isToday, isTomorrow, parseISO, differenceInDays } from 'date-fns'

const pageAnim = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] }
}

function getDateLabel(dateStr: string) {
  const d = parseISO(dateStr)
  if (isToday(d)) return 'Today'
  if (isTomorrow(d)) return 'Tomorrow'
  const diff = differenceInDays(d, new Date())
  if (diff > 0 && diff <= 7) return `In ${diff} days`
  return format(d, 'MMM d')
}

export default function Dashboard() {
  const { members, groceries, expenses, goals, events, dates } = useFamilyStore()

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0)
  const unchecked  = groceries.filter(g => !g.checked).length
  const activeGoals = goals.filter(g => !g.achieved).length
  const upcomingDates = dates
    .filter(d => {
      const diff = differenceInDays(parseISO(d.date), new Date())
      return diff >= 0 && diff <= 30
    })
    .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
    .slice(0, 3)

  const upcomingEvents = events
    .filter(e => differenceInDays(parseISO(e.date), new Date()) >= 0)
    .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
    .slice(0, 2)

  const typeEmoji: Record<string, string> = {
    Birthday:'🎂', Anniversary:'💍', Graduation:'🎓',
    Meeting:'📋', Holiday:'🎉', Other:'⭐'
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      {/* Hero greeting */}
      <div style={{ paddingTop: 20, paddingBottom: 4 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', fontWeight:500 }}>
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
            <h1 style={{ fontSize:'1.8rem', fontWeight:800, letterSpacing:'-0.02em', marginTop:2 }}>
              Family <span className="grad-text">Hub</span> 🏠
            </h1>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <Link to="/members" style={{
              display:'flex', alignItems:'center', justifyContent:'center',
              width:44, height:44, borderRadius:'50%',
              background:'var(--bg-glass)', border:'1px solid var(--border)',
              textDecoration:'none', color:'var(--text-primary)'
            }}>
              <Bell size={20} />
            </Link>
          </div>
        </div>

        {/* Members row */}
        {members.length > 0 && (
          <div style={{ display:'flex', gap:10, marginTop:16, overflowX:'auto', paddingBottom:4 }}>
            {members.map(m => (
              <div key={m.id} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, flexShrink:0 }}>
                <div className="avatar" style={{ background:m.color, width:48, height:48, fontSize:'1.3rem' }}>
                  {m.emoji}
                </div>
                <span style={{ fontSize:'0.7rem', color:'var(--text-secondary)', fontWeight:600 }}>
                  {m.name.split(' ')[0]}
                </span>
              </div>
            ))}
            <Link to="/members" style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:4,
              flexShrink:0, textDecoration:'none'
            }}>
              <div style={{
                width:48, height:48, borderRadius:'50%',
                border:'2px dashed var(--border)', display:'flex',
                alignItems:'center', justifyContent:'center', color:'var(--text-muted)'
              }}>
                <Plus size={20} />
              </div>
              <span style={{ fontSize:'0.7rem', color:'var(--text-muted)', fontWeight:600 }}>Add</span>
            </Link>
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:20 }}>
        <Link to="/groceries" style={{ textDecoration:'none' }}>
          <div className="card" style={{ background:'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(6,182,212,0.08))', borderColor:'rgba(16,185,129,0.25)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:'rgba(16,185,129,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <ShoppingCart size={16} color="var(--accent-green)" />
              </div>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--accent-green)' }}>Groceries</span>
            </div>
            <div style={{ fontSize:'2rem', fontWeight:800, color:'var(--text-primary)' }}>{unchecked}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>items needed</div>
          </div>
        </Link>

        <Link to="/expenses" style={{ textDecoration:'none' }}>
          <div className="card" style={{ background:'linear-gradient(135deg,rgba(139,92,246,0.15),rgba(79,70,229,0.08))', borderColor:'rgba(139,92,246,0.25)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:'rgba(139,92,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Wallet size={16} color="var(--accent-purple)" />
              </div>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--accent-purple)' }}>Spent</span>
            </div>
            <div style={{ fontSize:'1.6rem', fontWeight:800, color:'var(--text-primary)' }}>
              ${totalSpent.toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0})}
            </div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>total tracked</div>
          </div>
        </Link>

        <Link to="/goals" style={{ textDecoration:'none' }}>
          <div className="card" style={{ background:'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(239,68,68,0.08))', borderColor:'rgba(245,158,11,0.25)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:'rgba(245,158,11,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Target size={16} color="var(--accent-gold)" />
              </div>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--accent-gold)' }}>Goals</span>
            </div>
            <div style={{ fontSize:'2rem', fontWeight:800, color:'var(--text-primary)' }}>{activeGoals}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>active goals</div>
          </div>
        </Link>

        <Link to="/inventory" style={{ textDecoration:'none' }}>
          <div className="card" style={{ background:'linear-gradient(135deg,rgba(236,72,153,0.15),rgba(239,68,68,0.08))', borderColor:'rgba(236,72,153,0.25)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:'rgba(236,72,153,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Package size={16} color="var(--accent-pink)" />
              </div>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--accent-pink)' }}>Inventory</span>
            </div>
            <div style={{ fontSize:'2rem', fontWeight:800, color:'var(--text-primary)' }}>
              {useFamilyStore.getState().inventory.length}
            </div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>items tracked</div>
          </div>
        </Link>
      </div>

      {/* Upcoming events */}
      {upcomingEvents.length > 0 && (
        <>
          <div className="section-heading">
            <h2>📅 Upcoming Events</h2>
            <Link to="/events" style={{ fontSize:'0.8rem', color:'var(--accent-purple)', textDecoration:'none', fontWeight:600 }}>See all</Link>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {upcomingEvents.map(ev => (
              <div key={ev.id} className="card" style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{
                  width:48, height:48, borderRadius:12, flexShrink:0,
                  background:'rgba(139,92,246,0.15)', display:'flex',
                  alignItems:'center', justifyContent:'center',
                  fontSize:'1.4rem'
                }}>
                  {ev.type === 'Dinner' ? '🍽️' : ev.type === 'Party' ? '🎉' : ev.type === 'Outing' ? '🌿' : '📋'}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:700, fontSize:'0.95rem' }} className="truncate">{ev.title}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.78rem', marginTop:2 }}>
                    {getDateLabel(ev.date)}{ev.location ? ` · ${ev.location}` : ''}
                  </div>
                </div>
                <span className="chip">{ev.type}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Upcoming dates */}
      {upcomingDates.length > 0 && (
        <>
          <div className="section-heading">
            <h2>🎉 Coming Up</h2>
            <Link to="/dates" style={{ fontSize:'0.8rem', color:'var(--accent-purple)', textDecoration:'none', fontWeight:600 }}>See all</Link>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {upcomingDates.map(d => (
              <div key={d.id} className="card" style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{
                  width:44, height:44, borderRadius:12, flexShrink:0,
                  background:'rgba(245,158,11,0.15)', display:'flex',
                  alignItems:'center', justifyContent:'center', fontSize:'1.4rem'
                }}>
                  {typeEmoji[d.type] || '⭐'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:'0.92rem' }}>{d.title}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.78rem', marginTop:2 }}>
                    {getDateLabel(d.date)}
                  </div>
                </div>
                <span className="chip chip-active" style={{ fontSize:'0.7rem' }}>{d.type}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Empty welcome */}
      {members.length === 0 && (
        <div style={{ textAlign:'center', padding:'40px 20px' }}>
          <div style={{ fontSize:'4rem', marginBottom:16 }}>👨‍👩‍👧‍👦</div>
          <h2 style={{ fontSize:'1.3rem', fontWeight:700, marginBottom:8 }}>Welcome to Family Hub!</h2>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:24, lineHeight:1.6 }}>
            Start by adding your family members, then manage groceries, expenses, goals and more — together.
          </p>
          <Link to="/members">
            <button className="btn btn-primary" style={{ margin:'0 auto' }}>
              <Users size={18} /> Add Family Members
            </button>
          </Link>
        </div>
      )}
    </motion.div>
  )
}
