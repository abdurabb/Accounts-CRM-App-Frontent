import type { UserRole } from '../../types/auth'
import { canOpenWindowScreen, findWindowScreen } from './windowScreenRegistry'
import type { OpenWindow } from './windowScreenState'

const STORAGE_KEY = 'acnt-open-windows'

type StoredWindow = {
  path: string
  minimized: boolean
  maximized: boolean
  zIndex: number
  cascade: number
}

type StoredState = {
  pagePath: string
  windows: StoredWindow[]
}

function pathnameOf(path: string) {
  return path.split(/[?#]/, 1)[0] || '/'
}

function isBackgroundPath(path: string) {
  return path.startsWith('/') && !findWindowScreen(pathnameOf(path))
}

export function readWindowScreenStorage(role: UserRole | null): { pagePath: string; windows: OpenWindow[] } {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { pagePath: '/', windows: [] }
    const parsed = JSON.parse(raw) as StoredState
    const pagePath = typeof parsed.pagePath === 'string' && isBackgroundPath(parsed.pagePath) ? parsed.pagePath : '/'
    const windows = Array.isArray(parsed.windows)
      ? parsed.windows.flatMap((item) => {
          const screen = typeof item?.path === 'string' ? findWindowScreen(item.path) : undefined
          if (!screen || !canOpenWindowScreen(screen, role)) return []
          return [
            {
              screen,
              minimized: Boolean(item.minimized),
              maximized: Boolean(item.maximized),
              zIndex: Number(item.zIndex) || 1,
              cascade: Number(item.cascade) || 0,
            },
          ]
        })
      : []
    return { pagePath, windows }
  } catch {
    return { pagePath: '/', windows: [] }
  }
}

export function writeWindowScreenStorage(pagePath: string, windows: OpenWindow[]) {
  const payload: StoredState = {
    pagePath,
    windows: windows.map(({ screen, minimized, maximized, zIndex, cascade }) => ({
      path: screen.path,
      minimized,
      maximized,
      zIndex,
      cascade,
    })),
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

/** Keep the window path in the address bar without changing the page React Router is showing. */
export function maskWindowUrl(path: string, mode: 'push' | 'replace' = 'push') {
  if (window.location.pathname === path) return
  if (mode === 'push') window.history.pushState(window.history.state, '', path)
  else window.history.replaceState(window.history.state, '', path)
}

export function maskPageUrl(pagePath: string) {
  const current = window.location.pathname + window.location.search + window.location.hash
  if (current === pagePath) return
  window.history.replaceState(window.history.state, '', pagePath)
}
