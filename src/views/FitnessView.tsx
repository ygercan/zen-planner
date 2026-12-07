import { FormEvent, useState } from 'react'
import { Check, Dumbbell, Pencil, Plus, Trash2, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { WorkoutEntry } from '../types/planner'
import { getDaysInMonth, getMonthKey, getTodayIso, MONTHS_FULL_TR, parseIsoDate } from '../utils/date'

export function FitnessView() {
  const { state, toggleWorkout, addWorkout, updateWorkout, deleteWorkout } = usePlanner()
  const [activity, setActivity] = useState('')
  const [type, setType] = useState<WorkoutEntry['type']>('Kuvvet')
  const [durationMin, setDurationMin] = useState(45)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editActivity, setEditActivity] = useState('')
  const [editType, setEditType] = useState<WorkoutEntry['type']>('Kuvvet')
  const [editMin, setEditMin] = useState(45)

  const doneWorkouts = state.workouts.filter((w) => w.done)
  const totalMin = doneWorkouts.reduce((acc, w) => acc + w.durationMin, 0)

  const byType = {
    Kuvvet: doneWorkouts.filter((w) => w.type === 'Kuvvet').reduce((s, w) => s + w.durationMin, 0),
    Kardiyo: doneWorkouts.filter((w) => w.type === 'Kardiyo').reduce((s, w) => s + w.durationMin, 0),
    Mobilite: doneWorkouts.filter((w) => w.type === 'Mobilite').reduce((s, w) => s + w.durationMin, 0),
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!activity.trim()) return
    addWorkout({
      date: getTodayIso(),
      activity: activity.trim(),
      type,
      durationMin: Number(durationMin) || 30,
      done: true,
    })
    setActivity('')
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingId || !editActivity.trim()) return
    updateWorkout(editingId, {
      activity: editActivity,
      type: editType,
      durationMin: Math.max(5, Number(editMin) || 30),
    })
    setEditingId(null)
  }

  const todayIso = getTodayIso()
  const todayDt = parseIsoDate(todayIso)
  const currentMonthKey = getMonthKey(todayIso)
  const currentMonthName = MONTHS_FULL_TR[todayDt.getMonth()]
  const daysInCurrentMonth = getDaysInMonth(todayDt.getFullYear(), todayDt.getMonth())

  const activeTrainingDays = new Set(
    state.workouts
      .filter((w) => w.done && w.date.startsWith(currentMonthKey))
      .map((w) => Number(w.date.slice(8, 10))),
  )

  return (
    <div className="space-y-5">
      {/* Haftalık Hedef Hero Kartı */}
      <section className="zen-card p-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#7A7770]">
              <Dumbbell className="h-3.5 w-3.5 text-[#D49B4B]" />
              Haftalık Antrenman Hedefi
            </div>
            <div className="font-display text-4xl font-bold text-[#1C1B19]">
              {doneWorkouts.length}
              <span className="text-xl font-medium text-[#7A7770]">/{state.weeklyWorkoutGoal}</span>
            </div>
            <p className="mt-1 text-xs text-[#7A7770]">
              Toplam aktif süre: <strong className="text-[#1C1B19]">{totalMin} dk</strong>
            </p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <div className="flex justify-between text-xs font-medium text-[#7A7770]">
              <span>Kuvvet ({byType.Kuvvet} dk)</span>
              <span>Kardiyo ({byType.Kardiyo} dk)</span>
              <span>Mobilite ({byType.Mobilite} dk)</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#ECE9E2]">
              <div
                className="h-full bg-[#5B8A68] transition-all"
                style={{ width: `${totalMin ? (byType.Kuvvet / totalMin) * 100 : 0}%` }}
              />
              <div
                className="h-full bg-[#D49B4B] transition-all"
                style={{ width: `${totalMin ? (byType.Kardiyo / totalMin) * 100 : 0}%` }}
              />
              <div
                className="h-full bg-[#9A8AC4] transition-all"
                style={{ width: `${totalMin ? (byType.Mobilite / totalMin) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Sol 2 Sütun: Antrenman Kaydı Tablosu */}
        <div className="zen-card p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-base font-semibold text-[#1C1B19]">
            Antrenman Kaydı
          </h2>

          <form onSubmit={handleAdd} className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[#F7F5F0] p-3">
            <input
              type="text"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="Antrenman adı (örn. Koşu 5K)..."
              className="min-w-[180px] flex-1 rounded-xl bg-white px-3.5 py-2 text-xs text-[#1C1B19] ring-1 ring-black/[0.05] focus:outline-none"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as WorkoutEntry['type'])}
              className="rounded-xl bg-white px-3 py-2 text-xs text-[#1C1B19] ring-1 ring-black/[0.05] focus:outline-none"
            >
              <option value="Kuvvet">Kuvvet</option>
              <option value="Kardiyo">Kardiyo</option>
              <option value="Mobilite">Mobilite</option>
            </select>
            <input
              type="number"
              min={5}
              max={240}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="w-20 rounded-xl bg-white px-3 py-2 text-xs text-[#1C1B19] ring-1 ring-black/[0.05] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#1C1B19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
            >
              <Plus className="h-3.5 w-3.5" />
              Ekle
            </button>
          </form>

          <div className="space-y-2">
            {state.workouts.map((w) =>
              editingId === w.id ? (
                <form
                  key={w.id}
                  onSubmit={saveEdit}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                >
                  <input
                    type="text"
                    value={editActivity}
                    onChange={(e) => setEditActivity(e.target.value)}
                    autoFocus
                    className="min-w-[150px] flex-1 rounded-xl bg-white px-3 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                  />
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as WorkoutEntry['type'])}
                    className="rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                  >
                    <option value="Kuvvet">Kuvvet</option>
                    <option value="Kardiyo">Kardiyo</option>
                    <option value="Mobilite">Mobilite</option>
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={editMin}
                    onChange={(e) => setEditMin(Number(e.target.value))}
                    className="w-20 rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                  />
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
              ) : (
                <div
                  key={w.id}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-black/[0.05] px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleWorkout(w.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition ${
                        w.done
                          ? 'border-[#D49B4B] bg-[#D49B4B] text-white'
                          : 'border-black/20 bg-white'
                      }`}
                    >
                      {w.done && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-[#1C1B19]">{w.activity}</div>
                      <div className="text-[11px] text-[#7A7770]">{w.date}</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F4F2ED] px-2.5 py-0.5 text-[11px] font-medium text-[#66635C]">
                      {w.type}
                    </span>
                    <span className="w-12 text-right text-xs font-semibold text-[#1C1B19]">
                      {w.durationMin} dk
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(w.id)
                        setEditActivity(w.activity)
                        setEditType(w.type)
                        setEditMin(w.durationMin)
                      }}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWorkout(w.id)}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#D97E6A]"
                      aria-label="Sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>

        {/* Sağ Sütun: Bugünün Antrenmanı + Koyu Antrenman Günleri Takvimi */}
        <div className="space-y-4">
          <div className="zen-card p-5">
            <h2 className="mb-2 font-display text-base font-semibold text-[#1C1B19]">
              Bugünün Önerisi
            </h2>
            <p className="text-xs leading-relaxed text-[#7A7770]">
              Üst vücut mobilite akışı + 25 dakika tempolu yürüyüş. Nabzını 125–140 aralığında tut.
            </p>
          </div>

          <div className="rounded-3xl bg-[#1C1B19] p-5 text-white shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold">Antrenman Günleri</h2>
              <span className="text-xs text-white/60">{currentMonthName}</span>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center">
              {Array.from({ length: daysInCurrentMonth }).map((_, idx) => {
                const day = idx + 1
                const active = activeTrainingDays.has(day)
                return (
                  <div
                    key={day}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                      active ? 'bg-white text-[#1C1B19] font-bold' : 'bg-white/10 text-white/65'
                    }`}
                  >
                    {day}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
