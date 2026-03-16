import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import BottomNav from './components/BottomNav'
import Dashboard  from './pages/Dashboard'
import Members    from './pages/Members'
import Groceries  from './pages/Groceries'
import Expenses   from './pages/Expenses'
import Inventory  from './pages/Inventory'
import Goals      from './pages/Goals'
import Events     from './pages/Events'
import Dates      from './pages/Dates'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display:'flex', flexDirection:'column', height:'100%', overflow:'hidden' }}>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/members"   element={<Members />} />
            <Route path="/groceries" element={<Groceries />} />
            <Route path="/expenses"  element={<Expenses />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/goals"     element={<Goals />} />
            <Route path="/events"    element={<Events />} />
            <Route path="/dates"     element={<Dates />} />
          </Routes>
        </AnimatePresence>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
