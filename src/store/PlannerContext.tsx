import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createEmptyState, createSeedData, DEFAULT_MODULES, DEFAULT_TODAY_LAYOUT, seedData } from '../data/seedData'
import { roundCurrency } from '../utils/currency'
import {
  BentoCardConfig,
  BentoCardId,
  BentoCompactorMode,
  BillItem,
  CalendarEvent,
  DayLog,
  ExpenseCategory,
  ExpenseItem,
  GroceryItem,
  IncomeCategory,
  IncomeItem,
  MealDay,
  ModuleConfig,
  MoodLevel,
  NotePage,
  PlannerState,
  RoutineStep,
  ScheduleBlock,
  TabId,
  Task,
  TaskCategory,
  TaskPriority,
  ThemeMode,
  WorkoutEntry,
} from '../types/planner'
import {
  addDays,
  getDayOfWeekIndex,
  getTodayIso,
  getWeekDays,
  WeekDayInfo,
} from '../utils/date'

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
  dayMetrics: PlannerMetrics[]
  currentDayLog: DayLog
  resolvedTheme: 'light' | 'dark'
  setThemeMode: (mode: ThemeMode) => void
  selectedDateIso: string
  weekDays: WeekDayInfo[]
  setSelectedDateIso: (iso: string) => void
  goToToday: () => void
  shiftWeek: (deltaWeeks: number) => void
  setSelectedDayIndex: (idx: number) => void
  toggleTask: (id: string) => void
  addTask: (title: string, category: TaskCategory, priority?: TaskPriority, dueDate?: string) => void
  updateTask: (id: string, patch: Partial<Pick<Task, 'title' | 'priority' | 'dueDate'>>) => void
  deleteTask: (id: string) => void
  moveCarryoverToToday: (id: string) => void
  toggleSchedule: (id: string) => void
  addSchedule: (time: string, title: string, duration: string) => void
  updateSchedule: (id: string, patch: Partial<Pick<ScheduleBlock, 'time' | 'title' | 'duration'>>) => void
  deleteSchedule: (id: string) => void
  toggleTrackerCheck: (id: string) => void
  addTrackerCheck: (label: string) => void
  updateTrackerCheck: (id: string, label: string) => void
  deleteTrackerCheck: (id: string) => void
  changeWater: (delta: number) => void
  setMood: (mood: MoodLevel) => void
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void
  updateEvent: (id: string, patch: Partial<Omit<CalendarEvent, 'id'>>) => void
  deleteEvent: (id: string) => void
  toggleGrocery: (id: string) => void
  addGrocery: (listId: 'essentials' | 'weekly', name: string, category: 'Market' | 'Ev') => void
  updateGrocery: (id: string, patch: Partial<Pick<GroceryItem, 'name' | 'category'>>) => void
  deleteGrocery: (id: string) => void
  updateMeal: (dayIndex: number, field: keyof Omit<MealDay, 'day'>, value: string) => void
  toggleRoutineStep: (id: string) => void
  addRoutineStep: (period: RoutineStep['period'], name: string, tag: RoutineStep['tag'], productNote?: string) => void
  updateRoutineStep: (id: string, patch: Partial<Pick<RoutineStep, 'name' | 'tag' | 'productNote'>>) => void
  deleteRoutineStep: (id: string) => void
  toggleWorkout: (id: string) => void
  addWorkout: (entry: Omit<WorkoutEntry, 'id'>) => void
  updateWorkout: (id: string, patch: Partial<Omit<WorkoutEntry, 'id'>>) => void
  deleteWorkout: (id: string) => void
  toggleHabitDay: (habitId: string, dayIdx: number) => void
  addHabit: (name: string) => void
  updateHabit: (habitId: string, name: string) => void
  deleteHabit: (habitId: string) => void
  createNote: () => string
  updateNote: (id: string, patch: { title?: string; content?: string; fontFamily?: NotePage['fontFamily'] }) => void
  deleteNote: (id: string) => void
  addExpense: (title: string, amount: number, category: ExpenseCategory, date?: string) => void
  updateExpense: (id: string, patch: Partial<Pick<ExpenseItem, 'title' | 'amount' | 'category' | 'date'>>) => void
  deleteExpense: (id: string) => void
  addIncome: (title: string, amount: number, category: IncomeCategory, date?: string) => void
  updateIncome: (id: string, patch: Partial<Pick<IncomeItem, 'title' | 'amount' | 'category' | 'date'>>) => void
  deleteIncome: (id: string) => void
  toggleBill: (id: string) => void
  addBill: (name: string, amount: number, dueDay: number) => void
  updateBill: (id: string, patch: Partial<Omit<BillItem, 'id'>>) => void
  deleteBill: (id: string) => void
  setFinanceTargets: (monthlyBudget: number, monthlyIncome: number) => void
  modules: ModuleConfig[]
  toggleModuleEnabled: (id: TabId) => void
  moveModule: (id: TabId, direction: 'up' | 'down') => void
  todayLayout: BentoCardConfig[]
  todayCompactor: BentoCompactorMode
  setTodayCompactor: (mode: BentoCompactorMode) => void
  syncTodayLayout: (
    items: ReadonlyArray<{ i: string; x: number; y: number; w: number; h: number }>,
  ) => void
  updateTodayCard: (
    id: BentoCardId,
    patch: Partial<Pick<BentoCardConfig, 'x' | 'y' | 'w' | 'h' | 'visible'>>,
  ) => void
  resetTodayLayout: () => void
  setGoals: (waterGoal: number, weeklyWorkoutGoal: number) => void
  exportJson: () => void
  importJson: (rawJson: string) => boolean
  resetDemo: () => void
  clearAllData: () => void
}

