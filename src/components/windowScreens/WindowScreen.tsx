import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useWindowScreen, type WindowSize } from './windowScreenContext'

type Rect = WindowSize & { x: number; y: number }
type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

const MIN_WIDTH = 480
const MIN_HEIGHT = 320
const MARGIN = 8
const CASCADE_STEP = 28
const COMPACT_WIDTH = 768

const resizeHandles: { edge: Edge; className: string }[] = [
  { edge: 'n', className: 'inset-x-3 top-0 h-1.5 cursor-ns-resize' },
  { edge: 's', className: 'inset-x-3 bottom-0 h-1.5 cursor-ns-resize' },
  { edge: 'e', className: 'inset-y-3 right-0 w-1.5 cursor-ew-resize' },
  { edge: 'w', className: 'inset-y-3 left-0 w-1.5 cursor-ew-resize' },
  { edge: 'ne', className: 'top-0 right-0 size-2.5 cursor-nesw-resize' },
  { edge: 'nw', className: 'top-0 left-0 size-3 cursor-nwse-resize' },
  { edge: 'se', className: 'right-0 bottom-0 size-3.5 cursor-nwse-resize' },
  { edge: 'sw', className: 'bottom-0 left-0 size-3 cursor-nesw-resize' },
]

const controlClass =
  'flex h-full w-11 items-center justify-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40'

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

function fitRect(rect: Rect, workspace: WindowSize): Rect {
  const width = Math.min(rect.width, workspace.width)
  const height = Math.min(rect.height, workspace.height)
  return {
    width,
    height,
    x: clamp(rect.x, 0, workspace.width - width),
    y: clamp(rect.y, 0, workspace.height - height),
  }
}

function initialRect(size: WindowSize, workspace: WindowSize, cascade: number): Rect {
  const width = Math.min(size.width, workspace.width - MARGIN * 2)
  const height = Math.min(size.height, workspace.height - MARGIN * 2)
  const offset = (cascade % 6) * CASCADE_STEP
  return fitRect(
    {
      width,
      height,
      x: Math.round((workspace.width - width) / 2) + offset,
      y: Math.round((workspace.height - height) / 2) + offset,
    },
    workspace,
  )
}

function resizeRect(start: Rect, edge: Edge, dx: number, dy: number, workspace: WindowSize): Rect {
  let left = start.x
  let top = start.y
  let right = start.x + start.width
  let bottom = start.y + start.height
  if (edge.includes('w')) left = clamp(left + dx, 0, right - MIN_WIDTH)
  if (edge.includes('e')) right = clamp(right + dx, left + MIN_WIDTH, workspace.width)
  if (edge.includes('n')) top = clamp(top + dy, 0, bottom - MIN_HEIGHT)
  if (edge.includes('s')) bottom = clamp(bottom + dy, top + MIN_HEIGHT, workspace.height)
  return fitRect({ x: left, y: top, width: right - left, height: bottom - top }, workspace)
}

type WindowScreenProps = {
  children: ReactNode
  /** Overrides the title set in windowScreenRegistry.ts. */
  title?: string
  /** Keep the accessible title, but hide it from the window bar. */
  hideTitle?: boolean
}

/** Desktop-style window frame. Wrap the content of any page listed in windowScreenRegistry.ts with it. */
const WindowScreen = ({ children, title, hideTitle = false }: WindowScreenProps) => {
  const controls = useWindowScreen()
  const { active, minimized, maximized, zIndex, cascade, workspace, defaultSize } = controls
  const titleId = useId()
  const frameRef = useRef<HTMLElement>(null)
  const dragRef = useRef<{ startX: number; startY: number; start: Rect; edge?: Edge } | null>(null)
  const [savedRect, setSavedRect] = useState<Rect | null>(null)

  useEffect(() => {
    const frame = frameRef.current
    if (!active || !frame || frame.contains(document.activeElement)) return
    frame.focus({ preventScroll: true })
  }, [active])

  const compact = workspace != null && workspace.width < COMPACT_WIDTH
  const floating = workspace != null && !maximized && !compact
  const rect = floating
    ? savedRect
      ? fitRect(savedRect, workspace)
      : initialRect(defaultSize, workspace, cascade)
    : null
  const label = title ?? controls.title

  const startDrag = (event: PointerEvent<HTMLElement>, edge?: Edge) => {
    if (!rect || event.button !== 0) return
    if (!edge && (event.target as HTMLElement).closest('button')) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { startX: event.clientX, startY: event.clientY, start: rect, edge }
  }

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag || !workspace) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (dx === 0 && dy === 0) return
    setSavedRect(
      drag.edge
        ? resizeRect(drag.start, drag.edge, dx, dy, workspace)
        : fitRect({ ...drag.start, x: drag.start.x + dx, y: drag.start.y + dy }, workspace),
    )
  }

  const endDrag = () => {
    dragRef.current = null
  }

  const dragHandlers = {
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
  }

  return (
    <section
      ref={frameRef}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onPointerDownCapture={controls.focus}
      onFocusCapture={controls.focus}
      style={rect ? { zIndex, left: rect.x, top: rect.y, width: rect.width, height: rect.height } : { zIndex }}
      className={`pointer-events-auto absolute flex-col bg-surface text-size text-ink outline-none ${
        minimized ? 'hidden' : 'flex'
      } ${rect ? 'border border-line shadow-2xl' : 'inset-0'}`}
    >
      <header
        className={`flex h-9 shrink-0 items-center justify-between border-b border-line text-ink select-none ${
          active ? 'bg-soft' : 'bg-stripe'
        } ${floating ? 'cursor-move touch-none' : ''}`}
        onPointerDown={(event) => startDrag(event)}
        onDoubleClick={(event) => {
          if (compact || (event.target as HTMLElement).closest('button')) return
          controls.toggleMaximize()
        }}
        {...dragHandlers}
      >
        <h2
          id={titleId}
          className={hideTitle ? 'sr-only' : 'truncate px-3 text-heading font-semibold tracking-wide'}
        >
          {label}
        </h2>
        <div className="ml-auto flex h-full shrink-0">
          <button
            type="button"
            className={`${controlClass} hover:bg-hover`}
            aria-label={`Minimize ${label}`}
            title="Minimize"
            onClick={controls.minimize}
          >
            <Icon d="M5 12h14" />
          </button>
          {!compact && (
            <button
              type="button"
              className={`${controlClass} hover:bg-hover`}
              aria-label={maximized ? `Restore ${label}` : `Maximize ${label}`}
              title={maximized ? 'Restore' : 'Full screen'}
              onClick={controls.toggleMaximize}
            >
              <Icon d={maximized ? 'M8 8V5h11v11h-3M5 8h11v11H5z' : 'M5 5h14v14H5z'} />
            </button>
          )}
          <button
            type="button"
            className={`${controlClass} hover:bg-danger`}
            aria-label={`Close ${label}`}
            title="Close"
            onClick={controls.close}
          >
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-auto">{children}</div>

      {floating &&
        resizeHandles.map(({ edge, className }) => (
          <div
            key={edge}
            aria-hidden="true"
            className={`absolute z-20 touch-none ${className}`}
            onPointerDown={(event) => startDrag(event, edge)}
            {...dragHandlers}
          />
        ))}
    </section>
  )
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export default WindowScreen
