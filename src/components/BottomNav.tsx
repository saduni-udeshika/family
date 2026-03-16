import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, ShoppingCart, Wallet,
  Package, Target, CalendarDays, Star, Menu, X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './BottomNav.css'

const mainNav = [
  { to: '/',          icon: LayoutDashboard, label: 'Home'      },
  { to: '/groceries', icon: ShoppingCart,    label: 'Groceries' },
  { to: '/expenses',  icon: Wallet,          label: 'Expenses'  },
  { to: '/events',    icon: CalendarDays,    label: 'Events'    },
]

const moreNav = [
  { to: '/members',   icon: Users,           label: 'Family'    },
  { to: '/inventory', icon: Package,         label: 'Inventory' },
  { to: '/goals',     icon: Target,          label: 'Goals'     },
  { to: '/dates',     icon: Star,            label: 'Dates'     },
]

export default function BottomNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Check if any of the "more" nav items are active
  const isMoreActive = moreNav.some(item => location.pathname === item.to) && !menuOpen

  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            className="modal-overlay" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}
            style={{ zIndex: 90 }}
          >
            <motion.div 
              className="modal-sheet"
              initial={{ y: '100%' }} 
              animate={{ y: 0 }} 
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              style={{ paddingBottom: 'calc(var(--nav-height) + var(--safe-bottom) + 30px)' }}
            >
              <div className="modal-handle" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                 <h2 className="modal-title" style={{ margin: 0 }}>More Menu</h2>
                 <button className="btn btn-ghost btn-icon" onClick={() => setMenuOpen(false)}>
                   <X size={18} />
                 </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {moreNav.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => `more-nav-item ${isActive ? 'active' : ''}`}
                  >
                    <div className="more-nav-icon">
                      <Icon size={24} />
                    </div>
                    <span className="more-nav-label">
                      {label}
                    </span>
                  </NavLink>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="bottom-nav">
        {mainNav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive && !menuOpen ? ' active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
             <span className="nav-icon"><Icon size={22} strokeWidth={2.5} /></span>
             <span className="nav-label">{label}</span>
          </NavLink>
        ))}
        
        <button 
          className={`nav-item base-btn ${menuOpen || isMoreActive ? 'active' : ''}`} 
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          <span className="nav-icon"><Menu size={22} strokeWidth={2.5} /></span>
          <span className="nav-label">Menu</span>
        </button>
      </nav>
    </>
  )
}
