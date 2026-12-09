export function roundCurrency(val: number): number {
  if (!Number.isFinite(val)) return 0
  return Math.round(val * 100) / 100
}

export function parseTryInput(raw: string): number {
  const cleaned = raw.trim().replace(/[₺\s]/g, '')
  if (!cleaned) return NaN
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned
  const num = Number(normalized)
  if (!Number.isFinite(num)) return NaN
  return roundCurrency(num)
}

export function formatTry(amount: number): string {
  const rounded = roundCurrency(amount)
  const abs = Math.abs(rounded)
  const hasCents = Math.round(abs * 100) % 100 !== 0
  const formatted = abs.toLocaleString('tr-TR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })
  return rounded < 0 ? `-₺${formatted}` : `₺${formatted}`
}

export function formatTryInput(amount: number): string {
  const rounded = roundCurrency(amount)
  const hasCents = Math.round(Math.abs(rounded) * 100) % 100 !== 0
  return hasCents ? rounded.toFixed(2).replace('.', ',') : String(rounded)
}
