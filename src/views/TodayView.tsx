import React, { FormEvent, useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  GripVertical,
  LayoutGrid,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { BentoSection } from '../components/BentoSection'
import { ProgressRing } from '../components/ProgressRing'
import { ZenStones } from '../components/ZenStones'
import { usePlanner } from '../store/PlannerContext'
import { BentoCardConfig, BentoCardId, MoodLevel, TabId, Task } from '../types/planner'
import {
  formatMonthLabel,
  getDayOfWeekIndex,
  getMonthKey,
  getTodayIso,
  getWeekRangeLabel,
} from '../utils/date'

function formatTry(amount: number): string {
  const abs = Math.round(Math.abs(amount)).toLocaleString('tr-TR')
  return amount < 0 ? `-₺${abs}` : `₺${abs}`
}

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
    todayLayout,
    reorderTodayCards,
    moveTodayCard,
    updateTodayCard,
    resetTodayLayout,
  } = usePlanner()

  const [workDraft, setWorkDraft] = useState('')
  const [privateDraft, setPrivateDraft] = useState('')
  const [schedTime, setSchedTime] = useState('16:00')
  const [schedTitle, setSchedTitle] = useState('')
  const [trackerDraft, setTrackerDraft] = useState('')

  // Bento düzenleme modu
  const [editMode, setEditMode] = useState(false)
  const [draggingId, setDraggingId] = useState<BentoCardId | null>(null)
  const [dragOverId, setDragOverId] = useState<BentoCardId | null>(null)
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const dragOverRef = useRef<BentoCardId | null>(null)

  // Satır içi düzenleme state'leri
  const [editTaskId, setEditTaskId] = useState<string | null>(null)
  const [editTaskTitle, setEditTaskTitle] = useState('')

  const [editSchedId, setEditSchedId] = useState<string | null>(null)
  const [editSchedTime, setEditSchedTime] = useState('09:00')
  const [editSchedTitle, setEditSchedTitle] = useState('')

  const [editTrackerId, setEditTrackerId] = useState<string | null>(null)
  const [editTrackerLabel, setEditTrackerLabel] = useState('')

  const todayIso = getTodayIso()
  const currentMonthKey = getMonthKey(todayIso)
  const selectedDay = weekDays[getDayOfWeekIndex(selectedDateIso)] ?? weekDays[0]
  const workTasks = state.tasks.filter(
    (t) => !t.carryover && t.category === 'work' && t.dueDate === selectedDay.iso,
  )
  const privateTasks = state.tasks.filter(
    (t) => !t.carryover && t.category === 'private' && t.dueDate === selectedDay.iso,
  )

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

  const handlePointerDragStart = (id: BentoCardId, e: React.PointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    setDraggingId(id)
    setDragOverId(null)
    dragOverRef.current = null
    setDragPos({ x: e.clientX, y: e.clientY })
  }

  useEffect(() => {
    if (!draggingId) return

    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'

    const handleMove = (e: PointerEvent) => {
      setDragPos({ x: e.clientX, y: e.clientY })
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      let hitId: BentoCardId | null = null
      for (const el of els) {
        const slot = (el as HTMLElement).closest?.('[data-bento-id]')
        if (slot) {
          hitId = slot.getAttribute('data-bento-id') as BentoCardId
          break
        }
      }
      const nextOver = hitId && hitId !== draggingId ? hitId : null
      dragOverRef.current = nextOver
      setDragOverId(nextOver)
    }

    const handleUp = () => {
      const targetId = dragOverRef.current
      if (targetId && targetId !== draggingId) {
        reorderTodayCards(draggingId, targetId)
      }
      dragOverRef.current = null
      setDraggingId(null)
      setDragOverId(null)
      setDragPos(null)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)

    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [draggingId, reorderTodayCards])

  const moodOptions: { id: MoodLevel; label: string }[] = [
    { id: 'low', label: 'Düşük' },
    { id: 'mid', label: 'Orta' },
    { id: 'high', label: 'Yüksek' },
  ]

  const dayRingValues = dayMetrics.map((m) => m.dailyPct)
  const visibleCards = todayLayout.filter((c) => c.visible)
  const hiddenCards = todayLayout.filter((c) => !c.visible)

  const densityPad = (density: BentoCardConfig['density']) =>
    density === 'compact' ? 'p-4' : density === 'tall' ? 'p-6' : 'p-5'

  const renderTaskCard = (
    cfg: BentoCardConfig,
    opts: {
      title: string
      accentColor: string
      pct: number
      tasks: Task[]
      draft: string
      setDraft: (v: string) => void
      onAdd: (e: FormEvent) => void
      placeholder: string
      navigateTab?: TabId
    },
  ) => {
    const isCompact = cfg.density === 'compact'
    const isTall = cfg.density === 'tall'
    const isWide = cfg.colSpan >= 8
    const displayedTasks = isCompact ? opts.tasks.slice(0, 4) : opts.tasks
    const hiddenOverflow = isCompact ? Math.max(0, opts.tasks.length - displayedTasks.length) : 0
    const doneCount = opts.tasks.filter((t) => t.done).length

    return (
      <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
        <div>
          <div className={`${isCompact ? 'mb-2' : 'mb-3'} flex items-center justify-between`}>
            {opts.navigateTab ? (
              <button
                type="button"
                onClick={() => onNavigate(opts.navigateTab!)}
                className="font-display text-base font-semibold text-[#1C1B19] hover:underline"
              >
                {opts.title}
              </button>
            ) : (
              <span className="font-display text-base font-semibold text-[#1C1B19]">{opts.title}</span>
            )}
            <div className="flex items-center gap-2">
              {isTall && (
                <span className="rounded-full bg-[#F4F2ED] px-2 py-0.5 text-[11px] font-medium text-[#7A7770]">
                  {doneCount}/{opts.tasks.length}
                </span>
              )}
              <span className="text-sm font-bold text-[#1C1B19]">%{opts.pct}</span>
            </div>
          </div>

          <div className={`${isCompact ? 'mb-3' : 'mb-4'} h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${opts.pct}%`, backgroundColor: opts.accentColor }}
            />
          </div>

          <ul
            className={
              isWide
                ? `grid grid-cols-1 gap-x-5 ${isCompact ? 'gap-y-1.5' : 'gap-y-2.5'} sm:grid-cols-2`
                : isCompact
                  ? 'space-y-1.5'
                  : isTall
                    ? 'space-y-3'
                    : 'space-y-2.5'
            }
          >
            {displayedTasks.map((task) =>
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
                      className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition"
                      style={
                        task.done
                          ? { borderColor: opts.accentColor, backgroundColor: opts.accentColor, color: '#fff' }
                          : { borderColor: 'rgba(0,0,0,0.2)', backgroundColor: '#fff' }
                      }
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

          {hiddenOverflow > 0 && (
            <div className="mt-2 text-[11px] font-medium text-[#7A7770]">+{hiddenOverflow} görev daha</div>
          )}
        </div>

        <form onSubmit={opts.onAdd} className="mt-4 flex gap-2 border-t border-black/[0.05] pt-3">
          <input
            type="text"
            value={opts.draft}
            onChange={(e) => opts.setDraft(e.target.value)}
            placeholder={opts.placeholder}
            className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none focus:ring-1 focus:ring-[#1C1B19]/30"
          />
        </form>
      </div>
    )
  }

  const renderBentoCard = (cfg: BentoCardConfig) => {
    const isCompact = cfg.density === 'compact'
    const isTall = cfg.density === 'tall'
    const isWide = cfg.colSpan >= 8

    switch (cfg.id) {
      case 'hero': {
        const dayTasks = [...workTasks, ...privateTasks]
        const doneDayTasks = dayTasks.filter((t) => t.done).length
        const doneRoutines = state.routineSteps.filter((r) =>
          currentDayLog.doneRoutineIds.includes(r.id),
        ).length

        return (
          <section
            className={`zen-card ${
              isCompact ? 'px-5 py-4' : isTall ? 'px-6 py-7 sm:px-8 sm:py-8' : 'px-6 py-6 sm:px-8 sm:py-7'
            }`}
          >
            <div
              className={
                isWide
                  ? 'grid grid-cols-1 items-center gap-6 md:grid-cols-3'
                  : 'flex flex-col justify-between gap-4'
              }
            >
              <div className="space-y-1.5">
                {!isCompact && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2ED] px-3 py-1 text-xs font-medium text-[#7A7770]">
                    <Sparkles className="h-3 w-3 text-[#5B8A68]" />
                    Günlük Özet
                  </span>
                )}
                <h1
                  className={`font-bold tracking-tight text-[#1C1B19] ${
                    isWide ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {selectedDay.full}
                </h1>
                <p className="text-sm text-[#7A7770]">{selectedDay.dateLabel} · Odak ve denge günü</p>
              </div>

              {!(cfg.colSpan === 4 && isCompact) && (
                <div className="flex justify-center">
                  <ZenStones percentage={metrics.dailyPct} />
                </div>
              )}

              <div className={`flex flex-col gap-3 ${isWide ? 'md:items-end' : ''}`}>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-display font-bold tracking-tight text-[#1C1B19] ${
                      isCompact ? 'text-4xl' : 'text-5xl'
                    }`}
                  >
                    %{metrics.dailyPct}
                  </span>
                  <span className="text-xs font-medium text-[#7A7770]">tamamlandı</span>
                </div>

                <div className={`w-full ${isWide ? 'max-w-[260px]' : ''} ${isCompact ? 'space-y-1.5' : 'space-y-2'}`}>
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
                      <span className="w-9 text-right text-xs font-semibold text-[#1C1B19]">%{bar.pct}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {isTall && (
              <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-black/[0.05] pt-4 text-center">
                <div className="rounded-2xl bg-[#F7F5F0] px-3 py-2">
                  <div className="text-[11px] text-[#7A7770]">Günün Görevleri</div>
                  <div className="text-sm font-semibold text-[#1C1B19]">
                    {doneDayTasks}/{dayTasks.length}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F7F5F0] px-3 py-2">
                  <div className="text-[11px] text-[#7A7770]">Bakım Rutini</div>
                  <div className="text-sm font-semibold text-[#1C1B19]">
                    {doneRoutines}/{state.routineSteps.length}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F7F5F0] px-3 py-2">
                  <div className="text-[11px] text-[#7A7770]">Su Hedefi</div>
                  <div className="text-sm font-semibold text-[#1C1B19]">
                    {currentDayLog.waterGlasses}/{state.waterGoal} bardak
                  </div>
                </div>
              </div>
            )}
          </section>
        )
      }

      case 'work':
        return renderTaskCard(cfg, {
          title: 'İş',
          accentColor: '#5B8A68',
          pct: metrics.workPct,
          tasks: workTasks,
          draft: workDraft,
          setDraft: setWorkDraft,
          onAdd: handleAddWork,
          placeholder: '+ İş görevi ekle...',
          navigateTab: 'work',
        })

      case 'private':
        return renderTaskCard(cfg, {
          title: 'Özel',
          accentColor: '#D97E6A',
          pct: metrics.privatePct,
          tasks: privateTasks,
          draft: privateDraft,
          setDraft: setPrivateDraft,
          onAdd: handleAddPrivate,
          placeholder: '+ Kişisel görev ekle...',
        })

      case 'selfcare': {
        const limit = isCompact ? 3 : isTall ? 8 : 4
        const preview = state.routineSteps.slice(0, limit)
        return (
          <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
            <div>
              <div className={`${isCompact ? 'mb-2' : 'mb-3'} flex items-center justify-between`}>
                <button
                  type="button"
                  onClick={() => onNavigate('selfcare')}
                  className="font-display text-base font-semibold text-[#1C1B19] hover:underline"
                >
                  Bakım
                </button>
                <span className="text-sm font-bold text-[#1C1B19]">%{metrics.selfCarePct}</span>
              </div>
              <div className={`${isCompact ? 'mb-3' : 'mb-4'} h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E2]`}>
                <div
                  className="h-full rounded-full bg-[#9A8AC4] transition-all duration-500"
                  style={{ width: `${metrics.selfCarePct}%` }}
                />
              </div>

              <ul
                className={
                  isWide
                    ? `grid grid-cols-1 gap-x-5 ${isCompact ? 'gap-y-1.5' : 'gap-y-2.5'} sm:grid-cols-2`
                    : isCompact
                      ? 'space-y-1.5'
                      : 'space-y-2.5'
                }
              >
                {preview.map((step) => {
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
                          {isTall ? `${step.period === 'morning' ? 'Sabah' : 'Akşam'} · ${step.tag}` : step.tag}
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
              className={`mt-4 w-full rounded-xl bg-[#F4F2ED] ${
                isCompact ? 'py-1.5' : 'py-2'
              } text-xs font-medium text-[#1C1B19] transition hover:bg-[#ECE9E2]`}
            >
              Tüm sabah & akşam rutinini aç →
            </button>
          </div>
        )
      }

      case 'schedule': {
        const displayedSched = isCompact ? state.schedule.slice(0, 4) : state.schedule
        const doneSchedCount = state.schedule.filter((s) =>
          currentDayLog.doneScheduleIds.includes(s.id),
        ).length
        return (
          <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
            <div>
              <div className={`${isCompact ? 'mb-3' : 'mb-4'} flex items-center justify-between`}>
                <h2 className="font-display text-base font-semibold text-[#1C1B19]">Günlük Program</h2>
                <span className="text-xs text-[#7A7770]">
                  {doneSchedCount}/{state.schedule.length}
                </span>
              </div>

              <ul
                className={
                  isWide
                    ? 'grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2'
                    : isCompact
                      ? 'space-y-1'
                      : 'space-y-2'
                }
              >
                {displayedSched.map((block) => {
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
                        {isTall && block.duration && (
                          <span className="rounded-full bg-[#F4F2ED] px-2 py-0.5 text-[10px] text-[#7A7770]">
                            {block.duration}
                          </span>
                        )}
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
            </div>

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
        )
      }

      case 'trackers': {
        const displayedTrackers = isCompact ? state.trackerChecks.slice(0, 3) : state.trackerChecks
        const waterPct = Math.min(100, Math.round((currentDayLog.waterGlasses / Math.max(1, state.waterGoal)) * 100))

        const checklistBlock = (
          <div>
            <ul className={`${isCompact ? 'mb-2 space-y-1.5' : 'mb-3 space-y-2.5'}`}>
              {displayedTrackers.map((item) => {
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

            {!isCompact && (
              <form onSubmit={handleAddTracker} className="mb-3">
                <input
                  type="text"
                  value={trackerDraft}
                  onChange={(e) => setTrackerDraft(e.target.value)}
                  placeholder="+ Takipçi ekle..."
                  className="w-full rounded-xl bg-[#F4F2ED] px-3 py-1.5 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
                />
              </form>
            )}
          </div>
        )

        const waterAndMoodBlock = (
          <div className="space-y-3">
            <div className={`rounded-2xl bg-[#F7F5F0] ${isCompact ? 'p-3' : 'p-3.5'}`}>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1B19]">
                  <Droplets className="h-3.5 w-3.5 text-[#5E97B8]" />
                  Su Takibi
                </span>
                <span className="text-xs font-semibold text-[#7A7770]">
                  {currentDayLog.waterGlasses} / {state.waterGoal} bardak{isTall ? ` (%${waterPct})` : ''}
                </span>
              </div>
              <div className="mb-2.5 grid grid-cols-8 gap-1.5">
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

            <div>
              <div className="mb-1.5 text-xs font-semibold text-[#7A7770]">Günlük Enerji</div>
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
        )

        return (
          <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
            <div>
              <div className={`${isCompact ? 'mb-3' : 'mb-4'} flex items-center justify-between`}>
                <h2 className="font-display text-base font-semibold text-[#1C1B19]">Takipçiler</h2>
                {isTall && (
                  <button
                    type="button"
                    onClick={() => onNavigate('habits')}
                    className="text-xs font-medium text-[#7A7770] hover:text-[#1C1B19]"
                  >
                    {state.habits.length} alışkanlık →
                  </button>
                )}
              </div>

              {isWide ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {checklistBlock}
                  {waterAndMoodBlock}
                </div>
              ) : (
                <>
                  {checklistBlock}
                  {waterAndMoodBlock}
                </>
              )}
            </div>
          </div>
        )
      }

      case 'upcoming': {
        const evLimit = isCompact ? 2 : isTall ? 6 : 4
        const visibleEvents = state.events.slice(0, evLimit)
        return (
          <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
            <div>
              <div className={`${isCompact ? 'mb-3' : 'mb-4'} flex items-center justify-between`}>
                <h2 className="font-display text-base font-semibold text-[#1C1B19]">Yaklaşanlar</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('calendar')}
                  className="text-xs font-medium text-[#7A7770] hover:text-[#1C1B19]"
                >
                  Takvim →
                </button>
              </div>

              <div className={isWide ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2' : 'space-y-2.5'}>
                {visibleEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`flex items-center justify-between rounded-2xl bg-[#F7F5F0] px-3.5 ${
                      isCompact ? 'py-2' : 'py-2.5'
                    }`}
                  >
                    <div>
                      <div className="text-[13px] font-medium text-[#1C1B19]">{ev.title}</div>
                      <div className="text-[11px] text-[#7A7770]">{ev.date}</div>
                    </div>
                    <span
                      className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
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

            <div className="mt-4 space-y-2">
              {isTall && (
                <div className="rounded-2xl border border-black/[0.06] bg-[#FAF9F6] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#7A7770]">Aktif Alışkanlıklar</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('habits')}
                      className="font-semibold text-[#1C1B19] hover:underline"
                    >
                      {state.habits.length} takip ediliyor →
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-black/[0.06] bg-[#FAF9F6] p-3.5">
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
          </div>
        )
      }

      case 'finance': {
        const monthExpenses = state.expenses.filter((e) => e.date.startsWith(currentMonthKey))
        const monthIncomes = state.incomes.filter((i) => i.date.startsWith(currentMonthKey))
        const expensesSum = monthExpenses.reduce((s, e) => s + e.amount, 0)
        const paidBillsSum = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0)
        const totalSpent = expensesSum + paidBillsSum
        const recordedIncomeSum = monthIncomes.reduce((s, i) => s + i.amount, 0)
        const effectiveIncome = recordedIncomeSum > 0 ? recordedIncomeSum : state.monthlyIncome
        const netBalance = effectiveIncome - totalSpent
        const budgetRemaining = state.monthlyBudget - totalSpent
        const spentPct =
          state.monthlyBudget > 0
            ? Math.min(100, Math.round((totalSpent / state.monthlyBudget) * 100))
            : 0
        const unpaidBills = state.bills.filter((b) => !b.paid)

        const overviewSection = (
          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <div>
                <div className="text-[11px] font-medium text-[#7A7770]">
                  {formatMonthLabel(currentMonthKey)} · Net Bakiye
                </div>
                <div className="font-display text-2xl font-bold tracking-tight text-[#1C1B19]">
                  {formatTry(netBalance)}
                </div>
              </div>
              <span className="rounded-full bg-[#F4F2ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#1C1B19]">
                %{spentPct} bütçe
              </span>
            </div>

            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${spentPct}%`,
                  backgroundColor: spentPct >= 90 ? '#D97E6A' : '#5B8A68',
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#7A7770]">
              <span>Harcanan: {formatTry(totalSpent)}</span>
              <span>Hedef: {formatTry(state.monthlyBudget)}</span>
            </div>
          </div>
        )

        const detailSection = !isCompact && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#F7F5F0] p-2.5">
                <div className="text-[10px] text-[#7A7770]">Gelir</div>
                <div className="text-xs font-semibold text-[#1C1B19]">{formatTry(effectiveIncome)}</div>
              </div>
              <div className="rounded-2xl bg-[#F7F5F0] p-2.5">
                <div className="text-[10px] text-[#7A7770]">Gider</div>
                <div className="text-xs font-semibold text-[#1C1B19]">{formatTry(totalSpent)}</div>
              </div>
              <div className="rounded-2xl bg-[#F7F5F0] p-2.5">
                <div className="text-[10px] text-[#7A7770]">Kalan</div>
                <div
                  className={`text-xs font-semibold ${
                    budgetRemaining < 0 ? 'text-[#D97E6A]' : 'text-[#5B8A68]'
                  }`}
                >
                  {formatTry(budgetRemaining)}
                </div>
              </div>
            </div>

            {isTall && unpaidBills.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#7A7770]">Ödenmemiş Faturalar</div>
                {unpaidBills.slice(0, 3).map((bill) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between rounded-xl bg-[#F7F5F0] px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-[#1C1B19]">{bill.name}</span>
                    <span className="text-[#7A7770]">
                      {bill.dueDay}. gün · <strong className="text-[#1C1B19]">{formatTry(bill.amount)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

        return (
          <div className={`zen-card flex flex-col justify-between ${densityPad(cfg.density)}`}>
            <div>
              <div className={`${isCompact ? 'mb-2.5' : 'mb-3.5'} flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-[#5B8A68]" />
                  <h2 className="font-display text-base font-semibold text-[#1C1B19]">Finans Özeti</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('finance')}
                  className="text-xs font-medium text-[#7A7770] hover:text-[#1C1B19]"
                >
                  Finans →
                </button>
              </div>

              {isWide && detailSection ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {overviewSection}
                  {detailSection}
                </div>
              ) : (
                <div className="space-y-3">
                  {overviewSection}
                  {detailSection}
                </div>
              )}
            </div>

            {unpaidBills.length > 0 && !isTall && (
              <div className="mt-3 rounded-xl bg-[#FAF9F6] px-3 py-2 text-[11px] text-[#7A7770]">
                {unpaidBills.length} ödenmemiş fatura · Toplam{' '}
                <strong className="text-[#1C1B19]">
                  {formatTry(unpaidBills.reduce((s, b) => s + b.amount, 0))}
                </strong>
              </div>
            )}
          </div>
        )
      }
    }
  }

  return (
    <div className="space-y-5">
      {/* Haftalık Gün Şeridi + Düzen Özelleştirme */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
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

          <div className="flex items-center gap-2">
            {editMode && (
              <button
                type="button"
                onClick={resetTodayLayout}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#7A7770] ring-1 ring-black/[0.06] transition hover:text-[#1C1B19]"
              >
                <RotateCcw className="h-3 w-3" />
                Varsayılana Sıfırla
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition ${
                editMode
                  ? 'bg-[#1C1B19] text-white'
                  : 'bg-white text-[#66635C] ring-1 ring-black/[0.06] hover:text-[#1C1B19]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {editMode ? 'Bitti' : 'Düzeni Özelleştir'}
            </button>
          </div>
        </div>

        {/* Gizli Kartları Geri Ekleme Şeridi (Sadece düzenleme modunda) */}
        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F6] px-3.5 py-2.5 text-xs ring-1 ring-black/[0.06]">
            <span className="text-[#7A7770]">
              Kartları sürükleyip bırakabilir, genişlik (<strong className="text-[#1C1B19]">1/3 – Tam</strong>) ve
              yükseklik (<strong className="text-[#1C1B19]">K / N / G</strong>) seçebilirsiniz.
            </span>
            {hiddenCards.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#7A7770]">Gizli kartlar:</span>
                {hiddenCards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateTodayCard(c.id, { visible: true })}
                    className="inline-flex items-center gap-1 rounded-full bg-[#ECE9E2] px-2.5 py-1 text-[11px] font-medium text-[#1C1B19] transition hover:bg-[#E1DDD3]"
                  >
                    <Plus className="h-3 w-3" />
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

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

      {/* Modüler 12-Sütunlu Bento Grid */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {visibleCards.map((cfg, idx) => (
          <BentoSection
            key={cfg.id}
            config={cfg}
            editMode={editMode}
            isDragging={draggingId === cfg.id}
            isDragOver={dragOverId === cfg.id}
            canMovePrev={idx > 0}
            canMoveNext={idx < visibleCards.length - 1}
            canHide={visibleCards.length > 1}
            onPointerDragStart={handlePointerDragStart}
            onMove={moveTodayCard}
            onUpdate={updateTodayCard}
          >
            {renderBentoCard(cfg)}
          </BentoSection>
        ))}
      </section>

      {draggingId && dragPos && (
        <div
          className="pointer-events-none fixed z-50 flex items-center gap-1.5 rounded-full bg-[#1C1B19] px-3 py-1.5 text-xs font-medium text-white shadow-lg"
          style={{ left: dragPos.x + 14, top: dragPos.y + 14 }}
        >
          <GripVertical className="h-3.5 w-3.5 opacity-75" />
          <span>{todayLayout.find((c) => c.id === draggingId)?.label}</span>
        </div>
      )}
    </div>
  )
}
