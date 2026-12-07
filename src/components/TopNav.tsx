import { useEffect, useRef, useState } from 'react'
import { Download, RefreshCw, RotateCcw, Sparkles } from 'lucide-react'
import { usePlanner } from '../store/PlannerContext'
import { UpdaterStatusPayload } from '../types/electron'
import { TabId } from '../types/planner'

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Bugün' },
  { id: 'work', label: 'İş' },
  { id: 'calendar', label: 'Takvim' },
  { id: 'groceries', label: 'Alışveriş' },
  { id: 'selfcare', label: 'Bakım' },
  { id: 'fitness', label: 'Spor' },
  { id: 'habits', label: 'Alışkanlıklar' },
  { id: 'notes', label: 'Notlar' },
  { id: 'finance', label: 'Finans' },
]

export function TopNav({
  activeTab,
  onChangeTab,
}: {
  activeTab: TabId
  onChangeTab: (tab: TabId) => void
}) {
  const { metrics, exportJson, resetDemo } = usePlanner()
  const [menuOpen, setMenuOpen] = useState(false)
  const [appVersion, setAppVersion] = useState<string | null>(null)
  const [updateStatus, setUpdateStatus] = useState<UpdaterStatusPayload | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const isElectron = Boolean(window.zenApp)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  useEffect(() => {
    const api = window.zenApp
    if (!api) return
    api.getVersion().then(setAppVersion).catch(() => {})
    const unsub = api.onUpdateStatus((payload) => {
      setUpdateStatus(payload)
    })
    return unsub
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-[#F4F2ED]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Sol: Profil & Yedek Menüsü */}
        <div className="relative flex-shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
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
                <div>{isElectron ? 'Masaüstü Uygulaması' : 'Yerel Tarayıcı Deposu'}</div>
              </div>
              <div className="my-1 h-px bg-black/[0.06]" />
              {isElectron && (
                <button
                  type="button"
                  onClick={() => {
                    window.zenApp?.checkForUpdates()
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
                  resetDemo()
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#D97E6A] transition hover:bg-[#FDF3F0]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Demo Verilerini Sıfırla
              </button>
            </div>
          )}
        </div>

        {/* Orta: 9 Modüllü Siyah Hap Navigasyon */}
        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-white/85 p-1 shadow-xs ring-1 ring-black/[0.06]">
          {TABS.map((tab) => {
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

        {/* Sağ: Günlük Denge Yüzdesi */}
        <button
          type="button"
          onClick={() => onChangeTab('today')}
          className="hidden flex-shrink-0 items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1B19] shadow-xs ring-1 ring-black/[0.06] transition hover:bg-[#ECE9E2] sm:flex"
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

      {/* Uygulama İçi Güncelleme Çubuğu (Yalnızca Electron) */}
      {isElectron && updateStatus && updateStatus.state !== 'up-to-date' && (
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
                <span>Güncelleme indiriliyor... %{updateStatus.percent}</span>
              )}
              {updateStatus.state === 'downloaded' && (
                <span>
                  <strong>v{updateStatus.version}</strong> indirildi ve kuruluma hazır.
                </span>
              )}
              {updateStatus.state === 'dev' && (
                <span>Geliştirme modundasın — otomatik güncelleme paketlenmiş sürümde çalışır.</span>
              )}
              {updateStatus.state === 'error' && (
                <span className="text-[#D97E6A]">Güncelleme hatası: {updateStatus.message}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {updateStatus.state === 'available' && (
                <button
                  type="button"
                  onClick={() => window.zenApp?.downloadUpdate()}
                  className="rounded-full bg-[#1C1B19] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[#33312E]"
                >
                  İndir
                </button>
              )}
              {updateStatus.state === 'downloaded' && (
                <button
                  type="button"
                  onClick={() => window.zenApp?.installUpdate()}
                  className="rounded-full bg-[#5B8A68] px-3.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                >
                  Yeniden Başlat ve Kur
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

      {isElectron && updateStatus?.state === 'up-to-date' && (
        <div className="mx-auto max-w-[1360px] px-4 pb-2 sm:px-6">
          <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-1.5 text-xs text-[#7A7770]">
            <span>Uygulama güncel (v{appVersion ?? '0.1.0'}).</span>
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
    </header>
  )
}
