import type { WindowScreenConfig } from './windowScreenRegistry'

export type OpenWindow = {
  screen: WindowScreenConfig
  minimized: boolean
  maximized: boolean
  zIndex: number
  cascade: number
}

export type WindowActions = {
  focus: (path: string) => void
  minimize: (path: string) => void
  toggleMaximize: (path: string) => void
  close: (path: string) => void
}

export function activeWindowPath(windows: OpenWindow[]) {
  let top: OpenWindow | undefined
  for (const item of windows) {
    if (!item.minimized && (!top || item.zIndex > top.zIndex)) top = item
  }
  return top?.screen.path ?? null
}

function nextZIndex(windows: OpenWindow[]) {
  return Math.max(0, ...windows.map((item) => item.zIndex)) + 1
}

function patch(windows: OpenWindow[], path: string, change: Partial<OpenWindow>) {
  return windows.map((item) => (item.screen.path === path ? { ...item, ...change } : item))
}

// Windows keep their array order and stack with zIndex, so reordering never moves DOM nodes.
export function focusWindow(windows: OpenWindow[], path: string) {
  if (activeWindowPath(windows) === path) return windows
  return patch(windows, path, { minimized: false, zIndex: nextZIndex(windows) })
}

export function openWindow(windows: OpenWindow[], screen: WindowScreenConfig) {
  if (windows.some((item) => item.screen.path === screen.path)) return focusWindow(windows, screen.path)
  return [
    ...windows,
    {
      screen,
      minimized: false,
      maximized: screen.startMaximized ?? false,
      zIndex: nextZIndex(windows),
      cascade: windows.length,
    },
  ]
}

export function minimizeWindow(windows: OpenWindow[], path: string) {
  return patch(windows, path, { minimized: true })
}

export function minimizeAllWindows(windows: OpenWindow[]) {
  if (windows.every((item) => item.minimized)) return windows
  return windows.map((item) => (item.minimized ? item : { ...item, minimized: true }))
}

export function toggleMaximizeWindow(windows: OpenWindow[], path: string) {
  return windows.map((item) => (item.screen.path === path ? { ...item, maximized: !item.maximized } : item))
}

export function closeWindow(windows: OpenWindow[], path: string) {
  return windows.filter((item) => item.screen.path !== path)
}
