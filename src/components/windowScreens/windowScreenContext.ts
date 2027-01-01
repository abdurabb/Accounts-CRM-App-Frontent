import { createContext, useContext } from 'react'

export type WindowSize = { width: number; height: number }

export type WindowScreenManager = {
  /** Opens the window for this path, or brings it forward if it is already open. Returns false when the path is not a window. */
  openWindow: (path: string) => boolean
  minimizeWindows: () => void
  hasOpenWindows: boolean
  /** Increments when a window is opened or restored, so the menu can close. */
  windowFocusId: number
}

export type WindowScreenControls = {
  title: string
  active: boolean
  minimized: boolean
  maximized: boolean
  zIndex: number
  cascade: number
  workspace: WindowSize | null
  defaultSize: WindowSize
  focus: () => void
  minimize: () => void
  toggleMaximize: () => void
  close: () => void
}

export const WindowScreenManagerContext = createContext<WindowScreenManager | null>(null)
export const WindowScreenControlsContext = createContext<WindowScreenControls | null>(null)

export function useWindowScreenManager() {
  const manager = useContext(WindowScreenManagerContext)
  if (!manager) throw new Error('useWindowScreenManager must be used inside WindowScreenProvider.')
  return manager
}

/** Lets a page control the window it is shown in, for example `const { close } = useWindowScreen()`. */
export function useWindowScreen() {
  const controls = useContext(WindowScreenControlsContext)
  if (!controls) throw new Error('useWindowScreen must be used in a page listed in windowScreenRegistry.ts.')
  return controls
}
