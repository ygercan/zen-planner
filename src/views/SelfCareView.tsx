import { FormEvent, useState } from 'react'
import { Check, Moon, Pencil, Plus, Sparkles, Sun, Trash2, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { RoutineStep } from '../types/planner'

export function SelfCareView() {
  const { state, metrics, toggleRoutineStep, addRoutineStep, updateRoutineStep, deleteRoutineStep } =
    usePlanner()
  const [subTab, setSubTab] = useState<'routine' | 'products'>('routine')
  const [newName, setNewName] = useState('')
  const [newNote, setNewNote] = useState('')
  const [newPeriod, setNewPeriod] = useState<RoutineStep['period']>('morning')
  const [newTag, setNewTag] = useState<RoutineStep['tag']>('Serum')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editTag, setEditTag] = useState<RoutineStep['tag']>('Serum')
  const [editNote, setEditNote] = useState('')

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    addRoutineStep(newPeriod, newName, newTag, newNote)
    setNewName('')
    setNewNote('')
  }

  const startEdit = (step: RoutineStep) => {
    setEditingId(step.id)
    setEditName(step.name)
    setEditTag(step.tag)
    setEditNote(step.productNote ?? '')
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingId || !editName.trim()) return
    updateRoutineStep(editingId, { name: editName, tag: editTag, productNote: editNote.trim() })
    setEditingId(null)
  }

  const columns: {
    period: RoutineStep['period']
    title: string
    icon: typeof Sun
  }[] = [
    { period: 'morning', title: 'Sabah Bakımı', icon: Sun },
    { period: 'night', title: 'Akşam Bakımı', icon: Moon },
    { period: 'other', title: 'Ekstra & Takviye', icon: Sparkles },
  ]

  const tagStyle: Record<RoutineStep['tag'], string> = {
    Temizle: 'bg-[#E9F1F6] text-[#3F6B85]',
    Serum: 'bg-[#EFEBF7] text-[#685796]',
    Nemlendir: 'bg-[#ECF5EF] text-[#3F6B4B]',
    SPF: 'bg-[#FCF3E4] text-[#9A6B21]',
    Takviye: 'bg-[#FBECE8] text-[#A24F3D]',
  }

  return (
    <div className="space-y-5">
      {/* Üst Başlık ve Alt Sekmeler */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-black/[0.06]">
            <button
              type="button"
              onClick={() => setSubTab('routine')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                subTab === 'routine' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Rutin
            </button>
            <button
              type="button"
              onClick={() => setSubTab('products')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                subTab === 'products' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Ürünler
            </button>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1C1B19]">Kişisel Bakım</h1>
        </div>

        <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1C1B19] ring-1 ring-black/[0.06]">
          Bugün %{metrics.selfCarePct} tamamlandı
        </span>
      </div>

      {/* Hızlı Adım Ekleme */}
      <form onSubmit={handleAdd} className="zen-card flex flex-wrap items-center gap-2.5 p-4">
        <select
          value={newPeriod}
          onChange={(e) => setNewPeriod(e.target.value as RoutineStep['period'])}
          className="rounded-xl bg-[#F4F2ED] px-3 py-2 text-xs font-medium text-[#1C1B19] focus:outline-none"
        >
          <option value="morning">Sabah Bakımı</option>
          <option value="night">Akşam Bakımı</option>
          <option value="other">Ekstra</option>
        </select>
        <select
          value={newTag}
          onChange={(e) => setNewTag(e.target.value as RoutineStep['tag'])}
          className="rounded-xl bg-[#F4F2ED] px-3 py-2 text-xs font-medium text-[#1C1B19] focus:outline-none"
        >
          <option value="Temizle">Temizle</option>
          <option value="Serum">Serum</option>
          <option value="Nemlendir">Nemlendir</option>
          <option value="SPF">SPF</option>
          <option value="Takviye">Takviye</option>
        </select>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Yeni bakım adımı ekle..."
          className="min-w-[180px] flex-1 rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-sm text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
        />
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Ürün notu (isteğe bağlı)..."
          className="min-w-[150px] rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-xs text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl bg-[#1C1B19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
        >
          <Plus className="h-3.5 w-3.5" />
          Adım Ekle
        </button>
      </form>

      {subTab === 'routine' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {columns.map((col) => {
            const Icon = col.icon
            const steps = state.routineSteps.filter((s) => s.period === col.period)
            const doneCount = steps.filter((s) => s.done).length
            return (
              <div key={col.period} className="zen-card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F4F2ED]">
                      <Icon className="h-3.5 w-3.5 text-[#1C1B19]" />
                    </span>
                    <h2 className="font-display text-base font-semibold text-[#1C1B19]">
                      {col.title}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#7A7770]">
                    {doneCount}/{steps.length}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {steps.map((step) =>
                    editingId === step.id ? (
                      <li key={step.id}>
                        <form
                          onSubmit={saveEdit}
                          className="space-y-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                        >
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            autoFocus
                            className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                          />
                          <div className="flex items-center gap-1.5">
                            <select
                              value={editTag}
                              onChange={(e) => setEditTag(e.target.value as RoutineStep['tag'])}
                              className="rounded-xl bg-white px-2 py-1 text-[11px] text-[#1C1B19] focus:outline-none"
                            >
                              <option value="Temizle">Temizle</option>
                              <option value="Serum">Serum</option>
                              <option value="Nemlendir">Nemlendir</option>
                              <option value="SPF">SPF</option>
                              <option value="Takviye">Takviye</option>
                            </select>
                            <input
                              type="text"
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                              placeholder="Ürün notu"
                              className="flex-1 rounded-xl bg-white px-2 py-1 text-[11px] text-[#1C1B19] focus:outline-none"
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
                          </div>
                        </form>
                      </li>
                    ) : (
                      <li
                        key={step.id}
                        className="group flex items-center justify-between gap-2 rounded-2xl border border-black/[0.05] px-3.5 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleRoutineStep(step.id)}
                          className="flex flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                              step.done
                                ? 'border-[#9A8AC4] bg-[#9A8AC4] text-white'
                                : 'border-black/20 bg-white'
                            }`}
                          >
                            {step.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-[13px] ${
                              step.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                            }`}
                          >
                            {step.name}
                          </span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tagStyle[step.tag]}`}
                          >
                            {step.tag}
                          </span>
                          <button
                            type="button"
                            onClick={() => startEdit(step)}
                            className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                            aria-label="Düzenle"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRoutineStep(step.id)}
                            className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#D97E6A]"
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
            )
          })}
        </div>
      ) : (
        /* Ürünler Rafı */
        <div className="zen-card p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-[#1C1B19]">
            Aktif Kullanılan Ürünler
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.routineSteps.map((step) =>
              editingId === step.id ? (
                <form
                  key={step.id}
                  onSubmit={saveEdit}
                  className="space-y-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-4"
                >
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                    className="w-full rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1B19] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Ürün notu..."
                    className="w-full rounded-xl bg-white px-3 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg px-2.5 py-1 text-xs text-[#7A7770] hover:bg-white"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#1C1B19] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Kaydet
                    </button>
                  </div>
                </form>
              ) : (
                <div
                  key={step.id}
                  className="group flex items-center justify-between rounded-2xl bg-[#F7F5F0] p-4"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="truncate text-sm font-semibold text-[#1C1B19]">{step.name}</div>
                    <div className="truncate text-xs text-[#7A7770]">
                      {step.productNote || 'Not eklenmemiş'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${tagStyle[step.tag]}`}>
                      {step.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(step)}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoutineStep(step.id)}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#D97E6A]"
                      aria-label="Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  )
}
