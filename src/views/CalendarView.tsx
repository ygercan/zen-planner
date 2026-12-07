import { FormEvent, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { CalendarEvent } from '../types/planner'

const MONTHS_TR = [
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

const DAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function CalendarView() {
  const { state, addEvent, deleteEvent } = usePlanner()
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(11) // 11 = Aralık (0-indexed)
  const [selectedIso, setSelectedIso] = useState('2026-12-07')
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState<CalendarEvent['category']>('work')

  const firstDayJs = new Date(year, month, 1).getDay() // 0=Sun..6=Sat
  const offset = (firstDayJs + 6) % 7 // Pzt=0..Paz=6
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11)
      setYear((y) => y - 1)
    } else {
      setMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0)
      setYear((y) => y + 1)
    } else {
      setMonth((m) => m + 1)
    }
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    addEvent({ date: selectedIso, title: newTitle.trim(), category: newCategory, highlight: true })
    setNewTitle('')
  }

  const catColor: Record<CalendarEvent['category'], string> = {
    work: '#5B8A68',
    private: '#D97E6A',
    selfcare: '#9A8AC4',
    fitness: '#D49B4B',
  }

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthHighlights = state.events.filter((ev) => ev.date.startsWith(monthPrefix))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={prevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white ring-1 ring-black/[0.06] hover:bg-[#ECE9E2]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="font-display text-2xl font-bold text-[#1C1B19]">
            {MONTHS_TR[month]} {year}
          </h1>
          <button
            type="button"
            onClick={nextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white ring-1 ring-black/[0.06] hover:bg-[#ECE9E2]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setYear(2026)
              setMonth(11)
              setSelectedIso('2026-12-07')
            }}
            className="rounded-full bg-[#ECE9E2] px-3 py-1 text-xs font-medium text-[#1C1B19] hover:bg-[#E1DDD3]"
          >
            Bu ay
          </button>
        </div>

        {/* Seçili güne hızlı etkinlik ekleme */}
        <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1B19] ring-1 ring-black/[0.06]">
            {selectedIso}
          </span>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as CalendarEvent['category'])}
            className="rounded-full bg-white px-3 py-1.5 text-xs text-[#1C1B19] ring-1 ring-black/[0.06] focus:outline-none"
          >
            <option value="work">İş</option>
            <option value="private">Özel</option>
            <option value="fitness">Spor</option>
            <option value="selfcare">Bakım</option>
          </select>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Etkinlik ekle..."
            className="rounded-full bg-white px-3.5 py-1.5 text-xs text-[#1C1B19] ring-1 ring-black/[0.06] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-[#1C1B19] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#33312E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Ekle
          </button>
        </form>
      </div>

      {/* Aylık Takvim Izgarası */}
      <div className="zen-card overflow-x-auto p-4 sm:p-5">
        <div className="min-w-[540px]">
          <div className="mb-2 grid grid-cols-7 gap-2 text-center">
            {DAYS_SHORT.map((d) => (
              <div key={d} className="py-1 text-xs font-semibold text-[#7A7770]">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: offset }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[88px] rounded-2xl bg-[#FAF9F6]/60" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
              const dayEvents = state.events.filter((ev) => ev.date === iso)
              const isSelected = iso === selectedIso

              return (
                <div
                  key={iso}
                  onClick={() => setSelectedIso(iso)}
                  className={`min-h-[88px] cursor-pointer rounded-2xl border p-2 transition ${
                    isSelected
                      ? 'border-[#1C1B19] bg-[#FAF9F6]'
                      : 'border-black/[0.05] bg-white hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isSelected ? 'bg-[#1C1B19] text-white' : 'text-[#1C1B19]'
                      }`}
                    >
                      {dayNum}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="group flex items-center justify-between gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-medium text-white"
                        style={{ backgroundColor: catColor[ev.category] }}
                      >
                        <span className="truncate">{ev.title}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteEvent(ev.id)
                          }}
                          className="opacity-0 transition group-hover:opacity-100"
                          aria-label="Etkinliği sil"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bu Ayın Öne Çıkanları */}
      <div className="zen-card p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-[#1C1B19]">
          Bu Ayın Öne Çıkanları
        </h2>
        {monthHighlights.length === 0 ? (
          <p className="text-xs text-[#7A7770]">Bu ay için planlanmış etkinlik yok.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {monthHighlights.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between rounded-2xl bg-[#F7F5F0] px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-semibold text-[#1C1B19]">{ev.title}</div>
                  <div className="text-[11px] text-[#7A7770]">{ev.date}</div>
                </div>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: catColor[ev.category] }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
