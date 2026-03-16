import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFamilyStore, Member } from '../store'
import PageHeader from '../components/PageHeader'
import { Plus, Trash2, X, Crown, Baby, Shield, User } from 'lucide-react'

const pageAnim = { initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-8}, transition:{duration:0.28} }

const ROLES: Member['role'][] = ['Parent','Child','Guardian','Other']
const EMOJIS = ['👨','👩','👦','👧','🧑','👴','👵','🧒','🧔','👱']
const COLORS = ['#7c3aed','#4f46e5','#06b6d4','#10b981','#f97316','#ec4899','#f59e0b','#ef4444']

const roleIcon: Record<string, JSX.Element> = {
  Parent: <Crown size={12} />, Child: <Baby size={12} />,
  Guardian: <Shield size={12} />, Other: <User size={12} />
}
const roleGrad: Record<string, string> = {
  Parent:'var(--grad-primary)', Child:'var(--grad-green)',
  Guardian:'var(--grad-warm)', Other:'var(--grad-gold)'
}

export default function Members() {
  const { members, addMember, removeMember } = useFamilyStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState<Member['role']>('Parent')
  const [emoji, setEmoji] = useState('👨')
  const [color, setColor] = useState(COLORS[0])

  const submit = () => {
    if (!name.trim()) return
    addMember({ name: name.trim(), role, emoji, color })
    setName(''); setOpen(false)
  }

  return (
    <motion.div className="page-content" {...pageAnim}>
      <PageHeader
        title="Family"
        subtitle={`${members.length} member${members.length !== 1 ? 's' : ''}`}
        gradient="var(--grad-primary)"
        action={
          <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add
          </button>
        }
      />

      {members.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize:'3.5rem' }}>👨‍👩‍👧‍👦</span>
          <p>No family members yet.<br />Add your first member!</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12, marginTop:8 }}>
          {members.map(m => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity:0, scale:0.95 }}
              animate={{ opacity:1, scale:1 }}
              exit={{ opacity:0, scale:0.9 }}
              className="card"
              style={{ display:'flex', alignItems:'center', gap:14 }}
            >
              <div className="avatar" style={{ background: m.color, width:54, height:54, fontSize:'1.6rem' }}>
                {m.emoji}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:'1.05rem' }}>{m.name}</div>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4 }}>
                  <span style={{
                    display:'inline-flex', alignItems:'center', gap:3,
                    padding:'2px 8px', borderRadius:99, fontSize:'0.72rem',
                    fontWeight:700, background:`${ m.role === 'Parent' ? 'rgba(139,92,246,0.15)' : m.role === 'Child' ? 'rgba(16,185,129,0.15)' : 'rgba(249,115,22,0.15)'}`,
                    color: m.role === 'Parent' ? 'var(--accent-purple)' : m.role === 'Child' ? 'var(--accent-green)' : 'var(--accent-orange)'
                  }}>
                    {roleIcon[m.role]} {m.role}
                  </span>
                </div>
              </div>
              <button
                className="btn btn-ghost btn-icon"
                style={{ borderColor:'rgba(239,68,68,0.2)', color:'var(--accent-red)' }}
                onClick={() => removeMember(m.id)}
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add member sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <motion.div
              className="modal-sheet"
              initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
              transition={{ type:'spring', damping:28, stiffness:280 }}
            >
              <div className="modal-handle" />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h2 className="modal-title" style={{ margin:0 }}>Add Family Member</h2>
                <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={18} /></button>
              </div>

              {/* Emoji picker */}
              <div className="form-group">
                <label className="input-label">Pick an Emoji</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {EMOJIS.map(e => (
                    <button
                      key={e}
                      onClick={() => setEmoji(e)}
                      style={{
                        width:44, height:44, borderRadius:10, fontSize:'1.4rem',
                        border: emoji === e ? '2px solid var(--accent-purple)' : '1px solid var(--border)',
                        background: emoji === e ? 'rgba(139,92,246,0.15)' : 'var(--bg-card2)',
                        cursor:'pointer', transition:'all 0.15s'
                      }}
                    >{e}</button>
                  ))}
                </div>
              </div>

              {/* Color picker */}
              <div className="form-group">
                <label className="input-label">Avatar Color</label>
                <div style={{ display:'flex', gap:8 }}>
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      style={{
                        width:32, height:32, borderRadius:'50%', background:c, border:'none',
                        cursor:'pointer', outline: color === c ? `3px solid ${c}` : '3px solid transparent',
                        outlineOffset:2, transition:'outline 0.15s'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="input-label">Name</label>
                <input
                  className="input"
                  placeholder="e.g. Sarah"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submit()}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="input-label">Role</label>
                <div style={{ display:'flex', gap:8 }}>
                  {ROLES.map(r => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`btn btn-sm ${role === r ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ flex:1, fontSize:'0.78rem' }}
                    >
                      {roleIcon[r]} {r}
                    </button>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary btn-full" style={{ marginTop:8 }} onClick={submit}>
                <Plus size={18} /> Add Member
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
