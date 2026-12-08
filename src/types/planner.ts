export type TabId =
  | 'today'
  | 'work'
  | 'calendar'
  | 'groceries'
  | 'selfcare'
  | 'fitness'
  | 'habits'
  | 'notes'
  | 'finance'

export type TaskCategory = 'work' | 'private'
export type TaskPriority = 'high' | 'medium' | 'low'

export interface Task {
  id: string
  title: string
  category: TaskCategory
  priority: TaskPriority
  done: boolean
  dueDate: string // ISO YYYY-MM-DD
  carryover?: boolean
}

export interface ScheduleBlock {
  id: string
  time: string // HH:mm
  title: string
  duration: string
  done: boolean
  tag?: string
}

export interface TrackerCheck {
  id: string
  label: string
  done: boolean
}

export interface CalendarEvent {
  id: string
  date: string // ISO YYYY-MM-DD
  title: string
  category: 'work' | 'private' | 'fitness' | 'selfcare'
  highlight?: boolean
}

export interface GroceryItem {
  id: string
  listId: 'essentials' | 'weekly'
  name: string
  category: 'Market' | 'Ev'
  done: boolean
}

export interface MealDay {
  day: string
  breakfast: string
  lunch: string
  dinner: string
}

export interface RoutineStep {
  id: string
  period: 'morning' | 'night' | 'other'
  name: string
  tag: 'Temizle' | 'Serum' | 'Nemlendir' | 'SPF' | 'Takviye'
  done: boolean
  productNote?: string
}

export interface WorkoutEntry {
  id: string
  date: string // ISO YYYY-MM-DD
  activity: string
  type: 'Kuvvet' | 'Kardiyo' | 'Mobilite'
  durationMin: number
  done: boolean
}

export interface HabitItem {
  id: string
  name: string
  days: boolean[] // length 7: Pzt..Paz
}

export interface NotePage {
  id: string
  title: string
  content: string
  fontFamily?: 'sans' | 'serif' | 'mono'
  updatedAt: string
}

export type IncomeCategory = 'Maaş' | 'Freelance' | 'Yatırım' | 'Ek Gelir' | 'Diğer'

export interface IncomeItem {
  id: string
  date: string
  title: string
  category: IncomeCategory
  amount: number
}

export type ExpenseCategory =
  | 'Market'
  | 'Yeme-İçme'
  | 'Ulaşım'
  | 'Kişisel'
  | 'Faturalar'

export interface ExpenseItem {
  id: string
  date: string
  title: string
  category: ExpenseCategory
  amount: number
}

export interface BillItem {
  id: string
  name: string
  amount: number
  dueDay: number
  paid: boolean
}

export type MoodLevel = 'low' | 'mid' | 'high'
export type ThemeMode = 'system' | 'light' | 'dark'

export type BentoCardId =
  | 'hero'
  | 'work'
  | 'private'
  | 'selfcare'
  | 'schedule'
  | 'trackers'
  | 'upcoming'
  | 'finance'

export type BentoColSpan = 4 | 6 | 8 | 12
export type BentoDensity = 'compact' | 'normal' | 'tall'
export type BentoCompactorMode = 'free' | 'vertical'

export interface BentoCardConfig {
  id: BentoCardId
  label: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  visible: boolean
  colSpan?: BentoColSpan
  density?: BentoDensity
}

export interface ModuleConfig {
  id: TabId
  label: string
  enabled: boolean
}

export interface DayLog {
  waterGlasses: number
  mood: MoodLevel
  doneScheduleIds: string[]
  doneRoutineIds: string[]
  doneTrackerIds: string[]
}

export interface PlannerState {
  tasks: Task[]
  schedule: ScheduleBlock[]
  trackerChecks: TrackerCheck[]
  waterGlasses: number
  waterGoal: number
  mood: MoodLevel
  events: CalendarEvent[]
  groceries: GroceryItem[]
  mealPlan: MealDay[]
  routineSteps: RoutineStep[]
  workouts: WorkoutEntry[]
  weeklyWorkoutGoal: number
  habits: HabitItem[]
  notes: NotePage[]
  expenses: ExpenseItem[]
  incomes: IncomeItem[]
  bills: BillItem[]
  monthlyBudget: number
  monthlyIncome: number
  selectedDayIndex: number // 0..6 (Pzt..Paz)
  themeMode: ThemeMode
  dayLogs?: Record<string, DayLog>
  modules?: ModuleConfig[]
  todayLayout?: BentoCardConfig[]
  todayCompactor?: BentoCompactorMode
}