const PlannerContext = createContext<PlannerContextValue | null>(null)

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function loadInitialState(): PlannerState {
  const freshSeed = createSeedData()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshSeed
    const parsed = JSON.parse(raw) as Partial<PlannerState>
    const merged: PlannerState = { ...freshSeed, ...parsed }

    // Migrate pre-v0.3.1 localStorage states cleanly
    if (!parsed.dayLogs) {
      const todayIso = getTodayIso()
      const baseDay: DayLog = {
        waterGlasses: parsed.waterGlasses ?? freshSeed.waterGlasses,
        mood: parsed.mood ?? freshSeed.mood,
        doneScheduleIds: (parsed.schedule ?? freshSeed.schedule).filter((s) => s.done).map((s) => s.id),
        doneRoutineIds: (parsed.routineSteps ?? freshSeed.routineSteps).filter((r) => r.done).map((r) => r.id),
        doneTrackerIds: (parsed.trackerChecks ?? freshSeed.trackerChecks).filter((t) => t.done).map((t) => t.id),
      }
      merged.dayLogs = { ...(freshSeed.dayLogs ?? {}), [todayIso]: baseDay }
    }

    if (!Array.isArray(parsed.incomes)) {
      merged.incomes = freshSeed.incomes
    }

    // Ensure modules list is normalized & includes all known modules
    merged.modules = normalizeModules(merged.modules)
    merged.todayLayout = normalizeTodayLayout(merged.todayLayout)
    merged.todayCompactor = parsed.todayCompactor === 'vertical' ? 'vertical' : 'free'

    return merged
  } catch {
    return freshSeed
  }
}

function normalizeModules(list?: ModuleConfig[]): ModuleConfig[] {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_MODULES
  const byId = new Map(DEFAULT_MODULES.map((m) => [m.id, m]))
  const seen = new Set<TabId>()
  const result: ModuleConfig[] = []
  for (const item of list) {
    const def = byId.get(item.id)
    if (def && !seen.has(item.id)) {
      seen.add(item.id)
      result.push({ id: def.id, label: def.label, enabled: Boolean(item.enabled) })
    }
  }
  for (const def of DEFAULT_MODULES) {
    if (!seen.has(def.id)) result.push(def)
  }
  if (!result.some((m) => m.enabled)) {
    result[0] = { ...result[0], enabled: true }
  }
  return result
}

