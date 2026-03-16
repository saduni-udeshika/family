import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore } from '../store'
import PageHeader from '../components/PageHeader'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { Plus, Trash2, X, TrendingUp } from 'lucide-react'
import { format, parseISO } from 'date-fns'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const CATEGORIES = ['Food','Transport','Utilities','Entertainment','Healthcare','Education','Shopping','Home','Other']
const CAT_COLORS: Record<string,string> = {
  Food:'#10b981', Transport:'#06b6d4', Utilities:'#8b5cf6', Entertainment:'#ec4899',
  Healthcare:'#ef4444', Education:'#4f46e5', Shopping:'#f97316', Home:'#f59e0b', Other:'#64748b'
}
const CAT_EMOJI: Record<string,string> = {
  Food:'🍽️', Transport:'🚗', Utilities:'💡', Entertainment:'🎬',
  Healthcare:'🏥', Education:'📚', Shopping:'🛍️', Home:'🏠', Other:'📦'
}

export default function Expenses() {
  const { expenses, members, addExpense, removeExpense } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [paidBy, setPaidBy] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState('')
  const [splitAmong, setSplitAmong] = useState<string[]>([])

  const total = expenses.reduce((s,e)=>s+e.amount,0)

  const pieData = CATEGORIES.map(cat => ({
    name: cat,
    value: expenses.filter(e=>e.category===cat).reduce((s,e)=>s+e.amount,0)
  })).filter(d=>d.value>0)

  const byMember = members.map(m => ({
    member: m,
    paid: expenses.filter(e=>e.paidBy===m.id).reduce((s,e)=>s+e.amount,0),
    owes: expenses.filter(e=>e.splitAmong.includes(m.id))
            .reduce((s,e)=>s+e.amount/e.splitAmong.length,0)
  }))

  const toggleSplit = (id: string) =>
    setSplitAmong(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id])

  const submit = () => {
    if (!title.trim() || !amount || !paidBy) return
    addExpense({
      title: title.trim(), amount: parseFloat(amount), category,
      paidBy, splitAmong: splitAmong.length ? splitAmong : members.map(m=>m.id),
      date, note: note.trim() || undefined
    })
    setTitle(''); setAmount(''); setNote(''); setSplitAmong([]); setOpen(false)
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Expenses"
        subtitle={`${expenses.length} transactions`}
        gradient="var(--grad-primary)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add
          </button>
        }
      />

      {/* Total card */}
      <div style={{
        background:'linear-gradient(135deg,#7c3aed,#4f46e5,#06b6d4)',
        borderRadius:'var(--radius-lg)', padding:'20px', marginBottom:16,
        boxShadow:'var(--shadow-glow-purple)'
      }}>
        <div style={{ fontSize:'0.82rem', fontWeight:600, color:'rgba(255,255,255,0.7)', marginBottom:4 }}>
          Total Family Spending
        </div>
        <div style={{ fontSize:'2.6rem', fontWeight:800, color:'#fff', letterSpacing:'-0.02em' }}>
          ${total.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}
        </div>
      </div>

      {/* Pie chart */}
      {pieData.length > 0 && (
        <div className="card" style={{ marginBottom:16 }}>
          <div style={{ fontWeight:700, marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
            <TrendingUp size={16} color="var(--accent-purple)" /> Spending by Category
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((entry,i) => (
                  <Cell key={i} fill={CAT_COLORS[entry.name] || '#64748b'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10, color:'var(--text-primary)' }}
                formatter={(val: any) => [`$${Number(val).toFixed(2)}`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:8 }}>
            {pieData.map(d => (
              <div key={d.name} style={{ display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:CAT_COLORS[d.name] }} />
                <span style={{ fontSize:'0.72rem', color:'var(--text-secondary)' }}>{d.name}: ${d.value.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Member balances */}
      {byMember.some(b=>b.paid>0||b.owes>0) && (
        <div className="card" style={{ marginBottom:16 }}>
          <div style={{ fontWeight:700, marginBottom:12 }}>💳 Member Summary</div>
          {byMember.map(b => (
            <div key={b.member.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <div className="avatar" style={{ background:b.member.color }}>{b.member.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{b.member.name}</div>
                <div style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginTop:2 }}>
                  Paid ${b.paid.toFixed(2)} · Share ${b.owes.toFixed(2)}
                </div>
              </div>
              <div style={{
                fontWeight:700, fontSize:'0.88rem',
                color: b.paid - b.owes > 0 ? 'var(--accent-green)' : b.paid - b.owes < 0 ? 'var(--accent-red)' : 'var(--text-muted)'
              }}>
                {b.paid - b.owes >= 0 ? '+' : ''}{(b.paid - b.owes).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Transactions */}
      <div className="section-heading"><h2>Recent Transactions</h2></div>
      {expenses.length === 0 ? (
        <div className="empty-state"><span style={{fontSize:'3rem'}}>💸</span><p>No expenses yet. Start tracking!</p></div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <AnimatePresence>
            {expenses.map(e => (
              <motion.div key={e.id} layout initial={{ opacity:0,x:-16 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,scale:0.9 }}
                className="card" style={{ display:'flex', alignItems:'center', gap:12 }}
              >
                <div style={{
                  width:44, height:44, borderRadius:12, flexShrink:0,
                  background:`${CAT_COLORS[e.category]}22`,
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem'
                }}>
                  {CAT_EMOJI[e.category] || '📦'}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:'0.95rem' }} className="truncate">{e.title}</div>
                  <div style={{ display:'flex', gap:8, marginTop:3, alignItems:'center', flexWrap:'wrap' }}>
                    <span className="chip" style={{ fontSize:'0.68rem', padding:'1px 6px' }}>{e.category}</span>
                    <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{format(parseISO(e.date),'MMM d')}</span>
                    {e.paidBy && <span style={{ fontSize:'0.72rem', color:'var(--accent-cyan)' }}>
                      by {members.find(m=>m.id===e.paidBy)?.name || 'Member'}
                    </span>}
                  </div>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontWeight:800, fontSize:'1.05rem', color:'var(--accent-purple)' }}>
                    ${e.amount.toFixed(2)}
                  </div>
                  <button onClick={() => removeExpense(e.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', marginTop:2 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add sheet */}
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
                <h2 className="modal-title" style={{ margin:0 }}>Add Expense</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:12 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Title</label>
                  <input className="input" placeholder="e.g. Weekly groceries" value={title} onChange={e=>setTitle(e.target.value)} autoFocus />
                </div>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Amount</label>
                  <input className="input" placeholder="0.00" type="number" value={amount} onChange={e=>setAmount(e.target.value)} style={{ width:100 }} />
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Category</label>
                  <select className="input" value={category} onChange={e=>setCategory(e.target.value)}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Date</label>
                  <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
                </div>
              </div>

              {members.length > 0 && (
                <>
                  <div className="form-group" style={{ marginTop:14 }}>
                    <label className="input-label">Paid by</label>
                    <select className="input" value={paidBy} onChange={e=>setPaidBy(e.target.value)}>
                      <option value="">Select member</option>
                      {members.map(m=><option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="input-label">Split among</label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                      {members.map(m=>(
                        <button key={m.id} onClick={() => toggleSplit(m.id)}
                          className={`chip ${splitAmong.includes(m.id) ? 'chip-active' : ''}`}
                          style={{ cursor:'pointer', border:'none' }}>
                          {m.emoji} {m.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="input-label">Note (optional)</label>
                <input className="input" placeholder="Any notes..." value={note} onChange={e=>setNote(e.target.value)} />
              </div>

              <button className="btn btn-primary btn-full" onClick={submit}><Plus size={18} /> Add Expense</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
