import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Types ────────────────────────────────────────────────────────────────
export interface Member {
  id: string
  name: string
  role: 'Parent' | 'Child' | 'Guardian' | 'Other'
  emoji: string
  color: string
  joinedAt: string
}

export interface GroceryItem {
  id: string
  name: string
  category: string
  quantity: string
  assignedTo?: string
  checked: boolean
  addedBy: string
  addedAt: string
}

export interface Expense {
  id: string
  title: string
  amount: number
  category: string
  paidBy: string
  splitAmong: string[]
  date: string
  note?: string
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  condition: 'Good' | 'Fair' | 'Needs Repair' | 'Replace Soon'
  purchasedAt?: string
  value?: number
  note?: string
}

export interface Goal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  category: string
  deadline?: string
  contributors: { memberId: string; amount: number }[]
  achieved: boolean
}

export interface FamilyEvent {
  id: string
  title: string
  type: 'Dinner' | 'Party' | 'Outing' | 'Meeting' | 'Other'
  date: string
  time?: string
  location?: string
  organizer: string
  tasks: { id: string; title: string; assignedTo?: string; done: boolean }[]
  guests?: string
  note?: string
}

export interface ImportantDate {
  id: string
  title: string
  date: string
  type: 'Birthday' | 'Anniversary' | 'Graduation' | 'Meeting' | 'Holiday' | 'Other'
  memberId?: string
  recurring: boolean
  note?: string
}

// ─── Store ────────────────────────────────────────────────────────────────
interface FamilyStore {
  members: Member[]
  groceries: GroceryItem[]
  expenses: Expense[]
  inventory: InventoryItem[]
  goals: Goal[]
  events: FamilyEvent[]
  dates: ImportantDate[]

  // Members
  addMember: (m: Omit<Member, 'id' | 'joinedAt'>) => void
  removeMember: (id: string) => void

  // Groceries
  addGrocery: (g: Omit<GroceryItem, 'id' | 'addedAt'>) => void
  toggleGrocery: (id: string) => void
  removeGrocery: (id: string) => void
  clearChecked: () => void

  // Expenses
  addExpense: (e: Omit<Expense, 'id'>) => void
  removeExpense: (id: string) => void

  // Inventory
  addInventory: (i: Omit<InventoryItem, 'id'>) => void
  updateInventory: (id: string, changes: Partial<InventoryItem>) => void
  removeInventory: (id: string) => void

  // Goals
  addGoal: (g: Omit<Goal, 'id' | 'contributors' | 'achieved'>) => void
  contributeToGoal: (goalId: string, memberId: string, amount: number) => void
  removeGoal: (id: string) => void

  // Events
  addEvent: (e: Omit<FamilyEvent, 'id' | 'tasks'>) => void
  addEventTask: (eventId: string, title: string, assignedTo?: string) => void
  toggleEventTask: (eventId: string, taskId: string) => void
  removeEvent: (id: string) => void

  // Dates
  addDate: (d: Omit<ImportantDate, 'id'>) => void
  removeDate: (id: string) => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

const MEMBER_COLORS = [
  '#7c3aed','#4f46e5','#06b6d4','#10b981','#f97316','#ec4899','#f59e0b','#ef4444'
]
const MEMBER_EMOJIS = ['👨','👩','👦','👧','🧑','👴','👵','🧒']

export const useFamilyStore = create<FamilyStore>()(
  persist(
    (set) => ({
      members: [],
      groceries: [],
      expenses: [],
      inventory: [],
      goals: [],
      events: [],
      dates: [],

      // Members
      addMember: (m) => set((s) => ({
        members: [...s.members, {
          ...m,
          id: uid(),
          joinedAt: new Date().toISOString(),
          color: MEMBER_COLORS[s.members.length % MEMBER_COLORS.length],
          emoji: m.emoji || MEMBER_EMOJIS[s.members.length % MEMBER_EMOJIS.length],
        }]
      })),
      removeMember: (id) => set((s) => ({ members: s.members.filter(m => m.id !== id) })),

      // Groceries
      addGrocery: (g) => set((s) => ({
        groceries: [...s.groceries, { ...g, id: uid(), addedAt: new Date().toISOString() }]
      })),
      toggleGrocery: (id) => set((s) => ({
        groceries: s.groceries.map(g => g.id === id ? { ...g, checked: !g.checked } : g)
      })),
      removeGrocery: (id) => set((s) => ({ groceries: s.groceries.filter(g => g.id !== id) })),
      clearChecked: () => set((s) => ({ groceries: s.groceries.filter(g => !g.checked) })),

      // Expenses
      addExpense: (e) => set((s) => ({
        expenses: [{ ...e, id: uid() }, ...s.expenses]
      })),
      removeExpense: (id) => set((s) => ({ expenses: s.expenses.filter(e => e.id !== id) })),

      // Inventory
      addInventory: (i) => set((s) => ({
        inventory: [...s.inventory, { ...i, id: uid() }]
      })),
      updateInventory: (id, changes) => set((s) => ({
        inventory: s.inventory.map(i => i.id === id ? { ...i, ...changes } : i)
      })),
      removeInventory: (id) => set((s) => ({ inventory: s.inventory.filter(i => i.id !== id) })),

      // Goals
      addGoal: (g) => set((s) => ({
        goals: [...s.goals, { ...g, id: uid(), contributors: [], achieved: false }]
      })),
      contributeToGoal: (goalId, memberId, amount) => set((s) => ({
        goals: s.goals.map(g => {
          if (g.id !== goalId) return g
          const existing = g.contributors.find(c => c.memberId === memberId)
          const contributors = existing
            ? g.contributors.map(c => c.memberId === memberId ? { ...c, amount: c.amount + amount } : c)
            : [...g.contributors, { memberId, amount }]
          const newAmount = g.currentAmount + amount
          return { ...g, contributors, currentAmount: newAmount, achieved: newAmount >= g.targetAmount }
        })
      })),
      removeGoal: (id) => set((s) => ({ goals: s.goals.filter(g => g.id !== id) })),

      // Events
      addEvent: (e) => set((s) => ({
        events: [{ ...e, id: uid(), tasks: [] }, ...s.events]
      })),
      addEventTask: (eventId, title, assignedTo) => set((s) => ({
        events: s.events.map(e => e.id === eventId
          ? { ...e, tasks: [...e.tasks, { id: uid(), title, assignedTo, done: false }] }
          : e)
      })),
      toggleEventTask: (eventId, taskId) => set((s) => ({
        events: s.events.map(e => e.id === eventId
          ? { ...e, tasks: e.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) }
          : e)
      })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter(e => e.id !== id) })),

      // Dates
      addDate: (d) => set((s) => ({
        dates: [...s.dates, { ...d, id: uid() }]
      })),
      removeDate: (id) => set((s) => ({ dates: s.dates.filter(d => d.id !== id) })),
    }),
    { name: 'family-hub-store' }
  )
)
