import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { seedData } from '../data/seedData'
import {
  CalendarEvent,
  ExpenseCategory,
  MealDay,
  MoodLevel,
  PlannerState,
  RoutineStep,
  TaskCategory,
  TaskPriority,
  ThemeMode,
  WorkoutEntry,
} from '../types/planner'

const STORAGE_KEY = 'zen-planner-v1'

interface PlannerMetrics {
  workPct: number
  privatePct: number
  selfCarePct: number
  fitnessPct: number
  dailyPct: number
}

interface PlannerContextValue {
  state: PlannerState
  metrics: PlannerMetrics
  resolvedTheme: 'light' | 'dark'
  setThemeMode: (mode: ThemeMode) => void
  setSelectedDayIndex: (idx: number) => void
  toggleTask: (id: string) => void
  addTask: (title: string, category: TaskCategory, priority?: TaskPriority, dueDate?: string) => void
  deleteTask: (id: string) => void
  moveCarryoverToToday: (id: string) => void
  toggleSchedule: (id: string) => void
  addSchedule: (time: string, title: string, duration: string) => void
  deleteSchedule: (id: string) => void
  toggleTrackerCheck: (id: string) => void
  changeWater: (delta: number) => void
  setMood: (mood: MoodLevel) => void
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void
  deleteEvent: (id: string) => void
  toggleGrocery: (id: string) => void
  addGrocery: (listId: 'essentials' | 'weekly', name: string, category: 'Market' | 'Ev') => void
  deleteGrocery: (id: string) => void
  updateMeal: (dayIndex: number, field: keyof Omit<MealDay, 'day'>, value: string) => void
  toggleRoutineStep: (id: string) => void
  addRoutineStep: (period: RoutineStep['period'], name: string, tag: RoutineStep['tag']) => void
  deleteRoutineStep: (id: string) => void
  toggleWorkout: (id: string) => void
  addWorkout: (entry: Omit<WorkoutEntry, 'id'>) => void
  deleteWorkout: (id: string) => void
  toggleHabitDay: (habitId: string, dayIdx: number) => void
  addHabit: (name: string) => void
  deleteHabit: (habitId: string) => void
  createNote: () => string
  updateNote: (id: string, patch: { title?: string; content?: string }) => void
  deleteNote: (id: string) => void
  addExpense: (title: string, amount: number, category: ExpenseCategory) => void
  deleteExpense: (id: string) => void
  toggleBill: (id: string) => void
  setFinanceTargets: (monthlyBudget: number, monthlyIncome: number) => void
  exportJson: () => void
  resetDemo: () => void
}

const PlannerContext = createContext<PlannerContextValue | null>(null)

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData
    const parsed = JSON.parse(raw) as Partial<PlannerState>
    return { ...seedData, ...parsed }
  } catch {
    return seedData
  }
}

