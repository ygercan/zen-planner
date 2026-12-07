import { FormEvent, useState } from 'react'
import { Check, Pencil, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'

export function GroceriesView() {
  const { state, toggleGrocery, addGrocery, updateGrocery, deleteGrocery } = usePlanner()
  const [activeList, setActiveList] = useState<'weekly' | 'essentials'>('weekly')
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<'Market' | 'Ev'>('Market')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editCat, setEditCat] = useState<'Market' | 'Ev'>('Market')

  const listItems = state.groceries.filter((g) => g.listId === activeList)

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!itemName.trim()) return
    addGrocery(activeList, itemName, category)
    setItemName('')
  }

  const startEdit = (id: string, name: string, cat: 'Market' | 'Ev') => {
    setEditingId(id)
    setEditName(name)
    setEditCat(cat)
  }

  const saveEdit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingId || !editName.trim()) return
    updateGrocery(editingId, { name: editName, category: editCat })
    setEditingId(null)
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Sol: Listeler */}
      <div className="zen-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-[#7A7770]" />
          <h2 className="font-display text-base font-semibold text-[#1C1B19]">Alışveriş Listeleri</h2>
        </div>

        <div className="space-y-2">
          {[
            { id: 'weekly' as const, label: 'Haftalık Market' },
            { id: 'essentials' as const, label: 'Temel Ev İhtiyaçları' },
          ].map((list) => {
            const count = state.groceries.filter((g) => g.listId === list.id && !g.done).length
            const active = activeList === list.id
            return (
              <button
                key={list.id}
                type="button"
                onClick={() => setActiveList(list.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-[#1C1B19] text-white'
                    : 'bg-[#F7F5F0] text-[#1C1B19] hover:bg-[#ECE9E2]'
                }`}
              >
                <span>{list.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-[#7A7770]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sağ 2 Sütun: Ürün Ekleme, Düzenleme & Silme */}
      <div className="zen-card p-5 lg:col-span-2">
        <form onSubmit={handleAdd} className="mb-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Listeye ürün ekle (örn. Badem sütü)..."
            className="min-w-[200px] flex-1 rounded-xl bg-[#F4F2ED] px-4 py-2 text-sm text-[#1C1B19] placeholder:text-[#8E8A82] focus:outline-none"
          />
          <div className="inline-flex rounded-xl bg-[#F4F2ED] p-1">
            {(['Market', 'Ev'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  category === cat ? 'bg-white text-[#1C1B19] shadow-xs' : 'text-[#7A7770]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#1C1B19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Ekle
          </button>
        </form>

        {listItems.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#7A7770]">Bu listede henüz ürün yok.</p>
        ) : (
          <ul className="space-y-2">
            {listItems.map((item) =>
              editingId === item.id ? (
                <li key={item.id}>
                  <form
                    onSubmit={saveEdit}
                    className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                  >
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                      className="min-w-[160px] flex-1 rounded-xl bg-white px-3 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                    />
                    <select
                      value={editCat}
                      onChange={(e) => setEditCat(e.target.value as 'Market' | 'Ev')}
                      className="rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
                    >
                      <option value="Market">Market</option>
                      <option value="Ev">Ev</option>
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
                      className="rounded-xl p-1.5 text-[#7A7770] hover:bg-white"
                      aria-label="İptal"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </li>
              ) : (
                <li
                  key={item.id}
                  className="group flex items-center justify-between rounded-2xl border border-black/[0.05] px-4 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleGrocery(item.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-md border transition ${
                        item.done
                          ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                          : 'border-black/20 bg-white'
                      }`}
                    >
                      {item.done && <Check className="h-3 w-3 stroke-[2.5]" />}
                    </span>
                    <span
                      className={`text-sm ${
                        item.done ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F4F2ED] px-2.5 py-0.5 text-[11px] font-medium text-[#7A7770]">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(item.id, item.name, item.category)}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGrocery(item.id)}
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
        )}
      </div>
    </div>
  )
}
