import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'
import type { UserRole } from '../../types/auth'
import WindowScreenLayer from './WindowScreenLayer'
import { WindowScreenManagerContext } from './windowScreenContext'
import { canOpenWindowScreen, findWindowScreen, type WindowScreenConfig } from './windowScreenRegistry'
import {
  maskPageUrl,
  maskWindowUrl,
  readWindowScreenStorage,
  writeWindowScreenStorage,
} from './windowScreenStorage'
import {
  activeWindowPath,
  closeWindow,
  focusWindow,
  minimizeAllWindows,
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
  /** True while the router is leaving a window path to remount `pagePath`. */
  returning: boolean
  /** After that remount, put the window path back in the address bar. */
  restoreWindowUrl: boolean
}

function allowedScreen(path: string, role: UserRole | null): WindowScreenConfig | undefined {
  const screen = findWindowScreen(path)
  return screen && canOpenWindowScreen(screen, role) ? screen : undefined
}

function pagePathFrom(location: { pathname: string; search: string; hash: string }) {
  return location.pathname + location.search + location.hash
}

function applyLocation(
  state: ManagerState,
  location: { key: string; pathname: string; search: string; hash: string },
  role: UserRole | null,
  minimizeOnPage = true,
): ManagerState {
  const screen = allowedScreen(location.pathname, role)
  if (screen) {
    return {
      ...state,
      windows: openWindow(state.windows, screen),
      locationKey: location.key,
      returning: true,
      restoreWindowUrl: true,
    }
  }
  // A real page change puts windows on the taskbar so the new page is visible.
  // The bounce back from a window URL is not a page change, so those windows stay open.
  const minimize = minimizeOnPage && !state.returning
  return {
    windows: minimize ? minimizeAllWindows(state.windows) : state.windows,
    locationKey: location.key,
    pagePath: pagePathFrom(location),
    returning: false,
    restoreWindowUrl: state.returning ? state.restoreWindowUrl : false,
  }
}

function initialState(
  location: { key: string; pathname: string; search: string; hash: string },
  role: UserRole | null,
): ManagerState {
  const stored = readWindowScreenStorage(role)
  return applyLocation(
    {
      windows: stored.windows,
      locationKey: location.key,
      pagePath: stored.pagePath,
      returning: false,
      restoreWindowUrl: false,
    },
    location,
    role,
    false,
  )
}

const WindowScreenProvider = ({ children }: { children: ReactNode }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const role = useAppSelector(selectAuth).role
  const [state, setState] = useState<ManagerState>(() => initialState(location, role))
  const stateRef = useRef(state)
  stateRef.current = state

  // Opening another page minimizes windows. Only Cancel or Close dismisses a window.
  if (state.locationKey !== location.key) {
    setState(applyLocation(state, location, role))
  }

  const { windows, pagePath, returning, restoreWindowUrl } = state

  useEffect(() => {
    writeWindowScreenStorage(pagePath, windows)
  }, [pagePath, windows])

  useEffect(() => {
    if (returning) navigate(pagePath, { replace: true })
  }, [navigate, pagePath, returning])

  useEffect(() => {
    if (returning || !restoreWindowUrl) return
    const activePath = activeWindowPath(windows)
    if (activePath) maskWindowUrl(activePath, 'replace')
    setState((current) => (current.restoreWindowUrl ? { ...current, restoreWindowUrl: false } : current))
  }, [restoreWindowUrl, returning, windows])

  const [windowFocusId, setWindowFocusId] = useState(0)

  const manager = useMemo(
    () => ({
      hasOpenWindows: windows.length > 0,
      windowFocusId,
      minimizeWindows: () => {
        setState((current) => {
          const next = minimizeAllWindows(current.windows)
          return next === current.windows ? current : { ...current, windows: next }
        })
      },
      openWindow: (path: string) => {
        const screen = allowedScreen(path, role)
        if (!screen) return false
        setState((current) => ({ ...current, windows: openWindow(current.windows, screen) }))
        setWindowFocusId((current) => current + 1)
        maskWindowUrl(screen.path)
        return true
      },
    }),
    [role, windowFocusId, windows.length],
  )

  const actions = useMemo(() => {
    const update = (change: (windows: OpenWindow[], path: string) => OpenWindow[]) => (path: string) =>
      setState((current) => {
        const next = change(current.windows, path)
        return next === current.windows ? current : { ...current, windows: next }
      })

    return {
      focus: (path: string) => {
        update(focusWindow)(path)
        setWindowFocusId((current) => current + 1)
        maskWindowUrl(path)
      },
      minimize: update(minimizeWindow),
      toggleMaximize: update(toggleMaximizeWindow),
      close: (path: string) => {
        const current = stateRef.current
        const nextWindows = closeWindow(current.windows, path)
        setState(nextWindows === current.windows ? current : { ...current, windows: nextWindows })
        const nextActive = activeWindowPath(nextWindows)
        if (nextActive) maskWindowUrl(nextActive, 'replace')
        else maskPageUrl(current.pagePath)
      },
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
