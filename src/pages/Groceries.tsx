import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, CheckCircle2, Circle, ShoppingBag } from 'lucide-react'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const CATEGORIES = ['Fruits & Veg','Dairy','Meat','Bakery','Snacks','Beverages','Cleaning','Personal Care','Frozen','Other']
const CAT_EMOJI: Record<string,string> = {
  'Fruits & Veg':'🥦','Dairy':'🥛','Meat':'🥩','Bakery':'🍞','Snacks':'🍿',
  'Beverages':'🥤','Cleaning':'🧹','Personal Care':'🧴','Frozen':'🧊','Other':'📦'
}

export default function Groceries() {
  const { groceries, members, addGrocery, toggleGrocery, removeGrocery, clearChecked } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Fruits & Veg')
  const [quantity, setQuantity] = useState('1')
  const [assignedTo, setAssignedTo] = useState('')
  const [filter, setFilter] = useState<'all'|'pending'|'done'>('all')

  const submit = () => {
    if (!name.trim()) return
    addGrocery({
      name: name.trim(), category, quantity, assignedTo: assignedTo || undefined,
      checked: false, addedBy: members[0]?.id || 'me'
    })
    setName(''); setQuantity('1'); setOpen(false)
  }

  const filtered = groceries.filter(g =>
    filter === 'all' ? true : filter === 'pending' ? !g.checked : g.checked
  )

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter(g => g.category === cat)
    if (items.length) acc[cat] = items
    return acc
  }, {} as Record<string, typeof groceries>)

  const checkedCount = groceries.filter(g => g.checked).length

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Groceries"
        subtitle={`${groceries.filter(g=>!g.checked).length} items needed`}
        gradient="var(--grad-green)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add
          </button>
        }
      />

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:8, marginBottom:16 }}>
        {(['all','pending','done'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip ${filter === f ? 'chip-active' : ''}`}
            style={{ cursor:'pointer', border:'none' }}
          >
            {f === 'all' ? `All (${groceries.length})` : f === 'pending' ? `Needed (${groceries.filter(g=>!g.checked).length})` : `Done (${checkedCount})`}
          </button>
        ))}
        {checkedCount > 0 && (
          <button
            onClick={clearChecked}
            className="chip"
            style={{ cursor:'pointer', border:'none', marginLeft:'auto', color:'var(--accent-red)' }}
          >
            Clear done
          </button>
        )}
      </div>

      {groceries.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={48} />
          <p>Your grocery list is empty.<br />Add items to get started!</p>
        </div>
      ) : (
        <AnimatePresence>
          {Object.entries(grouped).map(([cat, items]) => (
            <motion.div key={cat} layout initial={{ opacity:0 }} animate={{ opacity:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, margin:'16px 0 8px' }}>
                <span style={{ fontSize:'1.1rem' }}>{CAT_EMOJI[cat] || '📦'}</span>
                <span style={{ fontSize:'0.82rem', fontWeight:700, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{cat}</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity:0, x:-16 }}
                    animate={{ opacity:1, x:0 }}
                    exit={{ opacity:0, x:16 }}
                    className="card"
                    style={{
                      display:'flex', alignItems:'center', gap:12,
                      opacity: item.checked ? 0.55 : 1,
                      padding:'12px 14px'
                    }}
                  >
                    <button
                      onClick={() => toggleGrocery(item.id)}
                      style={{ background:'none', border:'none', cursor:'pointer', padding:0, flexShrink:0,
                        color: item.checked ? 'var(--accent-green)' : 'var(--text-muted)' }}
                    >
                      {item.checked ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                    </button>
                    <div style={{ flex:1 }}>
                      <span style={{
                        fontWeight:600, fontSize:'0.95rem',
                        textDecoration: item.checked ? 'line-through' : 'none',
                        color: item.checked ? 'var(--text-muted)' : 'var(--text-primary)'
                      }}>
                        {item.name}
                      </span>
                      <div style={{ display:'flex', gap:8, marginTop:4, alignItems:'center' }}>
                        <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Qty: {item.quantity}</span>
                        {item.assignedTo && (
                          <span style={{ fontSize:'0.72rem', color:'var(--accent-cyan)',
                            background:'rgba(6,182,212,0.12)', padding:'1px 7px', borderRadius:99, fontWeight:600 }}>
                            {members.find(m => m.id === item.assignedTo)?.name || 'Assigned'}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      className="btn btn-ghost btn-icon"
                      style={{ width:32, height:32, color:'var(--text-muted)' }}
                      onClick={() => removeGrocery(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      )}

      <AnimatePresence>
        {open && (
          <motion.div className="modal-overlay"
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={e => e.target === e.currentTarget && setOpen(false)}
          >
            <motion.div className="modal-sheet"
              initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
              transition={{ type:'spring', damping:28, stiffness:280 }}
            >
              <div className="modal-handle" />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h2 className="modal-title" style={{ margin:0 }}>Add Grocery Item</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div className="form-group">
                <label className="input-label">Item Name</label>
                <input className="input" placeholder="e.g. Milk" value={name}
                  onChange={e => setName(e.target.value)} onKeyDown={e => e.key==='Enter' && submit()} autoFocus />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group">
                  <label className="input-label">Category</label>
                  <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="input-label">Quantity</label>
                  <input className="input" value={quantity} onChange={e => setQuantity(e.target.value)} />
                </div>
              </div>

              {members.length > 0 && (
                <div className="form-group">
                  <label className="input-label">Assign to (optional)</label>
                  <select className="input" value={assignedTo} onChange={e => setAssignedTo(e.target.value)}>
                    <option value="">No assignment</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
                  </select>
                </div>
              )}

              <button className="btn btn-primary btn-full" onClick={submit}>
                <Plus size={18} /> Add Item
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
