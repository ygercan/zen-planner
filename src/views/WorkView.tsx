import { FormEvent, useEffect, useState } from 'react'
import { ArrowRight, Calendar, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { Task, TaskPriority } from '../types/planner'
import { addDays, getTodayIso } from '../utils/date'

export function WorkView() {
  const { state, weekDays, selectedDateIso, toggleTask, addTask, updateTask, deleteTask, moveCarryoverToToday } =
    usePlanner()
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day')
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState(selectedDateIso)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium')
  const [editDueDate, setEditDueDate] = useState(selectedDateIso)

  useEffect(() => {
    setDueDate(selectedDateIso)
  }, [selectedDateIso])

  const todayIso = getTodayIso()
  const tomorrowIso = addDays(todayIso, 1)

  const allWork = state.tasks.filter((t) => t.category === 'work' && !t.carryover)
  const workAgenda = allWork.filter((t) => t.dueDate === selectedDateIso)
  const upcomingWork = allWork
    .filter((t) => t.dueDate !== selectedDateIso)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const carryoverTasks = state.tasks.filter((t) => t.carryover && !t.done)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addTask(title, 'work', priority, dueDate)
    setTitle('')
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingId || !editTitle.trim()) return
    updateTask(editingId, { title: editTitle, priority: editPriority, dueDate: editDueDate })
    setEditingId(null)
  }

  const priorityBadge: Record<TaskPriority, { label: string; dot: string }> = {
    high: { label: 'Yüksek', dot: '#D97E6A' },
    medium: { label: 'Orta', dot: '#D49B4B' },
    low: { label: 'Düşük', dot: '#5B8A68' },
  }

  return (
    <div className="space-y-5">
      {/* Üst Başlık & Gün/Hafta Seçici */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-black/[0.06]">
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                viewMode === 'day' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Gün
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                viewMode === 'week' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Hafta
            </button>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1C1B19]">
            {viewMode === 'day' ? 'Bugünün İş Gündemi' : 'Haftalık İş Planı'}
          </h1>
        </div>
        <span className="text-xs font-medium text-[#7A7770]">
          {workAgenda.filter((t) => t.done).length} / {workAgenda.length} tamamlandı
        </span>
      </div>

      {viewMode === 'day' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Sol 2 Sütun: Bugünün Gündemi */}
          <div className="zen-card p-6 lg:col-span-2">
            <h2 className="mb-4 font-display text-base font-semibold text-[#1C1B19]">
              Odak Görevleri
            </h2>

            <form onSubmit={handleSubmit} className="mb-6 space-y-3 rounded-2xl bg-[#F7F5F0] p-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Yeni iş görevi ekle..."
                className="w-full rounded-xl bg-white px-4 py-2.5 text-sm text-[#1C1B19] placeholder:text-[#8E8A82] ring-1 ring-black/[0.06] focus:outline-none focus:ring-2 focus:ring-[#1C1B19]/20"
              />
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['high', 'medium', 'low'] as TaskPriority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                        priority === p
                          ? 'bg-[#1C1B19] text-white'
                          : 'bg-white text-[#66635C] ring-1 ring-black/[0.06]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: priorityBadge[p].dot }}
                      />
                      {priorityBadge[p].label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDueDate(todayIso)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      dueDate === todayIso
                        ? 'bg-[#1C1B19] text-white'
                        : 'bg-white text-[#66635C] ring-1 ring-black/[0.06]'
                    }`}
                  >
                    Bugün
                  </button>
                  <button
                    type="button"
                    onClick={() => setDueDate(tomorrowIso)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      dueDate === tomorrowIso
                        ? 'bg-[#1C1B19] text-white'
                        : 'bg-white text-[#66635C] ring-1 ring-black/[0.06]'
                    }`}
                  >
                    Yarın
                  </button>
                  <div className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs ring-1 ring-black/[0.06]">
                    <Calendar className="h-3 w-3 text-[#7A7770]" />
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="bg-transparent text-xs text-[#1C1B19] focus:outline-none"
                      aria-label="Görev tarihi"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B19] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#33312E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Görev Ekle
                </button>
              </div>
            </form>

            {workAgenda.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#7A7770]">
                {selectedDateIso === todayIso
                  ? 'Bugün için bekleyen iş görevi yok.'
                  : `${selectedDateIso} için iş görevi yok.`}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {workAgenda.map((task: Task) =>
                  editingId === task.id ? (
                    <li key={task.id}>
                      <form
                        onSubmit={saveEdit}
                        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                      >
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          autoFocus
                          className="min-w-[160px] flex-1 rounded-xl bg-white px-3 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                        />
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                        />
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                          className="rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                        >
                          <option value="high">Yüksek</option>
                          <option value="medium">Orta</option>
                          <option value="low">Düşük</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-xl bg-[#1C1B19] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 text-[#7A7770]"
                          aria-label="İptal"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </li>
                  ) : (
                    <li
                      key={task.id}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-black/[0.05] bg-white px-4 py-3 transition hover:bg-[#FAF9F6]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition ${
                            task.done
                              ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                              : 'border-black/20 bg-white'
                          }`}
                        >
                          {task.done && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-sm ${
                            task.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F2ED] px-2.5 py-0.5 text-[11px] font-medium text-[#66635C]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: priorityBadge[task.priority].dot }}
                          />
                          {priorityBadge[task.priority].label}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(task.id)
                            setEditTitle(task.title)
                            setEditPriority(task.priority)
                            setEditDueDate(task.dueDate)
                          }}
                          className="text-[#9A968E] transition hover:text-[#1C1B19] sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label="Düzenle"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="text-[#9A968E] transition hover:text-[#D97E6A] sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label="Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            )}

            {upcomingWork.length > 0 && (
              <div className="mt-6 border-t border-black/[0.06] pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-[#1C1B19]">
                    Diğer Günlere Planlananlar
                  </h3>
                  <span className="text-[11px] text-[#7A7770]">{upcomingWork.length} görev</span>
                </div>
                <ul className="space-y-2">
                  {upcomingWork.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F5F0] px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                            task.done
                              ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                              : 'border-black/20 bg-white'
                          }`}
                        >
                          {task.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                        </span>
                        <span className={`text-xs ${task.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'}`}>
                          {task.title}
                        </span>
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#7A7770]">
                          {task.dueDate}
                        </span>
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
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sağ Sütun: Devredenler + Gelecek 7 Gün */}
          <div className="space-y-4">
            <div className="zen-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#1C1B19]">Devredenler</h2>
                <span className="rounded-full bg-[#ECE9E2] px-2.5 py-0.5 text-xs font-semibold text-[#1C1B19]">
                  {carryoverTasks.length}
                </span>
              </div>
              {carryoverTasks.length === 0 ? (
                <p className="text-xs text-[#7A7770]">Devreden görev kalmadı.</p>
              ) : (
                <ul className="space-y-2.5">
                  {carryoverTasks.map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F5F0] p-3"
                    >
                      <div>
                        <div className="text-xs font-medium text-[#1C1B19]">{t.title}</div>
                        <div className="text-[11px] text-[#7A7770]">{t.dueDate}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => moveCarryoverToToday(t.id)}
                        className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C1B19] ring-1 ring-black/[0.06] transition hover:bg-[#1C1B19] hover:text-white"
                        title="Bugüne taşı"
                      >
                        Bugüne
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="zen-card p-5">
              <h2 className="mb-3 font-display text-base font-semibold text-[#1C1B19]">
                Gelecek 7 Gün
              </h2>
              <div className="space-y-2">
                {state.events
                  .filter((e) => e.category === 'work')
                  .map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-xl bg-[#F7F5F0] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#1C1B19]">{ev.title}</span>
                      <span className="text-[#7A7770]">{ev.date}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Hafta Görünümü */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((d) => {
            const dayTasks = state.tasks.filter((t) => t.category === 'work' && t.dueDate === d.iso)
            return (
              <div key={d.iso} className="zen-card flex flex-col gap-2.5 p-4">
                <div className="border-b border-black/[0.06] pb-2">
                  <div className="text-xs font-bold text-[#1C1B19]">{d.full}</div>
                  <div className="text-[11px] text-[#7A7770]">{d.dateLabel}</div>
                </div>
                {dayTasks.length === 0 ? (
                  <p className="text-[11px] text-[#9A968E]">Boş gün</p>
                ) : (
                  <ul className="space-y-2">
                    {dayTasks.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => toggleTask(t.id)}
                          className={`w-full rounded-xl p-2 text-left text-xs transition ${
                            t.done
                              ? 'bg-[#F4F2ED] text-[#9A968E] line-through'
                              : 'bg-[#EEF5F0] text-[#1C1B19]'
                          }`}
                        >
                          {t.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