function calcPct(done: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((done / total) * 100)
}

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlannerState>(loadInitialState)
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme: 'light' | 'dark' =
    state.themeMode === 'system' ? (systemDark ? 'dark' : 'light') : state.themeMode

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    window.zenApp?.setThemeMode?.(state.themeMode).catch(() => {})
  }, [resolvedTheme, state.themeMode])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state])

  const metrics = useMemo<PlannerMetrics>(() => {
    const activeTasks = state.tasks.filter((t) => !t.carryover)
    const workTasks = activeTasks.filter((t) => t.category === 'work')
    const privateTasks = activeTasks.filter((t) => t.category === 'private')

    const workPct = calcPct(workTasks.filter((t) => t.done).length, workTasks.length)
    const privatePct = calcPct(privateTasks.filter((t) => t.done).length, privateTasks.length)
    const selfCarePct = calcPct(
      state.routineSteps.filter((r) => r.done).length,
      state.routineSteps.length,
    )
    const doneWorkouts = state.workouts.filter((w) => w.done).length
    const fitnessPct = Math.min(100, calcPct(doneWorkouts, state.weeklyWorkoutGoal))

    const schedulePct = calcPct(state.schedule.filter((s) => s.done).length, state.schedule.length)
    const waterPct = Math.min(100, calcPct(state.waterGlasses, state.waterGoal))
    const trackerPct = calcPct(
      state.trackerChecks.filter((t) => t.done).length,
      state.trackerChecks.length,
    )

    const dailyPct = Math.round(
      workPct * 0.25 +
        privatePct * 0.2 +
        selfCarePct * 0.15 +
        fitnessPct * 0.15 +
        schedulePct * 0.15 +
        ((waterPct + trackerPct) / 2) * 0.1,
    )

    return { workPct, privatePct, selfCarePct, fitnessPct, dailyPct }
  }, [state])

  const value: PlannerContextValue = {
    state,
    metrics,
    resolvedTheme,
    setThemeMode: (themeMode) => setState((prev) => ({ ...prev, themeMode })),
    setSelectedDayIndex: (idx) => setState((prev) => ({ ...prev, selectedDayIndex: idx })),

    toggleTask: (id) =>
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      })),

    addTask: (title, category, priority = 'medium', dueDate = '2026-12-07') => {
      const clean = title.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        tasks: [
          { id: uid('t'), title: clean, category, priority, done: false, dueDate },
          ...prev.tasks,
        ],
      }))
    },

    deleteTask: (id) =>
      setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) })),

    moveCarryoverToToday: (id) =>
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id ? { ...t, carryover: false, dueDate: '2026-12-07' } : t,
        ),
      })),

    toggleSchedule: (id) =>
      setState((prev) => ({
        ...prev,
        schedule: prev.schedule.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
      })),

    addSchedule: (time, title, duration) => {
      const clean = title.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        schedule: [...prev.schedule, { id: uid('s'), time, title: clean, duration, done: false }].sort(
          (a, b) => a.time.localeCompare(b.time),
        ),
      }))
    },

    deleteSchedule: (id) =>
      setState((prev) => ({ ...prev, schedule: prev.schedule.filter((s) => s.id !== id) })),

    toggleTrackerCheck: (id) =>
      setState((prev) => ({
        ...prev,
        trackerChecks: prev.trackerChecks.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
      })),

    changeWater: (delta) =>
      setState((prev) => ({
        ...prev,
        waterGlasses: Math.max(0, Math.min(16, prev.waterGlasses + delta)),
      })),

    setMood: (mood) => setState((prev) => ({ ...prev, mood })),

    addEvent: (event) =>
      setState((prev) => ({
        ...prev,
        events: [...prev.events, { ...event, id: uid('e') }].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      })),

    deleteEvent: (id) =>
      setState((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) })),

    toggleGrocery: (id) =>
      setState((prev) => ({
        ...prev,
        groceries: prev.groceries.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
      })),

    addGrocery: (listId, name, category) => {
      const clean = name.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        groceries: [{ id: uid('g'), listId, name: clean, category, done: false }, ...prev.groceries],
      }))
    },

    deleteGrocery: (id) =>
      setState((prev) => ({ ...prev, groceries: prev.groceries.filter((g) => g.id !== id) })),

    updateMeal: (dayIndex, field, value) =>
      setState((prev) => ({
        ...prev,
        mealPlan: prev.mealPlan.map((m, idx) => (idx === dayIndex ? { ...m, [field]: value } : m)),
      })),

    toggleRoutineStep: (id) =>
      setState((prev) => ({
        ...prev,
        routineSteps: prev.routineSteps.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
      })),

    addRoutineStep: (period, name, tag) => {
      const clean = name.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        routineSteps: [...prev.routineSteps, { id: uid('r'), period, name: clean, tag, done: false }],
      }))
    },

    deleteRoutineStep: (id) =>
      setState((prev) => ({ ...prev, routineSteps: prev.routineSteps.filter((r) => r.id !== id) })),

    toggleWorkout: (id) =>
      setState((prev) => ({
        ...prev,
        workouts: prev.workouts.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
      })),

    addWorkout: (entry) =>
      setState((prev) => ({
        ...prev,
        workouts: [{ ...entry, id: uid('w') }, ...prev.workouts],
      })),

    deleteWorkout: (id) =>
      setState((prev) => ({ ...prev, workouts: prev.workouts.filter((w) => w.id !== id) })),

    toggleHabitDay: (habitId, dayIdx) =>
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === habitId
            ? { ...h, days: h.days.map((val, i) => (i === dayIdx ? !val : val)) }
            : h,
        ),
      })),

    addHabit: (name) => {
      const clean = name.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, { id: uid('h'), name: clean, days: Array(7).fill(false) }],
      }))
    },

    deleteHabit: (habitId) =>
      setState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== habitId) })),

    createNote: () => {
      const id = uid('n')
      setState((prev) => ({
        ...prev,
        notes: [
          { id, title: 'Başlıksız Not', content: '', updatedAt: 'Az önce' },
          ...prev.notes,
        ],
      }))
      return id
    },

    updateNote: (id, patch) =>
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: 'Az önce' } : n,
        ),
      })),

    deleteNote: (id) =>
      setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) })),

    addExpense: (title, amount, category) => {
      const clean = title.trim()
      if (!clean || amount <= 0) return
      const today = new Date().toISOString().slice(0, 10)
      setState((prev) => ({
        ...prev,
        expenses: [{ id: uid('ex'), date: today, title: clean, category, amount }, ...prev.expenses],
      }))
    },

    deleteExpense: (id) =>
      setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) })),

    toggleBill: (id) =>
      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)),
      })),

    setFinanceTargets: (monthlyBudget, monthlyIncome) =>
      setState((prev) => ({
        ...prev,
        monthlyBudget: Math.max(0, Math.round(monthlyBudget)),
        monthlyIncome: Math.max(0, Math.round(monthlyIncome)),
      })),

    exportJson: () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `zen-planner-yedek-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    },

    resetDemo: () => {
      localStorage.removeItem(STORAGE_KEY)
      setState(seedData)
    },
  }

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
}

export function usePlanner() {
  const ctx = useContext(PlannerContext)
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider')
  return ctx
}
