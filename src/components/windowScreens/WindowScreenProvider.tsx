import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'
import type { UserRole } from '../../types/auth'
import WindowScreenLayer from './WindowScreenLayer'
import { WindowScreenManagerContext } from './windowScreenContext'
import { canOpenWindowScreen, findWindowScreen, type WindowScreenConfig } from './windowScreenRegistry'
import {
  closeWindow,
  focusWindow,
  minimizeWindow,
  openWindow,
  toggleMaximizeWindow,
  type OpenWindow,
} from './windowScreenState'

type ManagerState = {
  windows: OpenWindow[]
  locationKey: string
  /** The regular page shown behind the windows. */
  pagePath: string
  /** True while the router is leaving a window path to go back to `pagePath`. */
  returning: boolean
}

function allowedScreen(path: string, role: UserRole | null): WindowScreenConfig | undefined {
  const screen = findWindowScreen(path)
  return screen && canOpenWindowScreen(screen, role) ? screen : undefined
}

function applyLocation(
  state: ManagerState,
  location: { key: string; pathname: string; search: string; hash: string },
  role: UserRole | null,
): ManagerState {
  const screen = allowedScreen(location.pathname, role)
  if (screen) {
    return { ...state, windows: openWindow(state.windows, screen), locationKey: location.key, returning: true }
  }
  return {
    windows: state.windows,
    locationKey: location.key,
    pagePath: location.pathname + location.search + location.hash,
    returning: false,
  }
}

const WindowScreenProvider = ({ children }: { children: ReactNode }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const role = useAppSelector(selectAuth).role
  const [state, setState] = useState<ManagerState>(() =>
    applyLocation({ windows: [], locationKey: location.key, pagePath: '/', returning: false }, location, role),
  )

  // Opening another page leaves every window open. Only Cancel or Close dismisses a window.
  if (state.locationKey !== location.key) {
    setState(applyLocation(state, location, role))
  }

  const { windows, pagePath, returning } = state

  useEffect(() => {
    if (returning) navigate(pagePath, { replace: true })
  }, [navigate, pagePath, returning])

  const manager = useMemo(
    () => ({
      hasOpenWindows: windows.length > 0,
      openWindow: (path: string) => {
        const screen = allowedScreen(path, role)
        if (!screen) return false
        setState((current) => ({ ...current, windows: openWindow(current.windows, screen) }))
        return true
      },
    }),
    [role, windows.length],
  )

  const actions = useMemo(() => {
    const update = (change: (windows: OpenWindow[], path: string) => OpenWindow[]) => (path: string) =>
      setState((current) => {
        const next = change(current.windows, path)
        return next === current.windows ? current : { ...current, windows: next }
      })
    return {
      focus: update(focusWindow),
      minimize: update(minimizeWindow),
      toggleMaximize: update(toggleMaximizeWindow),
      close: update(closeWindow),
    }
  }, [])

  return (
    <WindowScreenManagerContext value={manager}>
      {children}
      <WindowScreenLayer windows={windows} actions={actions} />
    </WindowScreenManagerContext>
  )
}

export default WindowScreenProvider
