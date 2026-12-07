import { FormEvent, useState } from 'react'
import { Check, Flame, Pencil, Plus, Trash2, X } from 'lucide-react'
import { WEEK_DAYS } from '../data/seedData'
import { usePlanner } from '../store/PlannerContext'

export function HabitsView() {
  const { state, toggleHabitDay, addHabit, updateHabit, deleteHabit } = usePlanner()
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addHabit(name)
    setName('')
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingId || !editName.trim()) return
    updateHabit(editingId, editName)
    setEditingId(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1B19]">Alışkanlık Zinciri</h1>
          <p className="text-xs text-[#7A7770]">Küçük günlük adımlar büyük ritmi oluşturur.</p>
        </div>

        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Yeni alışkanlık ekle..."
            className="rounded-full bg-white px-4 py-2 text-xs text-[#1C1B19] ring-1 ring-black/[0.06] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-[#1C1B19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Ekle
          </button>
        </form>
      </div>

      <div className="zen-card overflow-x-auto p-5">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-b border-black/[0.06] text-left text-xs font-semibold text-[#7A7770]">
              <th className="pb-3 pr-4">Alışkanlık</th>
              {WEEK_DAYS.map((d) => (
                <th key={d.short} className="pb-3 text-center">
                  {d.short}
                </th>
              ))}
              <th className="pb-3 text-center">Seri</th>
              <th className="pb-3 text-right">Oran</th>
              <th className="pb-3 w-16" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.04]">
            {state.habits.map((habit) => {
              const doneCount = habit.days.filter(Boolean).length
              const pct = Math.round((doneCount / 7) * 100)
              return (
                <tr key={habit.id} className="group">
                  <td className="py-3.5 pr-4 text-sm font-medium text-[#1C1B19]">
                    {editingId === habit.id ? (
                      <form onSubmit={saveEdit} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          autoFocus
                          className="rounded-lg bg-[#F4F2ED] px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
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
                      habit.name
                    )}
                  </td>
                  {habit.days.map((done, idx) => (
                    <td key={idx} className="py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleHabitDay(habit.id, idx)}
                        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          done
                            ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                            : 'border-black/15 bg-[#FAF9F6] text-transparent hover:border-black/30'
                        }`}
                        aria-label={`${habit.name} - ${WEEK_DAYS[idx].full}`}
                      >
                        <Check className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </td>
                  ))}
                  <td className="py-3.5 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF3E4] px-2.5 py-0.5 text-xs font-semibold text-[#9A6B21]">
                      <Flame className="h-3 w-3" />
                      {doneCount} gün
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-xs font-bold text-[#1C1B19]">%{pct}</td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(habit.id)
                          setEditName(habit.name)
                        }}
                        className="text-[#9A968E] hover:text-[#1C1B19]"
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHabit(habit.id)}
                        className="text-[#9A968E] hover:text-[#D97E6A]"
                        aria-label="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
