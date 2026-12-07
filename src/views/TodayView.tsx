import { FormEvent, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Droplets, Minus, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { ProgressRing } from '../components/ProgressRing'
import { ZenStones } from '../components/ZenStones'
import { usePlanner } from '../store/PlannerContext'
import { MoodLevel, TabId } from '../types/planner'
import { getDayOfWeekIndex, getTodayIso, getWeekRangeLabel } from '../utils/date'

export function TodayView({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const {
    state,
    metrics,
    dayMetrics,
    currentDayLog,
    selectedDateIso,
    weekDays,
    setSelectedDateIso,
    goToToday,
    shiftWeek,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    toggleSchedule,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    toggleTrackerCheck,
    addTrackerCheck,
    updateTrackerCheck,
    deleteTrackerCheck,
    changeWater,
    setMood,
    toggleRoutineStep,
  } = usePlanner()

  const [workDraft, setWorkDraft] = useState('')
  const [privateDraft, setPrivateDraft] = useState('')
  const [schedTime, setSchedTime] = useState('16:00')
  const [schedTitle, setSchedTitle] = useState('')
  const [trackerDraft, setTrackerDraft] = useState('')

  // Satır içi düzenleme state'leri
  const [editTaskId, setEditTaskId] = useState<string | null>(null)
  const [editTaskTitle, setEditTaskTitle] = useState('')

  const [editSchedId, setEditSchedId] = useState<string | null>(null)
  const [editSchedTime, setEditSchedTime] = useState('09:00')
  const [editSchedTitle, setEditSchedTitle] = useState('')

  const [editTrackerId, setEditTrackerId] = useState<string | null>(null)
  const [editTrackerLabel, setEditTrackerLabel] = useState('')

  const todayIso = getTodayIso()
  const selectedDay = weekDays[getDayOfWeekIndex(selectedDateIso)] ?? weekDays[0]
  const workTasks = state.tasks.filter(
    (t) => !t.carryover && t.category === 'work' && t.dueDate === selectedDay.iso,
  )
  const privateTasks = state.tasks.filter(
    (t) => !t.carryover && t.category === 'private' && t.dueDate === selectedDay.iso,
  )
  const selfCarePreview = state.routineSteps.slice(0, 4)

  const handleAddWork = (e: FormEvent) => {
    e.preventDefault()
    if (!workDraft.trim()) return
    addTask(workDraft, 'work', 'medium', selectedDay.iso)
    setWorkDraft('')
  }

  const handleAddPrivate = (e: FormEvent) => {
    e.preventDefault()
    if (!privateDraft.trim()) return
    addTask(privateDraft, 'private', 'medium', selectedDay.iso)
    setPrivateDraft('')
  }

  const handleAddSchedule = (e: FormEvent) => {
    e.preventDefault()
    if (!schedTitle.trim()) return
    addSchedule(schedTime, schedTitle, '45 dk')
    setSchedTitle('')
  }

  const handleAddTracker = (e: FormEvent) => {
    e.preventDefault()
    if (!trackerDraft.trim()) return
    addTrackerCheck(trackerDraft)
    setTrackerDraft('')
  }

  const saveTaskEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editTaskId || !editTaskTitle.trim()) return
    updateTask(editTaskId, { title: editTaskTitle })
    setEditTaskId(null)
  }

  const saveSchedEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editSchedId || !editSchedTitle.trim()) return
    updateSchedule(editSchedId, { time: editSchedTime, title: editSchedTitle })
    setEditSchedId(null)
  }

  const saveTrackerEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editTrackerId || !editTrackerLabel.trim()) return
    updateTrackerCheck(editTrackerId, editTrackerLabel)
    setEditTrackerId(null)
  }

  const moodOptions: { id: MoodLevel; label: string }[] = [
    { id: 'low', label: 'Düşük' },
    { id: 'mid', label: 'Orta' },
    { id: 'high', label: 'Yüksek' },
  ]

  const dayRingValues = dayMetrics.map((m) => m.dailyPct)

  return (
    <div className="space-y-5">
      {/* 1. Hero Bento Kartı */}
      <section className="zen-card px-6 py-6 sm:px-8 sm:py-7">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2ED] px-3 py-1 text-xs font-medium text-[#7A7770]">
              <Sparkles className="h-3 w-3 text-[#5B8A68]" />
              Günlük Özet
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[#1C1B19] sm:text-4xl">
              {selectedDay.full}
            </h1>
            <p className="text-sm text-[#7A7770]">
              {selectedDay.dateLabel} · Odak ve denge günü
            </p>
          </div>

          <div className="flex justify-center">
            <ZenStones percentage={metrics.dailyPct} />
          </div>

          <div className="flex flex-col gap-3 md:items-end">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-bold tracking-tight text-[#1C1B19]">
                %{metrics.dailyPct}
              </span>
              <span className="text-xs font-medium text-[#7A7770]">tamamlandı</span>
            </div>

            <div className="w-full max-w-[260px] space-y-2">
              {[
                { label: 'İş', pct: metrics.workPct, color: '#5B8A68', tab: 'work' as TabId },
                { label: 'Özel', pct: metrics.privatePct, color: '#D97E6A', tab: 'work' as TabId },
                { label: 'Bakım', pct: metrics.selfCarePct, color: '#9A8AC4', tab: 'selfcare' as TabId },
                { label: 'Spor', pct: metrics.fitnessPct, color: '#D49B4B', tab: 'fitness' as TabId },
              ].map((bar) => (
                <button
                  key={bar.label}
                  type="button"
                  onClick={() => onNavigate(bar.tab)}
                  className="group flex w-full items-center gap-2.5 text-left"
                >
                  <span className="w-11 text-xs font-medium text-[#7A7770] group-hover:text-[#1C1B19]">
                    {bar.label}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECE9E2]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                  <span className="w-9 text-right text-xs font-semibold text-[#1C1B19]">
                    %{bar.pct}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Haftalık Gün Şeridi */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftWeek(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#66635C] ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
              aria-label="Önceki hafta"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-medium text-[#1C1B19] ring-1 ring-black/[0.06]">
              {getWeekRangeLabel(weekDays)}
            </span>
            <button
              type="button"
              onClick={() => shiftWeek(1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#66635C] ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
              aria-label="Sonraki hafta"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className="rounded-full bg-[#ECE9E2] px-3 py-1 text-xs font-medium text-[#1C1B19] transition hover:bg-[#E1DDD3]"
            >
              Bugün
            </button>
          </div>
        </div>

        <div className="no-scrollbar overflow-x-auto pb-1">
          <div className="grid min-w-[440px] grid-cols-7 gap-2.5">
            {weekDays.map((day, idx) => {
              const active = day.iso === selectedDateIso
              const isToday = day.iso === todayIso
              const pct = dayRingValues[idx]
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => setSelectedDateIso(day.iso)}
                  className={`relative flex flex-col items-center justify-between gap-2 rounded-2xl px-2 py-3 transition-all ${
                    active
                      ? 'bg-[#1C1B19] text-white shadow-sm'
                      : 'bg-white text-[#1C1B19] ring-1 ring-black/[0.06] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {isToday && (
                    <span
                      className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#5B8A68]"
                      title="Bugün"
                    />
                  )}
                  <div className="text-center">
                    <div className={`text-xs font-semibold ${active ? 'text-white' : 'text-[#1C1B19]'}`}>
                      {day.short}
                    </div>
                    <div className={`text-[11px] ${active ? 'text-white/65' : 'text-[#7A7770]'}`}>
                      {day.dateLabel}
                    </div>
                  </div>
                  <ProgressRing percentage={pct} size={28} strokeWidth={2.8} inverted={active} />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. Üç Kategori Hızlı Kartı (İş · Özel · Bakım) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* İş Kartı */}
        <div className="zen-card flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onNavigate('work')}
                className="font-display text-base font-semibold text-[#1C1B19] hover:underline"
              >
                İş
              </button>
              <span className="text-sm font-bold text-[#1C1B19]">%{metrics.workPct}</span>
            </div>
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
              <div
                className="h-full rounded-full bg-[#5B8A68] transition-all duration-500"
                style={{ width: `${metrics.workPct}%` }}
              />
            </div>

            <ul className="space-y-2.5">
              {workTasks.map((task) =>
                editTaskId === task.id ? (
                  <li key={task.id}>
                    <form onSubmit={saveTaskEdit} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editTaskTitle}
                        onChange={(e) => setEditTaskTitle(e.target.value)}
                        autoFocus
                        className="w-full rounded-lg bg-[#F4F2ED] px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTaskId(null)}
                        className="p-1 text-[#7A7770]"
                        aria-label="İptal"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </li>
                ) : (
                  <li key={task.id} className="group flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex flex-1 items-start gap-2.5 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                          task.done
                            ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                            : 'border-black/20 bg-white'
                        }`}
                      >
                        {task.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-[13px] leading-snug ${
                          task.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTaskId(task.id)
                          setEditTaskTitle(task.title)
                        }}
                        className="text-[#9A968E] hover:text-[#1C1B19]"
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="text-[#9A968E] hover:text-[#D97E6A]"
                        aria-label="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </div>

          <form onSubmit={handleAddWork} className="mt-4 flex gap-2 border-t border-black/[0.05] pt-3">
            <input
              type="text"
              value={workDraft}
              onChange={(e) => setWorkDraft(e.target.value)}
              placeholder="+ İş görevi ekle..."
              className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none focus:ring-1 focus:ring-[#1C1B19]/30"
            />
          </form>
        </div>

        {/* Özel Kartı */}
        <div className="zen-card flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-semibold text-[#1C1B19]">Özel</span>
              <span className="text-sm font-bold text-[#1C1B19]">%{metrics.privatePct}</span>
            </div>
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
              <div
                className="h-full rounded-full bg-[#D97E6A] transition-all duration-500"
                style={{ width: `${metrics.privatePct}%` }}
              />
            </div>

            <ul className="space-y-2.5">
              {privateTasks.map((task) =>
                editTaskId === task.id ? (
                  <li key={task.id}>
                    <form onSubmit={saveTaskEdit} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editTaskTitle}
                        onChange={(e) => setEditTaskTitle(e.target.value)}
                        autoFocus
                        className="w-full rounded-lg bg-[#F4F2ED] px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTaskId(null)}
                        className="p-1 text-[#7A7770]"
                        aria-label="İptal"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </li>
                ) : (
                  <li key={task.id} className="group flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex flex-1 items-start gap-2.5 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                          task.done
                            ? 'border-[#D97E6A] bg-[#D97E6A] text-white'
                            : 'border-black/20 bg-white'
                        }`}
                      >
                        {task.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-[13px] leading-snug ${
                          task.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTaskId(task.id)
                          setEditTaskTitle(task.title)
                        }}
                        className="text-[#9A968E] hover:text-[#1C1B19]"
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="text-[#9A968E] hover:text-[#D97E6A]"
                        aria-label="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </div>

          <form onSubmit={handleAddPrivate} className="mt-4 flex gap-2 border-t border-black/[0.05] pt-3">
            <input
              type="text"
              value={privateDraft}
              onChange={(e) => setPrivateDraft(e.target.value)}
              placeholder="+ Kişisel görev ekle..."
              className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none focus:ring-1 focus:ring-[#1C1B19]/30"
            />
          </form>
        </div>

        {/* Bakım Kartı */}
        <div className="zen-card flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onNavigate('selfcare')}
                className="font-display text-base font-semibold text-[#1C1B19] hover:underline"
              >
                Bakım
              </button>
              <span className="text-sm font-bold text-[#1C1B19]">%{metrics.selfCarePct}</span>
            </div>
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
              <div
                className="h-full rounded-full bg-[#9A8AC4] transition-all duration-500"
                style={{ width: `${metrics.selfCarePct}%` }}
              />
            </div>

            <ul className="space-y-2.5">
              {selfCarePreview.map((step) => {
                const isDone = currentDayLog.doneRoutineIds.includes(step.id)
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => toggleRoutineStep(step.id)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                            isDone
                              ? 'border-[#9A8AC4] bg-[#9A8AC4] text-white'
                              : 'border-black/20 bg-white'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-[13px] ${
                            isDone ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                          }`}
                        >
                          {step.name}
                        </span>
                      </span>
                      <span className="rounded-full bg-[#F4F2ED] px-2 py-0.5 text-[10px] font-medium text-[#7A7770]">
                        {step.tag}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('selfcare')}
            className="mt-4 w-full rounded-xl bg-[#F4F2ED] py-2 text-xs font-medium text-[#1C1B19] transition hover:bg-[#ECE9E2]"
          >
            Tüm sabah & akşam rutinini aç →
          </button>
        </div>
      </section>

      {/* 4. Alt 3'lü Bento: Günlük Program · Takipçiler · Yaklaşanlar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Saatlik Günlük Program */}
        <div className="zen-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1C1B19]">Günlük Program</h2>
            <span className="text-xs text-[#7A7770]">
              {state.schedule.filter((s) => currentDayLog.doneScheduleIds.includes(s.id)).length}/{state.schedule.length}
            </span>
          </div>

          <ul className="space-y-2">
            {state.schedule.map((block) => {
              const isDone = currentDayLog.doneScheduleIds.includes(block.id)
              if (editSchedId === block.id) {
                return (
                  <li key={block.id}>
                    <form onSubmit={saveSchedEdit} className="flex items-center gap-1.5 rounded-xl bg-[#F7F5F0] p-1.5">
                      <input
                        type="time"
                        value={editSchedTime}
                        onChange={(e) => setEditSchedTime(e.target.value)}
                        className="rounded-lg bg-white px-2 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editSchedTitle}
                        onChange={(e) => setEditSchedTitle(e.target.value)}
                        autoFocus
                        className="w-full rounded-lg bg-white px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditSchedId(null)}
                        className="p-1 text-[#7A7770]"
                        aria-label="İptal"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </li>
                )
              }
              return (
                <li
                  key={block.id}
                  className="group flex items-center justify-between gap-2 rounded-2xl px-2 py-1.5 transition hover:bg-[#F7F5F0]"
                >
                  <button
                    type="button"
                    onClick={() => toggleSchedule(block.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border transition ${
                        isDone
                          ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                          : 'border-black/20 bg-white'
                      }`}
                    >
                      {isDone && <Check className="h-3 w-3 stroke-[2.5]" />}
                    </span>
                    <span className="w-11 flex-shrink-0 text-xs font-semibold tabular-nums text-[#7A7770]">
                      {block.time}
                    </span>
                    <span
                      className={`flex-1 text-[13px] ${
                        isDone ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                      }`}
                    >
                      {block.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => {
                        setEditSchedId(block.id)
                        setEditSchedTime(block.time)
                        setEditSchedTitle(block.title)
                      }}
                      className="text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSchedule(block.id)}
                      className="text-[#9A968E] hover:text-[#D97E6A]"
                      aria-label="Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>

          <form onSubmit={handleAddSchedule} className="mt-4 flex gap-2 border-t border-black/[0.05] pt-3">
            <input
              type="time"
              value={schedTime}
              onChange={(e) => setSchedTime(e.target.value)}
              className="rounded-xl bg-[#F4F2ED] px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
            />
            <input
              type="text"
              value={schedTitle}
              onChange={(e) => setSchedTitle(e.target.value)}
              placeholder="Zaman bloğu ekle..."
              className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
            />
          </form>
        </div>

        {/* Takipçiler: Takviyeler, Su Sayacı, Enerji */}
        <div className="zen-card flex flex-col justify-between p-5">
          <div>
            <h2 className="mb-4 font-display text-base font-semibold text-[#1C1B19]">Takipçiler</h2>

            <ul className="mb-3 space-y-2.5">
              {state.trackerChecks.map((item) => {
                const isDone = currentDayLog.doneTrackerIds.includes(item.id)
                if (editTrackerId === item.id) {
                  return (
                    <li key={item.id}>
                      <form onSubmit={saveTrackerEdit} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editTrackerLabel}
                          onChange={(e) => setEditTrackerLabel(e.target.value)}
                          autoFocus
                          className="w-full rounded-lg bg-[#F4F2ED] px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditTrackerId(null)}
                          className="p-1 text-[#7A7770]"
                          aria-label="İptal"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </li>
                  )
                }
                return (
                  <li key={item.id} className="group flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTrackerCheck(item.id)}
                      className="flex flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                          isDone
                            ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                            : 'border-black/20 bg-white'
                        }`}
                      >
                        {isDone && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-[13px] ${
                          isDone ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                    <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTrackerId(item.id)
                          setEditTrackerLabel(item.label)
                        }}
                        className="text-[#9A968E] hover:text-[#1C1B19]"
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTrackerCheck(item.id)}
                        className="text-[#9A968E] hover:text-[#D97E6A]"
                        aria-label="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            <form onSubmit={handleAddTracker} className="mb-4">
              <input
                type="text"
                value={trackerDraft}
                onChange={(e) => setTrackerDraft(e.target.value)}
                placeholder="+ Takipçi ekle..."
                className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
              />
            </form>

            {/* Su Takibi */}
            <div className="rounded-2xl bg-[#F7F5F0] p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1B19]">
                  <Droplets className="h-3.5 w-3.5 text-[#5E97B8]" />
                  Su Takibi
                </span>
                <span className="text-xs font-semibold text-[#7A7770]">
                  {currentDayLog.waterGlasses} / {state.waterGoal} bardak
                </span>
              </div>
              <div className="mb-3 grid grid-cols-8 gap-1.5">
                {Array.from({ length: state.waterGoal }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-colors ${
                      i < currentDayLog.waterGlasses ? 'bg-[#5E97B8]' : 'bg-[#E1DDD3]'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => changeWater(-1)}
                  className="flex h-8 flex-1 items-center justify-center rounded-xl bg-white text-[#1C1B19] ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
                  aria-label="Su azalt"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => changeWater(1)}
                  className="flex h-8 flex-1 items-center justify-center rounded-xl bg-[#1C1B19] text-white transition hover:bg-[#33312E]"
                  aria-label="Su artır"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Enerji / Ruh Hali */}
          <div className="mt-4">
            <div className="mb-2 text-xs font-semibold text-[#7A7770]">Günlük Enerji</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F4F2ED] p-1">
              {moodOptions.map((opt) => {
                const active = currentDayLog.mood === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMood(opt.id)}
                    className={`rounded-xl py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#1C1B19] text-white shadow-xs'
                        : 'text-[#66635C] hover:text-[#1C1B19]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Yaklaşanlar & Alışkanlık Özeti */}
        <div className="zen-card flex flex-col justify-between p-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#1C1B19]">Yaklaşanlar</h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-[#7A7770] hover:text-[#1C1B19]"
              >
                Takvim →
              </button>
            </div>

            <div className="space-y-2.5">
              {state.events.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-2xl bg-[#F7F5F0] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-[13px] font-medium text-[#1C1B19]">{ev.title}</div>
                    <div className="text-[11px] text-[#7A7770]">{ev.date}</div>
                  </div>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        ev.category === 'work'
                          ? '#5B8A68'
                          : ev.category === 'fitness'
                            ? '#D49B4B'
                            : ev.category === 'selfcare'
                              ? '#9A8AC4'
                              : '#D97E6A',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-black/[0.06] bg-[#FAF9F6] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#7A7770]">Haftalık Spor Hedefi</span>
              <button
                type="button"
                onClick={() => onNavigate('fitness')}
                className="font-semibold text-[#1C1B19] hover:underline"
              >
                {state.workouts.filter((w) => w.done).length}/{state.weeklyWorkoutGoal} tamamlandı
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
