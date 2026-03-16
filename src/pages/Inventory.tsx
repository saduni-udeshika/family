import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore, InventoryItem } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, AlertTriangle, CheckCircle, Package } from 'lucide-react'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const CATEGORIES = ['Kitchen Appliances','Electronics','Furniture','Bathroom','Bedroom','Living Room','Garage','Garden','Other']
const CONDITIONS: InventoryItem['condition'][] = ['Good','Fair','Needs Repair','Replace Soon']

const conditionColor: Record<InventoryItem['condition'],string> = {
  'Good':'var(--accent-green)', 'Fair':'var(--accent-gold)',
  'Needs Repair':'var(--accent-orange)', 'Replace Soon':'var(--accent-red)'
}
const conditionBg: Record<InventoryItem['condition'],string> = {
  'Good':'rgba(16,185,129,0.12)', 'Fair':'rgba(245,158,11,0.12)',
  'Needs Repair':'rgba(249,115,22,0.12)', 'Replace Soon':'rgba(239,68,68,0.12)'
}
const CAT_EMOJI: Record<string,string> = {
  'Kitchen Appliances':'🍳','Electronics':'📺','Furniture':'🛋️','Bathroom':'🚿',
  'Bedroom':'🛏️','Living Room':'🪴','Garage':'🔧','Garden':'🌿','Other':'📦'
}

export default function Inventory() {
  const { inventory, addInventory, removeInventory, updateInventory } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Kitchen Appliances')
  const [condition, setCondition] = useState<InventoryItem['condition']>('Good')
  const [value, setValue] = useState('')
  const [note, setNote] = useState('')
  const [filterCat, setFilterCat] = useState('All')

  const submit = () => {
    if (!name.trim()) return
    addInventory({ name:name.trim(), category, condition, value: value ? parseFloat(value) : undefined, note:note.trim()||undefined })
    setName(''); setValue(''); setNote(''); setOpen(false)
  }

  const groups = CATEGORIES.reduce((acc, cat) => {
    const items = inventory.filter(i => i.category === cat && (filterCat==='All'||filterCat===cat))
    if (items.length) acc[cat] = items
    return acc
  }, {} as Record<string, typeof inventory>)

  const needsAttention = inventory.filter(i=>i.condition==='Needs Repair'||i.condition==='Replace Soon').length

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Home Inventory"
        subtitle={`${inventory.length} items tracked`}
        gradient="var(--grad-warm)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add
          </button>
        }
      />

      {/* Alert banner */}
      {needsAttention > 0 && (
        <div style={{
          background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)',
          borderRadius:'var(--radius-md)', padding:'12px 16px', marginBottom:16,
          display:'flex', alignItems:'center', gap:10
        }}>
          <AlertTriangle size={20} color="var(--accent-red)" />
          <div>
            <div style={{ fontWeight:700, fontSize:'0.88rem', color:'var(--accent-red)' }}>Action Needed</div>
            <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:1 }}>
              {needsAttention} item{needsAttention>1?'s':''} need repair or replacement
            </div>
          </div>
        </div>
      )}

      {/* Category filter scroll */}
      <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:8, marginBottom:8 }}>
        {['All',...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilterCat(c)}
            className={`chip ${filterCat===c ? 'chip-active' : ''}`}
            style={{ cursor:'pointer', border:'none', whiteSpace:'nowrap', flexShrink:0 }}>
            {c !== 'All' && CAT_EMOJI[c]} {c}
          </button>
        ))}
      </div>

      {inventory.length === 0 ? (
        <div className="empty-state"><Package size={48} /><p>No inventory items yet.<br />Track your home equipment!</p></div>
      ) : (
        <AnimatePresence>
          {Object.entries(groups).map(([cat, items]) => (
            <motion.div key={cat} layout>
              <div style={{ display:'flex', alignItems:'center', gap:8, margin:'16px 0 8px' }}>
                <span style={{ fontSize:'1.1rem' }}>{CAT_EMOJI[cat]}</span>
                <span style={{ fontSize:'0.82rem', fontWeight:700, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{cat}</span>
                <span className="badge" style={{ background:'var(--bg-glass)', color:'var(--text-muted)', border:'1px solid var(--border)' }}>{items.length}</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {items.map(item => (
                  <motion.div key={item.id} layout initial={{ opacity:0,x:-16 }} animate={{ opacity:1,x:0 }}
                    className="card" style={{ display:'flex', alignItems:'center', gap:12 }}
                  >
                    <div style={{
                      width:44, height:44, borderRadius:12, flexShrink:0,
                      background:conditionBg[item.condition],
                      display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem'
                    }}>
                      {item.condition==='Good'||item.condition==='Fair' ? <CheckCircle size={20} color={conditionColor[item.condition]} /> : <AlertTriangle size={20} color={conditionColor[item.condition]} />}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:'0.95rem' }} className="truncate">{item.name}</div>
                      <div style={{ display:'flex', gap:6, marginTop:4, alignItems:'center', flexWrap:'wrap' }}>
                        <span style={{
                          fontSize:'0.7rem', fontWeight:700, padding:'2px 7px', borderRadius:99,
                          background:conditionBg[item.condition], color:conditionColor[item.condition]
                        }}>
                          {item.condition}
                        </span>
                        {item.value && <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>${item.value}</span>}
                      </div>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'flex-end' }}>
                      <select
                        value={item.condition}
                        onChange={e => updateInventory(item.id, { condition: e.target.value as InventoryItem['condition'] })}
                        style={{
                          background:'var(--bg-card2)', border:'1px solid var(--border)',
                          color:conditionColor[item.condition], borderRadius:6, fontSize:'0.72rem',
                          padding:'2px 6px', cursor:'pointer', fontFamily:'inherit', fontWeight:700
                        }}
                      >
                        {CONDITIONS.map(c=><option key={c}>{c}</option>)}
                      </select>
                      <button onClick={() => removeInventory(item.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      )}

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
                <h2 className="modal-title" style={{ margin:0 }}>Add Inventory Item</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              <div className="form-group">
                <label className="input-label">Item Name</label>
                <input className="input" placeholder="e.g. Washing Machine" value={name} onChange={e=>setName(e.target.value)} autoFocus />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Category</label>
                  <select className="input" value={category} onChange={e=>setCategory(e.target.value)}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="input-label">Est. Value ($)</label>
                  <input className="input" placeholder="0" type="number" value={value} onChange={e=>setValue(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginTop:14 }}>
                <label className="input-label">Condition</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {CONDITIONS.map(c=>(
                    <button key={c} onClick={() => setCondition(c)}
                      className={`btn btn-sm ${condition===c ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ fontSize:'0.78rem', borderColor: condition===c ? 'transparent' : conditionColor[c], color: condition===c ? '#fff' : conditionColor[c] }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="input-label">Note (optional)</label>
                <input className="input" placeholder="Any notes..." value={note} onChange={e=>setNote(e.target.value)} />
              </div>

              <button className="btn btn-primary btn-full" onClick={submit}><Plus size={18} /> Add Item</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