function clampInt(val: unknown, fallback: number, min: number, max?: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback
  const rounded = Math.round(val)
  const clampedMin = Math.max(min, rounded)
  return max !== undefined ? Math.min(max, clampedMin) : clampedMin
}

function normalizeTodayLayout(list?: BentoCardConfig[]): BentoCardConfig[] {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_TODAY_LAYOUT
  const byId = new Map(DEFAULT_TODAY_LAYOUT.map((c) => [c.id, c]))
  const seen = new Set<BentoCardId>()
  const result: BentoCardConfig[] = []
  for (const item of list) {
    const def = byId.get(item.id)
    if (def && !seen.has(item.id)) {
      seen.add(item.id)
      const minW = def.minW ?? 3
      const minH = def.minH ?? 4
      const w = clampInt(item.w, def.w, minW, 12)
      const h = clampInt(item.h, def.h, minH)
      const x = clampInt(item.x, def.x, 0, Math.max(0, 12 - w))
      const y = clampInt(item.y, def.y, 0)
      result.push({
        id: def.id,
        label: def.label,
        x,
        y,
        w,
        h,
        minW,
        minH,
        visible: typeof item.visible === 'boolean' ? item.visible : def.visible,
      })
    }
  }
  for (const def of DEFAULT_TODAY_LAYOUT) {
    if (!seen.has(def.id)) result.push(def)
  }
  if (!result.some((c) => c.visible)) {
    result[0] = { ...result[0], visible: true }
  }
  return result
}

function emptyDayLog(): DayLog {
  return {
    waterGlasses: 0,
    mood: 'mid',
    doneScheduleIds: [],
    doneRoutineIds: [],
    doneTrackerIds: [],
  }
}

function getDayLog(state: PlannerState, iso: string): DayLog {
  if (state.dayLogs) {
    return state.dayLogs[iso] ?? emptyDayLog()
  }
  return seedData.dayLogs?.[iso] ?? emptyDayLog()
}

function calcPct(done: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((done / total) * 100)
}

