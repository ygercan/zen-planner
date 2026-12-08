import { useCallback, useEffect, useRef, useState } from 'react'
import { getVersion } from '@tauri-apps/api/app'
import { relaunch } from '@tauri-apps/plugin-process'
import { check, Update } from '@tauri-apps/plugin-updater'
import { Download, Monitor, Moon, RefreshCw, RotateCcw, Settings, Sparkles, Sun, Trash2 } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { TabId, ThemeMode } from '../types/planner'
import { SettingsModal } from './SettingsModal'

type UpdateStatus =
  | { state: 'checking' }
  | { state: 'available'; version: string }
  | { state: 'up-to-date' }
  | { state: 'downloading'; percent: number }
  | { state: 'downloaded'; version: string }
  | { state: 'error'; message: string }

function detectTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

export function TopNav({
  activeTab,
  onChangeTab,
}: {
  activeTab: TabId
  onChangeTab: (tab: TabId) => void
}) {
  const { state, metrics, modules, setThemeMode, exportJson, resetDemo, clearAllData } = usePlanner()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmClearMenu, setConfirmClearMenu] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [appVersion, setAppVersion] = useState<string | null>(null)
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus | null>(null)
  const pendingUpdateRef = useRef<Update | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const isTauri = detectTauri()

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
        setConfirmClearMenu(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleCheckUpdate = useCallback(async (quiet = false) => {
    if (!isTauri) return
    if (!quiet) setUpdateStatus({ state: 'checking' })
    try {
      const update = await check()
      if (update) {
        pendingUpdateRef.current = update
        setUpdateStatus({ state: 'available', version: update.version })
      } else {
        pendingUpdateRef.current = null
        if (!quiet) setUpdateStatus({ state: 'up-to-date' })
      }
    } catch (err) {
      if (!quiet) {
        const msg = err instanceof Error ? err.message : String(err)
        setUpdateStatus({ state: 'error', message: msg })
      }
    }
  }, [isTauri])

  const handleDownloadAndInstall = async () => {
    const update = pendingUpdateRef.current
    if (!update) return
    let totalBytes = 0
    let downloadedBytes = 0
    setUpdateStatus({ state: 'downloading', percent: 0 })
    try {
      await update.downloadAndInstall((event) => {
        if (event.event === 'Started') {
          totalBytes = event.data.contentLength ?? 0
        } else if (event.event === 'Progress') {
          downloadedBytes += event.data.chunkLength
          const pct = totalBytes > 0 ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100)) : 0
          setUpdateStatus({ state: 'downloading', percent: pct })
        } else if (event.event === 'Finished') {
          setUpdateStatus({ state: 'downloaded', version: update.version })
        }
      })
      setUpdateStatus({ state: 'downloaded', version: update.version })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setUpdateStatus({ state: 'error', message: msg })
    }
  }

  useEffect(() => {
    if (!isTauri) return
    getVersion().then(setAppVersion).catch(() => {})
    const timer = setTimeout(() => {
      handleCheckUpdate(true)
    }, 4000)
    return () => clearTimeout(timer)
  }, [isTauri, handleCheckUpdate])

  return (
    <header className="sticky top-0 z-30 bg-[#F4F2ED]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-3 md:py-3.5">
        {/* Sol: Profil & Yedek Menüsü */}
        <div className="relative flex-shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o)
              setConfirmClearMenu(false)
            }}
            title="Hesap ve Yedekleme"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#1C1B19] shadow-xs ring-1 ring-black/[0.07] transition hover:bg-[#ECE9E2]"
          >
            G
          </button>

          {menuOpen && (
            <div className="absolute left-0 mt-2 w-56 rounded-2xl border border-black/[0.07] bg-white p-1.5 shadow-lg">
              <div className="px-3 py-2 text-xs text-[#7A7770]">
                <div className="flex items-center justify-between font-semibold text-[#1C1B19]">
                  <span>Zen Planner</span>
                  {appVersion && <span className="text-[11px] font-medium text-[#7A7770]">v{appVersion}</span>}
                </div>
                <div>{isTauri ? 'Tauri Masaüstü' : 'Yerel Tarayıcı Deposu'}</div>
              </div>
              <div className="px-2 pb-1.5">
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4F2ED] p-1">
                  {(
                    [
                      { id: 'system', label: 'Sistem' },
                      { id: 'light', label: 'Açık' },
                      { id: 'dark', label: 'Koyu' },
                    ] as { id: ThemeMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemeMode(opt.id)}
                      className={`rounded-lg py-1 text-[11px] font-semibold transition ${
                        state.themeMode === opt.id
                          ? 'bg-[#1C1B19] text-white shadow-xs'
                          : 'text-[#7A7770] hover:text-[#1C1B19]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="my-1 h-px bg-black/[0.06]" />
              {isTauri && (
                <button
                  type="button"
                  onClick={() => {
                    handleCheckUpdate(false)
                    setMenuOpen(false)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1C1B19] transition hover:bg-[#F4F2ED]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#5B8A68]" />
                  Güncellemeleri Denetle
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(true)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1C1B19] transition hover:bg-[#F4F2ED]"
              >
                <Settings className="h-3.5 w-3.5 text-[#7A7770]" />
                Ayarlar & Modüller
              </button>
              <button
                type="button"
                onClick={() => {
                  exportJson()
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1C1B19] transition hover:bg-[#F4F2ED]"
              >
                <Download className="h-3.5 w-3.5 text-[#7A7770]" />
                JSON Yedek İndir
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!confirmClearMenu) {
                    setConfirmClearMenu(true)
                    return
                  }
                  clearAllData()
                  setConfirmClearMenu(false)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#D97E6A] transition hover:bg-[#FDF3F0]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmClearMenu ? 'Emin misin? Dokunarak Sil' : 'Tüm Verileri Sil'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemo()
                  setConfirmClearMenu(false)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#7A7770] transition hover:bg-[#F4F2ED] hover:text-[#1C1B19]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Demo Verilerini Yükle
              </button>
            </div>
          )}
        </div>

        {/* Orta: Modül Hap Navigasyonu */}
        <nav className="no-scrollbar order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-white/85 p-1 shadow-xs ring-1 ring-black/[0.06] md:order-none md:w-auto">
          {modules
            .filter((m) => m.enabled)
            .map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                    active
                      ? 'bg-[#1C1B19] text-white shadow-xs'
                      : 'text-[#66635C] hover:bg-[#ECE9E2]/70 hover:text-[#1C1B19]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
        </nav>

        {/* Sağ: Ayarlar, Tema Geçişi & Günlük Denge Yüzdesi */}
        <div className="flex flex-shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Ayarlar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1C1B19] shadow-xs ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
          >
            <Settings className="h-4 w-4 text-[#7A7770]" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next: Record<ThemeMode, ThemeMode> = {
                system: 'light',
                light: 'dark',
                dark: 'system',
              }
              setThemeMode(next[state.themeMode])
            }}
            title={`Tema: ${state.themeMode === 'system' ? 'Sistem (Windows)' : state.themeMode === 'light' ? 'Açık' : 'Koyu'}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1C1B19] shadow-xs ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2]"
          >
            {state.themeMode === 'system' && <Monitor className="h-4 w-4 text-[#7A7770]" />}
            {state.themeMode === 'light' && <Sun className="h-4 w-4 text-[#D49B4B]" />}
            {state.themeMode === 'dark' && <Moon className="h-4 w-4 text-[#9A8AC4]" />}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('today')}
            className="flex flex-shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1B19] shadow-xs ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2] sm:gap-2 sm:px-3.5"
            title="Günlük denge puanı"
          >
            <span
              className="h-2 w-2 rounded-full transition-colors"
              style={{
                backgroundColor:
                  metrics.dailyPct >= 75
                    ? '#5B8A68'
                    : metrics.dailyPct >= 45
                      ? '#D49B4B'
                      : '#D97E6A',
              }}
            />
            <span>%{metrics.dailyPct}</span>
          </button>
        </div>
      </div>

      {/* Uygulama İçi Güncelleme Çubuğu (Tauri) */}
      {isTauri && updateStatus && updateStatus.state !== 'up-to-date' && (
        <div className="mx-auto max-w-[1360px] px-4 pb-2 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-white px-4 py-2 text-xs shadow-xs">
            <div className="flex items-center gap-2 text-[#1C1B19]">
              <Sparkles className="h-3.5 w-3.5 text-[#5B8A68]" />
              {updateStatus.state === 'checking' && <span>Güncellemeler denetleniyor...</span>}
              {updateStatus.state === 'available' && (
                <span>
                  Yeni sürüm <strong>v{updateStatus.version}</strong> yayınlandı.
                </span>
              )}
              {updateStatus.state === 'downloading' && (
                <span>Güncelleme indiriliyor ve kuruluyor... %{updateStatus.percent}</span>
              )}
              {updateStatus.state === 'downloaded' && (
                <span>
                  <strong>v{updateStatus.version}</strong> kuruldu, uygulamak için yeniden başlat.
                </span>
              )}
              {updateStatus.state === 'error' && (
                <span className="text-[#D97E6A]">Güncelleme hatası: {updateStatus.message}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {updateStatus.state === 'available' && (
                <button
                  type="button"
                  onClick={handleDownloadAndInstall}
                  className="rounded-full bg-[#1C1B19] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[#33312E]"
                >
                  İndir ve Kur
                </button>
              )}
              {updateStatus.state === 'downloaded' && (
                <button
                  type="button"
                  onClick={() => relaunch()}
                  className="rounded-full bg-[#5B8A68] px-3.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                >
                  Yeniden Başlat
                </button>
              )}
              <button
                type="button"
                onClick={() => setUpdateStatus(null)}
                className="rounded-full px-2 py-0.5 text-[11px] text-[#7A7770] hover:bg-[#F4F2ED]"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {isTauri && updateStatus?.state === 'up-to-date' && (
        <div className="mx-auto max-w-[1360px] px-4 pb-2 sm:px-6">
          <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-1.5 text-xs text-[#7A7770]">
            <span>Uygulama güncel (v{appVersion ?? '0.3.0'}).</span>
            <button
              type="button"
              onClick={() => setUpdateStatus(null)}
              className="text-[11px] hover:text-[#1C1B19]"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  )
}
