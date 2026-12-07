export interface WeekDayInfo {
  short: string
  full: string
  dateLabel: string
  iso: string
}

const DAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const DAYS_FULL = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']
export const MONTHS_SHORT_TR = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
]
export const MONTHS_FULL_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
]

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getTodayIso(): string {
  return formatIsoDate(new Date())
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y || 2026, (m || 1) - 1, d || 1)
}

export function addDays(iso: string, delta: number): string {
  const dt = parseIsoDate(iso)
  dt.setDate(dt.getDate() + delta)
  return formatIsoDate(dt)
}

export function getDayOfWeekIndex(iso: string): number {
  const jsDay = parseIsoDate(iso).getDay() // 0=Sun..6=Sat
  return (jsDay + 6) % 7 // 0=Mon..6=Sun
}

export function formatShortDayLabel(iso: string): string {
  const dt = parseIsoDate(iso)
  return `${dt.getDate()} ${MONTHS_SHORT_TR[dt.getMonth()]}`
}

export function getWeekDays(anchorIso: string): WeekDayInfo[] {
  const monOffset = -getDayOfWeekIndex(anchorIso)
  const mondayIso = addDays(anchorIso, monOffset)
  return Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(mondayIso, i)
    return {
      short: DAYS_SHORT[i],
      full: DAYS_FULL[i],
      dateLabel: formatShortDayLabel(iso),
      iso,
    }
  })
}

export function getWeekRangeLabel(weekDays: WeekDayInfo[]): string {
  if (weekDays.length === 0) return ''
  return `${weekDays[0].dateLabel} – ${weekDays[weekDays.length - 1].dateLabel}`
}

export function getMonthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number)
  const dt = new Date(y || 2026, (m || 1) - 1 + delta, 1)
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number)
  const monthIdx = Math.max(0, Math.min(11, (m || 1) - 1))
  return `${MONTHS_FULL_TR[monthIdx]} ${y}`
}

export function getDaysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate()
}