function computeDayMetrics(state: PlannerState, iso: string, dayIdx: number): PlannerMetrics {
  const log = getDayLog(state, iso)

  const dayTasks = state.tasks.filter((t) => !t.carryover && t.dueDate === iso)
  const workTasks = dayTasks.filter((t) => t.category === 'work')
  const privateTasks = dayTasks.filter((t) => t.category === 'private')

  const workPct = calcPct(workTasks.filter((t) => t.done).length, workTasks.length)
  const privatePct = calcPct(privateTasks.filter((t) => t.done).length, privateTasks.length)
  const selfCarePct = calcPct(
    state.routineSteps.filter((r) => log.doneRoutineIds.includes(r.id)).length,
    state.routineSteps.length,
  )
  const doneWorkouts = state.workouts.filter((w) => w.done).length
  const fitnessPct = Math.min(100, calcPct(doneWorkouts, state.weeklyWorkoutGoal))

  const schedulePct = calcPct(
    state.schedule.filter((s) => log.doneScheduleIds.includes(s.id)).length,
    state.schedule.length,
  )
  const waterPct = Math.min(100, calcPct(log.waterGlasses, state.waterGoal))
  const trackerPct = calcPct(
    state.trackerChecks.filter((t) => log.doneTrackerIds.includes(t.id)).length,
    state.trackerChecks.length,
  )
  const habitsPct = calcPct(
    state.habits.filter((h) => Boolean(h.days[dayIdx])).length,
    state.habits.length,
  )

  const parts: { pct: number; w: number }[] = [
    { pct: selfCarePct, w: 0.2 },
    { pct: schedulePct, w: 0.2 },
    { pct: habitsPct, w: 0.15 },
    { pct: (waterPct + trackerPct) / 2, w: 0.15 },
  ]
  if (workTasks.length > 0) parts.push({ pct: workPct, w: 0.25 })
  if (privateTasks.length > 0) parts.push({ pct: privatePct, w: 0.2 })

  const totalW = parts.reduce((acc, p) => acc + p.w, 0)
  const dailyPct = totalW > 0 ? Math.round(parts.reduce((acc, p) => acc + p.pct * p.w, 0) / totalW) : 0

  return { workPct, privatePct, selfCarePct, fitnessPct, dailyPct }
}

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlannerState>(loadInitialState)
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() => getTodayIso())
  const lastKnownTodayRef = useRef<string>(getTodayIso())
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  )

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToday = getTodayIso()
      if (currentToday !== lastKnownTodayRef.current) {
        const prevToday = lastKnownTodayRef.current
        lastKnownTodayRef.current = currentToday
        setSelectedDateIso((prev) => (prev === prevToday ? currentToday : prev))
      }
    }, 60000)
    return () => clearInterval(interval)
  }, [])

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
  }, [resolvedTheme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state])

  const weekDays = useMemo(() => getWeekDays(selectedDateIso), [selectedDateIso])
  const selectedDayIdx = getDayOfWeekIndex(selectedDateIso)

  const dayMetrics = useMemo<PlannerMetrics[]>(
    () => weekDays.map((d, idx) => computeDayMetrics(state, d.iso, idx)),
    [state, weekDays],
  )

  const currentDayLog = useMemo(() => getDayLog(state, selectedDateIso), [state, selectedDateIso])
  const metrics = dayMetrics[selectedDayIdx] ?? dayMetrics[0]

  const updateCurrentDayLog = (updater: (log: DayLog) => DayLog) => {
    setState((prev) => {
      const curr = getDayLog(prev, selectedDateIso)
      const next = updater(curr)
      return {
        ...prev,
        dayLogs: { ...(prev.dayLogs ?? {}), [selectedDateIso]: next },
      }
    })
  }

  const value: PlannerContextValue = {
    state,
    metrics,
    dayMetrics,
    currentDayLog,
    resolvedTheme,
    selectedDateIso,
    weekDays,
    setSelectedDateIso: (iso) => {
      setSelectedDateIso(iso)
      setState((prev) => ({ ...prev, selectedDayIndex: getDayOfWeekIndex(iso) }))
    },
    goToToday: () => {
      const today = getTodayIso()
      setSelectedDateIso(today)
      setState((prev) => ({ ...prev, selectedDayIndex: getDayOfWeekIndex(today) }))
    },
    shiftWeek: (deltaWeeks) => {
      const nextIso = addDays(selectedDateIso, deltaWeeks * 7)
      setSelectedDateIso(nextIso)
      setState((prev) => ({ ...prev, selectedDayIndex: getDayOfWeekIndex(nextIso) }))
    },
    setThemeMode: (themeMode) => setState((prev) => ({ ...prev, themeMode })),
    setSelectedDayIndex: (idx) => {
      const targetIso = weekDays[idx]?.iso ?? getTodayIso()
      setSelectedDateIso(targetIso)
      setState((prev) => ({ ...prev, selectedDayIndex: idx }))
    },

    toggleTask: (id) =>
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      })),

    addTask: (title, category, priority = 'medium', dueDate = selectedDateIso) => {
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

    updateTask: (id, patch) =>
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? { ...t, ...patch, title: patch.title !== undefined ? patch.title.trim() || t.title : t.title }
            : t,
        ),
      })),

    deleteTask: (id) =>
      setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) })),

    moveCarryoverToToday: (id) =>
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id ? { ...t, carryover: false, dueDate: getTodayIso() } : t,
        ),
      })),

    toggleSchedule: (id) =>
      updateCurrentDayLog((log) => ({
        ...log,
        doneScheduleIds: log.doneScheduleIds.includes(id)
          ? log.doneScheduleIds.filter((x) => x !== id)
          : [...log.doneScheduleIds, id],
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

    updateSchedule: (id, patch) =>
      setState((prev) => ({
        ...prev,
        schedule: prev.schedule
          .map((s) =>
            s.id === id
              ? { ...s, ...patch, title: patch.title !== undefined ? patch.title.trim() || s.title : s.title }
              : s,
          )
          .sort((a, b) => a.time.localeCompare(b.time)),
      })),

    deleteSchedule: (id) =>
      setState((prev) => ({ ...prev, schedule: prev.schedule.filter((s) => s.id !== id) })),

    toggleTrackerCheck: (id) =>
      updateCurrentDayLog((log) => ({
        ...log,
        doneTrackerIds: log.doneTrackerIds.includes(id)
          ? log.doneTrackerIds.filter((x) => x !== id)
          : [...log.doneTrackerIds, id],
      })),

    addTrackerCheck: (label) => {
      const clean = label.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        trackerChecks: [...prev.trackerChecks, { id: uid('tr'), label: clean, done: false }],
      }))
    },

    updateTrackerCheck: (id, label) => {
      const clean = label.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        trackerChecks: prev.trackerChecks.map((t) => (t.id === id ? { ...t, label: clean } : t)),
      }))
    },

    deleteTrackerCheck: (id) =>
      setState((prev) => ({
        ...prev,
        trackerChecks: prev.trackerChecks.filter((t) => t.id !== id),
      })),

    changeWater: (delta) =>
      updateCurrentDayLog((log) => ({
        ...log,
        waterGlasses: Math.max(0, Math.min(16, log.waterGlasses + delta)),
      })),

    setMood: (mood) => updateCurrentDayLog((log) => ({ ...log, mood })),

    addEvent: (event) =>
      setState((prev) => ({
        ...prev,
        events: [...prev.events, { ...event, id: uid('e') }].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      })),

    updateEvent: (id, patch) =>
      setState((prev) => ({
        ...prev,
        events: prev.events
          .map((e) =>
            e.id === id
              ? { ...e, ...patch, title: patch.title !== undefined ? patch.title.trim() || e.title : e.title }
              : e,
          )
          .sort((a, b) => a.date.localeCompare(b.date)),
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

    updateGrocery: (id, patch) =>
      setState((prev) => ({
        ...prev,
        groceries: prev.groceries.map((g) =>
          g.id === id
            ? { ...g, ...patch, name: patch.name !== undefined ? patch.name.trim() || g.name : g.name }
            : g,
        ),
      })),

    deleteGrocery: (id) =>
      setState((prev) => ({ ...prev, groceries: prev.groceries.filter((g) => g.id !== id) })),

    updateMeal: (dayIndex, field, value) =>
      setState((prev) => ({
        ...prev,
        mealPlan: prev.mealPlan.map((m, idx) => (idx === dayIndex ? { ...m, [field]: value } : m)),
      })),

    toggleRoutineStep: (id) =>
      setState((prev) => {
        const curr = getDayLog(prev, selectedDateIso)
        const exists = curr.doneRoutineIds.includes(id)
        const nextIds = exists
          ? curr.doneRoutineIds.filter((x) => x !== id)
          : [...curr.doneRoutineIds, id]
        return {
          ...prev,
          routineSteps:
            selectedDateIso === getTodayIso()
              ? prev.routineSteps.map((r) => (r.id === id ? { ...r, done: !exists } : r))
              : prev.routineSteps,
          dayLogs: {
            ...(prev.dayLogs ?? {}),
            [selectedDateIso]: { ...curr, doneRoutineIds: nextIds },
          },
        }
      }),

    addRoutineStep: (period, name, tag, productNote) => {
      const clean = name.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        routineSteps: [
          ...prev.routineSteps,
          { id: uid('r'), period, name: clean, tag, done: false, productNote: productNote?.trim() || undefined },
        ],
      }))
    },

    updateRoutineStep: (id, patch) =>
      setState((prev) => ({
        ...prev,
        routineSteps: prev.routineSteps.map((r) =>
          r.id === id
            ? { ...r, ...patch, name: patch.name !== undefined ? patch.name.trim() || r.name : r.name }
            : r,
        ),
      })),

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

    updateWorkout: (id, patch) =>
      setState((prev) => ({
        ...prev,
        workouts: prev.workouts.map((w) =>
          w.id === id
            ? {
                ...w,
                ...patch,
                activity: patch.activity !== undefined ? patch.activity.trim() || w.activity : w.activity,
              }
            : w,
        ),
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

    updateHabit: (habitId, name) => {
      const clean = name.trim()
      if (!clean) return
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === habitId ? { ...h, name: clean } : h)),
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

    addExpense: (title, amount, category, date) => {
      const clean = title.trim()
      const cleanAmt = roundCurrency(amount)
      if (!clean || cleanAmt <= 0) return
      const targetDate = date || getTodayIso()
      setState((prev) => ({
        ...prev,
        expenses: [
          { id: uid('ex'), date: targetDate, title: clean, category, amount: cleanAmt },
          ...prev.expenses,
        ],
      }))
    },

    updateExpense: (id, patch) =>
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === id
            ? {
                ...e,
                ...patch,
                title: patch.title !== undefined ? patch.title.trim() || e.title : e.title,
                amount:
                  patch.amount !== undefined && patch.amount > 0
                    ? roundCurrency(patch.amount)
                    : e.amount,
              }
            : e,
        ),
      })),

    deleteExpense: (id) =>
      setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) })),

    addIncome: (title, amount, category, date) => {
      const clean = title.trim()
      const cleanAmt = roundCurrency(amount)
      if (!clean || cleanAmt <= 0) return
      const targetDate = date || getTodayIso()
      setState((prev) => ({
        ...prev,
        incomes: [
          { id: uid('inc'), date: targetDate, title: clean, category, amount: cleanAmt },
          ...(prev.incomes ?? []),
        ],
      }))
    },

    updateIncome: (id, patch) =>
      setState((prev) => ({
        ...prev,
        incomes: (prev.incomes ?? []).map((inc) =>
          inc.id === id
            ? {
                ...inc,
                ...patch,
                title: patch.title !== undefined ? patch.title.trim() || inc.title : inc.title,
                amount:
                  patch.amount !== undefined && patch.amount > 0
                    ? roundCurrency(patch.amount)
                    : inc.amount,
              }
            : inc,
        ),
      })),

    deleteIncome: (id) =>
      setState((prev) => ({
        ...prev,
        incomes: (prev.incomes ?? []).filter((inc) => inc.id !== id),
      })),

    toggleBill: (id) =>
      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)),
      })),

    addBill: (name, amount, dueDay) => {
      const clean = name.trim()
      const cleanAmt = roundCurrency(amount)
      if (!clean || cleanAmt <= 0) return
      setState((prev) => ({
        ...prev,
        bills: [
          ...prev.bills,
          { id: uid('b'), name: clean, amount: cleanAmt, dueDay: Math.max(1, Math.min(31, dueDay)), paid: false },
        ],
      }))
    },

    updateBill: (id, patch) =>
      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) =>
          b.id === id
            ? {
                ...b,
                ...patch,
                name: patch.name !== undefined ? patch.name.trim() || b.name : b.name,
                amount:
                  patch.amount !== undefined && patch.amount > 0
                    ? roundCurrency(patch.amount)
                    : b.amount,
                dueDay:
                  patch.dueDay !== undefined ? Math.max(1, Math.min(31, patch.dueDay)) : b.dueDay,
              }
            : b,
        ),
      })),

    deleteBill: (id) =>
      setState((prev) => ({ ...prev, bills: prev.bills.filter((b) => b.id !== id) })),

    setFinanceTargets: (monthlyBudget, monthlyIncome) =>
      setState((prev) => ({
        ...prev,
        monthlyBudget: Math.max(0, roundCurrency(monthlyBudget)),
        monthlyIncome: Math.max(0, roundCurrency(monthlyIncome)),
      })),

    modules: normalizeModules(state.modules),

    toggleModuleEnabled: (id) =>
      setState((prev) => {
        const list = normalizeModules(prev.modules)
        const target = list.find((m) => m.id === id)
        if (!target) return prev
        const enabledCount = list.filter((m) => m.enabled).length
        if (target.enabled && enabledCount <= 1) return prev
        return {
          ...prev,
          modules: list.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
        }
      }),

    moveModule: (id, direction) =>
      setState((prev) => {
        const list = [...normalizeModules(prev.modules)]
        const idx = list.findIndex((m) => m.id === id)
        if (idx === -1) return prev
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1
        if (swapIdx < 0 || swapIdx >= list.length) return prev
        const temp = list[idx]
        list[idx] = list[swapIdx]
        list[swapIdx] = temp
        return { ...prev, modules: list }
      }),

    todayLayout: normalizeTodayLayout(state.todayLayout),
    todayCompactor: state.todayCompactor === 'vertical' ? 'vertical' : 'free',

    setTodayCompactor: (mode) =>
      setState((prev) => ({
        ...prev,
        todayCompactor: mode,
      })),

    syncTodayLayout: (items) =>
      setState((prev) => {
        const list = normalizeTodayLayout(prev.todayLayout)
        const byKey = new Map(items.map((it) => [it.i, it]))
        let changed = false
        const nextList = list.map((card) => {
          const hit = byKey.get(card.id)
          if (!hit) return card
          const minW = card.minW ?? 3
          const minH = card.minH ?? 4
          const w = clampInt(hit.w, card.w, minW, 12)
          const h = clampInt(hit.h, card.h, minH)
          const x = clampInt(hit.x, card.x, 0, Math.max(0, 12 - w))
          const y = clampInt(hit.y, card.y, 0)
          if (x === card.x && y === card.y && w === card.w && h === card.h) {
            return card
          }
          changed = true
          return { ...card, x, y, w, h }
        })
        return changed ? { ...prev, todayLayout: nextList } : prev
      }),

    updateTodayCard: (id, patch) =>
      setState((prev) => {
        const list = normalizeTodayLayout(prev.todayLayout)
        if (patch.visible === false) {
          const visibleCount = list.filter((c) => c.visible).length
          const target = list.find((c) => c.id === id)
          if (target?.visible && visibleCount <= 1) return prev
        }
        return {
          ...prev,
          todayLayout: list.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }
      }),

    resetTodayLayout: () =>
      setState((prev) => ({
        ...prev,
        todayLayout: DEFAULT_TODAY_LAYOUT,
      })),

    setGoals: (waterGoal, weeklyWorkoutGoal) =>
      setState((prev) => ({
        ...prev,
        waterGoal: Math.max(1, Math.min(16, Math.round(waterGoal))),
        weeklyWorkoutGoal: Math.max(1, Math.min(14, Math.round(weeklyWorkoutGoal))),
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

    importJson: (rawJson) => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<PlannerState>
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) return false
        setState({
          ...seedData,
          ...parsed,
          modules: normalizeModules(parsed.modules),
          todayLayout: normalizeTodayLayout(parsed.todayLayout),
        })
        return true
      } catch {
        return false
      }
    },

    resetDemo: () => {
      localStorage.removeItem(STORAGE_KEY)
      const fresh = createSeedData()
      setSelectedDateIso(getTodayIso())
      setState(fresh)
    },

    clearAllData: () => {
      setSelectedDateIso(getTodayIso())
      setState((prev) => ({
        ...createEmptyState(),
        themeMode: prev.themeMode,
        modules: prev.modules,
        todayLayout: prev.todayLayout,
        todayCompactor: prev.todayCompactor,
        waterGoal: prev.waterGoal,
        weeklyWorkoutGoal: prev.weeklyWorkoutGoal,
      }))
    },
  }

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
}

export function usePlanner() {
  const ctx = useContext(PlannerContext)
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider')
  return ctx
}
