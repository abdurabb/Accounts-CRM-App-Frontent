import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { WindowScreenControlsContext, type WindowSize } from './windowScreenContext'
import { activeWindowPath, type OpenWindow, type WindowActions } from './windowScreenState'

const DEFAULT_WIDTH = 1800
const DEFAULT_HEIGHT = 980

type WindowScreenLayerProps = {
  windows: OpenWindow[]
  actions: WindowActions
}

// Windows sit under the menu page (z-40). The open-window bar sits above it so it stays
// visible on every page, including while a menu section is open.
const WindowScreenLayer = ({ windows, actions }: WindowScreenLayerProps) => {
  const workspaceRef = useRef<HTMLDivElement>(null)
  const [workspace, setWorkspace] = useState<WindowSize | null>(null)
  const activePath = activeWindowPath(windows)
  const hasWindows = windows.length > 0

  useLayoutEffect(() => {
    const element = workspaceRef.current
    if (!element) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element
      setWorkspace((current) => (current?.width === width && current.height === height ? current : { width, height }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasWindows])

  return (
    <>
      <div
        ref={workspaceRef}
        className={`pointer-events-none fixed inset-x-0 top-12 z-30 overflow-hidden ${
          hasWindows
            ? 'bottom-[calc(var(--app-chrome-bottom)+2.5rem)]'
            : 'bottom-[var(--app-chrome-bottom)]'
        }`}
      >
        <div className="relative isolate h-full">
          {windows.map((item) => (
            <WindowScreenSlot
              key={item.screen.path}
              item={item}
              active={item.screen.path === activePath}
              workspace={workspace}
              actions={actions}
            />
          ))}
        </div>
      </div>

      {hasWindows && (
        <div
          role="toolbar"
          aria-label="Open windows"
          className="fixed inset-x-0 bottom-[var(--app-chrome-bottom)] z-50 flex h-10 items-center gap-1.5 overflow-x-auto border-t border-line bg-surface px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {windows.map(({ screen, minimized }) => {
            const active = screen.path === activePath
            return (
              <div
                key={screen.path}
                className={`flex h-8 max-w-64 shrink-0 items-stretch border text-size font-semibold ${
                  active ? 'border-accent bg-soft text-accent-ink' : 'border-field bg-stripe text-ink'
                }`}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  title={active ? `Minimize ${screen.title}` : `Show ${screen.title}`}
                  onClick={() => (active ? actions.minimize(screen.path) : actions.focus(screen.path))}
                  className="flex min-w-0 items-center gap-2 px-3 transition-colors hover:bg-hover"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-full ${
                      minimized ? 'border border-accent' : 'bg-accent'
                    }`}
                  />
                  <span className="truncate">{screen.title}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Close ${screen.title}`}
                  title={`Close ${screen.title}`}
                  onClick={() => actions.close(screen.path)}
                  className={`flex w-8 shrink-0 items-center justify-center border-l transition-colors hover:bg-danger hover:text-white ${
                    active ? 'border-accent/30' : 'border-field'
                  }`}
                >
                  <CloseIcon />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

type WindowScreenSlotProps = {
  item: OpenWindow
  active: boolean
  workspace: WindowSize | null
  actions: WindowActions
}

function WindowScreenSlot({ item, active, workspace, actions }: WindowScreenSlotProps) {
  const { screen, minimized, maximized, zIndex, cascade } = item
  const Page = screen.component

  const controls = useMemo(
    () => ({
      title: screen.title,
      active,
      minimized,
      maximized,
      zIndex,
      cascade,
      workspace,
      defaultSize: { width: screen.width ?? DEFAULT_WIDTH, height: screen.height ?? DEFAULT_HEIGHT },
      focus: () => actions.focus(screen.path),
      minimize: () => actions.minimize(screen.path),
      toggleMaximize: () => actions.toggleMaximize(screen.path),
      close: () => actions.close(screen.path),
    }),
    [screen, active, minimized, maximized, zIndex, cascade, workspace, actions],
  )

  return (
    <WindowScreenControlsContext value={controls}>
      <Page />
    </WindowScreenControlsContext>
  )
}

export default WindowScreenLayer
