import { FormEvent, useState } from 'react'
import { Check, Pencil, Plus, Trash2, Wallet, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { ExpenseCategory } from '../types/planner'

const CATEGORIES: ExpenseCategory[] = ['Market', 'Yeme-İçme', 'Ulaşım', 'Kişisel', 'Faturalar']

const CAT_COLORS: Record<ExpenseCategory, string> = {
  Market: '#5B8A68',
  'Yeme-İçme': '#D49B4B',
  Ulaşım: '#5E97B8',
  Kişisel: '#9A8AC4',
  Faturalar: '#D97E6A',
}

function formatTL(val: number): string {
  return `₺${val.toLocaleString('tr-TR')}`
}

export function FinanceView() {
  const {
    state,
    addExpense,
    updateExpense,
    deleteExpense,
    toggleBill,
    addBill,
    updateBill,
    deleteBill,
    setFinanceTargets,
  } = usePlanner()
  const [period, setPeriod] = useState<'month' | 'week'>('month')
  const [amount, setAmount] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('Market')
  const [editingBudget, setEditingBudget] = useState(false)
  const [budgetDraft, setBudgetDraft] = useState(String(state.monthlyBudget))
  const [incomeDraft, setIncomeDraft] = useState(String(state.monthlyIncome))

  const [billName, setBillName] = useState('')
  const [billAmount, setBillAmount] = useState('')
  const [billDueDay, setBillDueDay] = useState('15')
  const [editBillId, setEditBillId] = useState<string | null>(null)
  const [editBillName, setEditBillName] = useState('')
  const [editBillAmount, setEditBillAmount] = useState('')
  const [editBillDay, setEditBillDay] = useState('1')

  const [editExpenseId, setEditExpenseId] = useState<string | null>(null)
  const [editExpTitle, setEditExpTitle] = useState('')
  const [editExpAmount, setEditExpAmount] = useState('')
  const [editExpCat, setEditExpCat] = useState<ExpenseCategory>('Market')

  const factor = period === 'month' ? 1 : 0.25
  const budget = Math.round(state.monthlyBudget * factor)
  const income = Math.round(state.monthlyIncome * factor)

  const expenseSum = state.expenses.reduce((s, e) => s + e.amount, 0)
  const paidBillsSum = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0)
  const totalSpent = period === 'month' ? expenseSum + paidBillsSum : expenseSum
  const remaining = budget - totalSpent

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const num = Number(amount)
    if (!title.trim() || !num || num <= 0) return
    addExpense(title, num, category)
    setAmount('')
    setTitle('')
  }

  const handleSaveBudget = (e: FormEvent) => {
    e.preventDefault()
    const b = Number(budgetDraft)
    const inc = Number(incomeDraft)
    setFinanceTargets(Number.isFinite(b) ? b : state.monthlyBudget, Number.isFinite(inc) ? inc : state.monthlyIncome)
    setEditingBudget(false)
  }

  const openBudgetEditor = () => {
    setBudgetDraft(String(state.monthlyBudget))
    setIncomeDraft(String(state.monthlyIncome))
    setEditingBudget((v) => !v)
  }

  return (
    <div className="space-y-5">
      {/* Üst Dönem Geçişi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-black/[0.06]">
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                period === 'month' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Ay
            </button>
            <button
              type="button"
              onClick={() => setPeriod('week')}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                period === 'week' ? 'bg-[#1C1B19] text-white' : 'text-[#7A7770]'
              }`}
            >
              Hafta
            </button>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1C1B19]">Aralık 2026 Finans</h1>
        </div>

        <button
          type="button"
          onClick={openBudgetEditor}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1C1B19] ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
        >
          <Pencil className="h-3.5 w-3.5 text-[#7A7770]" />
          Bütçe Düzenle
        </button>
      </div>

      {editingBudget && (
        <form
          onSubmit={handleSaveBudget}
          className="zen-card flex flex-wrap items-end gap-3 p-5"
        >
          <div className="min-w-[180px] flex-1">
            <label className="mb-1 block text-xs font-semibold text-[#7A7770]">
              Aylık Hedef Bütçe (₺)
            </label>
            <input
              type="number"
              min={0}
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              className="w-full rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-sm font-semibold text-[#1C1B19] focus:outline-none focus:ring-1 focus:ring-[#1C1B19]/30"
            />
          </div>
          <div className="min-w-[180px] flex-1">
            <label className="mb-1 block text-xs font-semibold text-[#7A7770]">
              Aylık Gelir (₺)
            </label>
            <input
              type="number"
              min={0}
              value={incomeDraft}
              onChange={(e) => setIncomeDraft(e.target.value)}
              className="w-full rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-sm font-semibold text-[#1C1B19] focus:outline-none focus:ring-1 focus:ring-[#1C1B19]/30"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingBudget(false)}
              className="rounded-xl bg-[#F4F2ED] px-4 py-2 text-xs font-semibold text-[#66635C] hover:bg-[#ECE9E2]"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1C1B19] px-5 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
            >
              Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Üst KPI Şeridi */}
      <section className="zen-card p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#7A7770]">
              <Wallet className="h-3.5 w-3.5 text-[#5B8A68]" />
              Kalan Bütçe
            </div>
            <div
              className={`font-display text-4xl font-bold tracking-tight ${
                remaining >= 0 ? 'text-[#1C1B19]' : 'text-[#D97E6A]'
              }`}
            >
              {formatTL(remaining)}
            </div>
            <div className="mt-1 text-xs text-[#7A7770]">
              Bütçe: {formatTL(budget)} · Harcanan: {formatTL(totalSpent)}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-3">
            {[
              { label: 'Gelir', val: formatTL(income), sub: 'Düzenli akış' },
              { label: 'Hedef Bütçe', val: formatTL(budget), sub: period === 'month' ? 'Aylık limit' : 'Haftalık limit' },
              { label: 'Toplam Harcanan', val: formatTL(totalSpent), sub: `${state.expenses.length} kayıt` },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#F7F5F0] p-4">
                <div className="text-xs font-medium text-[#7A7770]">{kpi.label}</div>
                <div className="mt-1 font-display text-xl font-bold text-[#1C1B19]">{kpi.val}</div>
                <div className="mt-0.5 text-[11px] text-[#8E8A82]">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alt 3 Sütun: Harcama Ekle & Dağılım · Aylık Faturalar · Günlük Kayıt */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 1. Hızlı Harcama + Nereye Gitti? */}
        <div className="space-y-4">
          <form onSubmit={handleAdd} className="zen-card space-y-3 p-5">
            <h2 className="font-display text-base font-semibold text-[#1C1B19]">Harcama Ekle</h2>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="₺0"
                className="col-span-1 rounded-xl bg-[#F4F2ED] px-3 py-2 text-sm font-semibold text-[#1C1B19] focus:outline-none"
              />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ne için?"
                className="col-span-2 rounded-xl bg-[#F4F2ED] px-3 py-2 text-sm text-[#1C1B19] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                    category === cat
                      ? 'bg-[#1C1B19] text-white'
                      : 'bg-[#F4F2ED] text-[#66635C] hover:bg-[#ECE9E2]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1C1B19] py-2.5 text-xs font-semibold text-white hover:bg-[#33312E]"
            >
              <Plus className="h-3.5 w-3.5" />
              Harcama Ekle
            </button>
          </form>

          <div className="zen-card p-5">
            <h3 className="mb-3 font-display text-sm font-semibold text-[#1C1B19]">
              Nereye Gitti?
            </h3>
            <div className="space-y-2.5">
              {CATEGORIES.map((cat) => {
                const sum = state.expenses
                  .filter((e) => e.category === cat)
                  .reduce((s, e) => s + e.amount, 0)
                const pct = expenseSum > 0 ? Math.round((sum / expenseSum) * 100) : 0
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#1C1B19]">{cat}</span>
                      <span className="text-[#7A7770]">
                        {formatTL(sum)} (%{pct})
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#ECE9E2]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: CAT_COLORS[cat] }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* 2. Aylık Faturalar */}
        <div className="zen-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1C1B19]">Aylık Faturalar</h2>
            <span className="text-xs text-[#7A7770]">
              {state.bills.filter((b) => b.paid).length}/{state.bills.length} ödendi
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              const num = Number(billAmount)
              const day = Number(billDueDay) || 1
              if (!billName.trim() || !num || num <= 0) return
              addBill(billName, num, day)
              setBillName('')
              setBillAmount('')
            }}
            className="mb-4 flex flex-wrap gap-1.5 rounded-2xl bg-[#F7F5F0] p-2.5"
          >
            <input
              type="text"
              value={billName}
              onChange={(e) => setBillName(e.target.value)}
              placeholder="Fatura adı..."
              className="min-w-[110px] flex-1 rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
            />
            <input
              type="number"
              min={1}
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              placeholder="₺"
              className="w-20 rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#1C1B19] focus:outline-none"
            />
            <input
              type="number"
              min={1}
              max={31}
              value={billDueDay}
              onChange={(e) => setBillDueDay(e.target.value)}
              title="Son ödeme günü"
              className="w-12 rounded-xl bg-white px-2 py-1.5 text-center text-xs text-[#1C1B19] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#1C1B19] px-3 py-1.5 text-xs font-semibold text-white"
              aria-label="Fatura ekle"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>

          <ul className="space-y-2.5">
            {state.bills.map((bill) =>
              editBillId === bill.id ? (
                <li key={bill.id}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const amt = Number(editBillAmount)
                      const day = Number(editBillDay) || 1
                      if (!editBillName.trim() || !amt || amt <= 0) return
                      updateBill(bill.id, { name: editBillName, amount: amt, dueDay: day })
                      setEditBillId(null)
                    }}
                    className="space-y-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                  >
                    <input
                      type="text"
                      value={editBillName}
                      onChange={(e) => setEditBillName(e.target.value)}
                      autoFocus
                      className="w-full rounded-xl bg-white px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={editBillAmount}
                        onChange={(e) => setEditBillAmount(e.target.value)}
                        className="w-24 rounded-xl bg-white px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={editBillDay}
                        onChange={(e) => setEditBillDay(e.target.value)}
                        className="w-14 rounded-xl bg-white px-2 py-1 text-center text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="ml-auto rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditBillId(null)}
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
                  key={bill.id}
                  className="group flex items-center justify-between gap-2 rounded-2xl border border-black/[0.05] px-3.5 py-3 transition hover:bg-[#FAF9F6]"
                >
                  <button
                    type="button"
                    onClick={() => toggleBill(bill.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition ${
                        bill.paid
                          ? 'border-[#5B8A68] bg-[#5B8A68] text-white'
                          : 'border-black/20 bg-white'
                      }`}
                    >
                      {bill.paid && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>
                    <div>
                      <div
                        className={`text-sm font-medium ${
                          bill.paid ? 'text-[#9A968E] line-through' : 'text-[#1C1B19]'
                        }`}
                      >
                        {bill.name}
                      </div>
                      <div className="text-[11px] text-[#7A7770]">Ayın {bill.dueDay}. günü</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#1C1B19]">
                      {formatTL(bill.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditBillId(bill.id)
                        setEditBillName(bill.name)
                        setEditBillAmount(String(bill.amount))
                        setEditBillDay(String(bill.dueDay))
                      }}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBill(bill.id)}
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

        {/* 3. Günlük Harcama Kaydı */}
        <div className="zen-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1C1B19]">Harcama Kaydı</h2>
            <span className="text-xs font-semibold text-[#1C1B19]">{formatTL(expenseSum)}</span>
          </div>

          <ul className="space-y-2">
            {state.expenses.map((ex) =>
              editExpenseId === ex.id ? (
                <li key={ex.id}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const amt = Number(editExpAmount)
                      if (!editExpTitle.trim() || !amt || amt <= 0) return
                      updateExpense(ex.id, { title: editExpTitle, amount: amt, category: editExpCat })
                      setEditExpenseId(null)
                    }}
                    className="space-y-2 rounded-2xl border border-[#1C1B19]/20 bg-[#F7F5F0] p-2.5"
                  >
                    <input
                      type="text"
                      value={editExpTitle}
                      onChange={(e) => setEditExpTitle(e.target.value)}
                      autoFocus
                      className="w-full rounded-xl bg-white px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={editExpAmount}
                        onChange={(e) => setEditExpAmount(e.target.value)}
                        className="w-20 rounded-xl bg-white px-2.5 py-1 text-xs text-[#1C1B19] focus:outline-none"
                      />
                      <select
                        value={editExpCat}
                        onChange={(e) => setEditExpCat(e.target.value as ExpenseCategory)}
                        className="flex-1 rounded-xl bg-white px-2 py-1 text-[11px] text-[#1C1B19] focus:outline-none"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#1C1B19] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditExpenseId(null)}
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
                  key={ex.id}
                  className="group flex items-center justify-between rounded-2xl bg-[#F7F5F0] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1C1B19]">{ex.title}</div>
                    <div className="text-[11px] text-[#7A7770]">
                      {ex.category} · {ex.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1C1B19]">{formatTL(ex.amount)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditExpenseId(ex.id)
                        setEditExpTitle(ex.title)
                        setEditExpAmount(String(ex.amount))
                        setEditExpCat(ex.category)
                      }}
                      className="opacity-0 transition group-hover:opacity-100 text-[#9A968E] hover:text-[#1C1B19]"
                      aria-label="Düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExpense(ex.id)}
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
      </section>
    </div>
  )
}
