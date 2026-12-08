import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown, ArrowUp, Download, RotateCcw, Trash2, Upload, X } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { ThemeMode } from '../types/planner'

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    state,
    modules,
    toggleModuleEnabled,
    moveModule,
    setThemeMode,
    setGoals,
    exportJson,
    importJson,
    resetDemo,
    clearAllData,
  } = usePlanner()

  const [waterGoalDraft, setWaterGoalDraft] = useState(state.waterGoal)
  const [workoutGoalDraft, setWorkoutGoalDraft] = useState(state.weeklyWorkoutGoal)
  const [importFeedback, setImportFeedback] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setWaterGoalDraft(state.waterGoal)
    setWorkoutGoalDraft(state.weeklyWorkoutGoal)
    setImportFeedback(null)
    setConfirmClear(false)

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, state.waterGoal, state.weeklyWorkoutGoal, onClose])

  if (!open) return null

  const enabledCount = modules.filter((m) => m.enabled).length

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const ok = importJson(text)
      setImportFeedback(ok ? 'Yedek başarıyla geri yüklendi.' : 'Geçersiz yedek dosyası.')
    } catch {
      setImportFeedback('Dosya okunamadı.')
    }
    e.target.value = ''
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="zen-card max-h-[88vh] w-full max-w-lg overflow-y-auto p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-black/[0.06] pb-3.5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1B19]">Ayarlar</h2>
            <p className="text-xs text-[#7A7770]">Modülleri, hedefleri ve görünümü özelleştir</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F2ED] text-[#7A7770] transition hover:bg-[#ECE9E2] hover:text-[#1C1B19]"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6">
          {/* 1. Modüller: Aç/Kapa ve Sıralama */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#1C1B19]">
                Modüller & Sıralama
              </h3>
              <span className="text-[11px] text-[#7A7770]">{enabledCount}/{modules.length} aktif</span>
            </div>

            <div className="space-y-1.5">
              {modules.map((mod, idx) => {
                const isLastEnabled = mod.enabled && enabledCount <= 1
                return (
                  <div
                    key={mod.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F7F5F0] px-3.5 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveModule(mod.id, 'up')}
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-[#7A7770] ring-1 ring-black/[0.06] transition hover:text-[#1C1B19] disabled:opacity-30"
                          title="Yukarı taşı"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === modules.length - 1}
                          onClick={() => moveModule(mod.id, 'down')}
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-[#7A7770] ring-1 ring-black/[0.06] transition hover:text-[#1C1B19] disabled:opacity-30"
                          title="Aşağı taşı"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          mod.enabled ? 'text-[#1C1B19]' : 'text-[#9A968E] line-through'
                        }`}
                      >
                        {mod.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isLastEnabled}
                      onClick={() => toggleModuleEnabled(mod.id)}
                      className={`relative h-6 w-11 rounded-full transition ${
                        mod.enabled ? 'bg-[#5B8A68]' : 'bg-[#D6D2C9]'
                      } ${isLastEnabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                      aria-label={`${mod.label} aç/kapa`}
                    >
                      <span
                        className={`block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                          mod.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>

          {/* 2. Görünüm (Tema) */}
          <section>
            <h3 className="mb-2 font-display text-sm font-semibold text-[#1C1B19]">Tema</h3>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F4F2ED] p-1">
              {(
                [
                  { id: 'system', label: 'Sistem (Windows)' },
                  { id: 'light', label: 'Açık (Sıcak Taş)' },
                  { id: 'dark', label: 'Koyu (Kömür)' },
                ] as { id: ThemeMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemeMode(opt.id)}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    state.themeMode === opt.id
                      ? 'bg-[#1C1B19] text-white shadow-xs'
                      : 'text-[#7A7770] hover:text-[#1C1B19]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* 3. Hedefler */}
          <section>
            <h3 className="mb-2 font-display text-sm font-semibold text-[#1C1B19]">Hedefler</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F7F5F0] p-3">
                <label className="mb-1 block text-[11px] font-semibold text-[#7A7770]">
                  Günlük Su (bardak)
                </label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={waterGoalDraft}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    setWaterGoalDraft(val)
                    if (val >= 1) setGoals(val, workoutGoalDraft)
                  }}
                  className="w-full rounded-xl bg-white px-3 py-1.5 text-sm font-semibold text-[#1C1B19] ring-1 ring-black/[0.06] focus:outline-none"
                />
              </div>
              <div className="rounded-2xl bg-[#F7F5F0] p-3">
                <label className="mb-1 block text-[11px] font-semibold text-[#7A7770]">
                  Haftalık Spor (gün)
                </label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={workoutGoalDraft}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    setWorkoutGoalDraft(val)
                    if (val >= 1) setGoals(waterGoalDraft, val)
                  }}
                  className="w-full rounded-xl bg-white px-3 py-1.5 text-sm font-semibold text-[#1C1B19] ring-1 ring-black/[0.06] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 4. Veri & Yedekleme */}
          <section>
            <h3 className="mb-2 font-display text-sm font-semibold text-[#1C1B19]">
              Veri & Yedekleme
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportJson}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-xs font-semibold text-[#1C1B19] transition hover:bg-[#ECE9E2]"
              >
                <Download className="h-3.5 w-3.5" />
                Yedek İndir (JSON)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-xs font-semibold text-[#1C1B19] transition hover:bg-[#ECE9E2]"
              >
                <Upload className="h-3.5 w-3.5" />
                Yedek Geri Yükle
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDF3F0] px-3.5 py-2 text-xs font-semibold text-[#D97E6A] transition hover:opacity-85"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Tüm Verileri Sil (Boş Başla)
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemo()
                  onClose()
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F2ED] px-3.5 py-2 text-xs font-semibold text-[#7A7770] transition hover:bg-[#ECE9E2] hover:text-[#1C1B19]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Demo Verilerini Yükle
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {confirmClear && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D97E6A]/30 bg-[#FDF3F0] px-3.5 py-2.5 text-xs">
                <span className="font-medium text-[#1C1B19]">
                  Tüm görev, not, takvim ve finans kayıtları silinsin mi?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg bg-white px-2.5 py-1 font-medium text-[#7A7770] ring-1 ring-black/[0.06] hover:text-[#1C1B19]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAllData()
                      setConfirmClear(false)
                      onClose()
                    }}
                    className="rounded-lg bg-[#D97E6A] px-2.5 py-1 font-semibold text-white hover:opacity-90"
                  >
                    Evet, Hepsini Sil
                  </button>
                </div>
              </div>
            )}
            {importFeedback && (
              <p className="mt-2 text-xs font-medium text-[#5B8A68]">{importFeedback}</p>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}
