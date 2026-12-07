import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X } from 'lucide-react'
import { BillItem, ExpenseCategory, ExpenseItem, IncomeItem } from '../types/planner'
import { formatMonthLabel, getTodayIso } from '../utils/date'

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

export function FinanceReportModal({
  open,
  onClose,
  monthKey,
  incomes,
  expenses,
  bills,
  totalIncome,
  totalExpense,
  netBalance,
  savingsRate,
  monthlyBudget,
}: {
  open: boolean
  onClose: () => void
  monthKey: string
  incomes: IncomeItem[]
  expenses: ExpenseItem[]
  bills: BillItem[]
  totalIncome: number
  totalExpense: number
  netBalance: number
  savingsRate: number
  monthlyBudget: number
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const monthLabel = formatMonthLabel(monthKey)
  const expenseOnlySum = expenses.reduce((s, e) => s + e.amount, 0)
  const categories: ExpenseCategory[] = ['Market', 'Yeme-İçme', 'Ulaşım', 'Kişisel', 'Faturalar']

  return createPortal(
    <div
      id="zen-print-report-wrapper"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="zen-print-report-sheet"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-black/[0.08] bg-white p-6 text-[#1C1B19] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Üst Aksiyon Çubuğu (Yazdırmada Gizlenir) */}
        <div className="mb-6 flex items-center justify-between border-b border-black/[0.06] pb-4 print:hidden">
          <div>
            <div className="font-display text-base font-bold text-[#1C1B19]">
              Finans Raporu Önizleme
            </div>
            <div className="text-xs text-[#7A7770]">
              Yazdır penceresinden “PDF olarak kaydet” seçeneğini kullanabilirsin.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#33312E]"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF Olarak Kaydet / Yazdır
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F2ED] text-[#7A7770] hover:text-[#1C1B19]"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Rapor Başlığı */}
        <div className="mb-6 flex items-start justify-between rounded-2xl bg-[#F4F2ED] p-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#7A7770]">
              Zen Planner · Kişisel Finans Özeti
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#1C1B19]">{monthLabel}</h2>
            <p className="mt-0.5 text-xs text-[#7A7770]">
              Oluşturma tarihi: {getTodayIso()} · Hedef Bütçe: {formatTL(monthlyBudget)}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-2.5 text-right ring-1 ring-black/[0.05]">
            <div className="text-[11px] font-medium text-[#7A7770]">Net Durum</div>
            <div
              className={`font-display text-xl font-bold ${
                netBalance >= 0 ? 'text-[#5B8A68]' : 'text-[#D97E6A]'
              }`}
            >
              {formatTL(netBalance)}
            </div>
          </div>
        </div>

        {/* 4 Özet Kutusu */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Toplam Gelir', value: formatTL(totalIncome), color: '#5B8A68' },
            { label: 'Toplam Gider', value: formatTL(totalExpense), color: '#D97E6A' },
            { label: 'Net Tasarruf', value: formatTL(netBalance), color: '#1C1B19' },
            { label: 'Tasarruf Oranı', value: `%${savingsRate}`, color: '#5E97B8' },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-black/[0.06] bg-[#FAF9F6] p-3.5">
              <div className="text-[11px] font-medium text-[#7A7770]">{k.label}</div>
              <div className="mt-1 font-display text-lg font-bold" style={{ color: k.color }}>
                {k.value}
              </div>
            </div>
          ))}
        </div>

        {/* Kategori Dağılımı */}
        <div className="mb-6 rounded-2xl border border-black/[0.06] p-4">
          <h3 className="mb-3 font-display text-sm font-semibold text-[#1C1B19]">
            Kategori Bazlı Harcama Dağılımı
          </h3>
          <div className="space-y-2.5">
            {categories.map((cat) => {
              const sum = expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0)
              const pct = expenseOnlySum > 0 ? Math.round((sum / expenseOnlySum) * 100) : 0
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#1C1B19]">{cat}</span>
                    <span className="text-[#7A7770]">
                      {formatTL(sum)} (%{pct})
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#ECE9E2]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: CAT_COLORS[cat] }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Gelirler & Harcamalar Tabloları */}
        <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.06] p-4">
            <h3 className="mb-2.5 font-display text-sm font-semibold text-[#1C1B19]">
              Gelir Kalemleri ({incomes.length})
            </h3>
            {incomes.length === 0 ? (
              <p className="text-xs text-[#7A7770]">Bu ay için gelir kaydı yok.</p>
            ) : (
              <table className="w-full text-xs">
                <tbody className="divide-y divide-black/[0.05]">
                  {incomes.map((inc) => (
                    <tr key={inc.id}>
                      <td className="py-1.5 pr-2">
                        <div className="font-medium text-[#1C1B19]">{inc.title}</div>
                        <div className="text-[10px] text-[#7A7770]">
                          {inc.category} · {inc.date}
                        </div>
                      </td>
                      <td className="py-1.5 text-right font-semibold text-[#5B8A68]">
                        +{formatTL(inc.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="rounded-2xl border border-black/[0.06] p-4">
            <h3 className="mb-2.5 font-display text-sm font-semibold text-[#1C1B19]">
              Gider Kalemleri ({expenses.length})
            </h3>
            {expenses.length === 0 ? (
              <p className="text-xs text-[#7A7770]">Bu ay için harcama kaydı yok.</p>
            ) : (
              <table className="w-full text-xs">
                <tbody className="divide-y divide-black/[0.05]">
                  {expenses.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-1.5 pr-2">
                        <div className="font-medium text-[#1C1B19]">{ex.title}</div>
                        <div className="text-[10px] text-[#7A7770]">
                          {ex.category} · {ex.date}
                        </div>
                      </td>
                      <td className="py-1.5 text-right font-semibold text-[#1C1B19]">
                        -{formatTL(ex.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Aylık Sabit Faturalar */}
        <div className="rounded-2xl border border-black/[0.06] p-4">
          <h3 className="mb-2.5 font-display text-sm font-semibold text-[#1C1B19]">
            Aylık Sabit Faturalar
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {bills.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl bg-[#F7F5F0] px-3 py-2 text-xs"
              >
                <span>
                  <span className="font-medium text-[#1C1B19]">{b.name}</span>{' '}
                  <span className="text-[10px] text-[#7A7770]">
                    ({b.paid ? 'Ödendi' : `Ayın ${b.dueDay}. günü`})
                  </span>
                </span>
                <span className="font-semibold text-[#1C1B19]">{formatTL(b.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
