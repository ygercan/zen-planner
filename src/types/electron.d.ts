export type UpdaterStatusPayload =
  | { state: 'checking' }
  | { state: 'available'; version: string }
  | { state: 'up-to-date' }
  | { state: 'downloading'; percent: number }
  | { state: 'downloaded'; version: string }
  | { state: 'dev' }
  | { state: 'error'; message: string }

export interface ZenAppBridge {
  getVersion: () => Promise<string>
  setThemeMode?: (mode: 'system' | 'light' | 'dark') => Promise<void>
  checkForUpdates: () => Promise<{ state: string; message?: string }>
  downloadUpdate: () => Promise<void>
  installUpdate: () => Promise<void>
  onUpdateStatus: (callback: (payload: UpdaterStatusPayload) => void) => () => void
}

declare global {
  interface Window {
    zenApp?: ZenAppBridge
  }
}
