import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'
import {
  canSeeMenu,
  canSeeMenuItem,
  isDirectMenu,
  menus,
  type MenuIcon,
  type MenuItem,
} from './menus'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

const menuTextClass = 'text-heading font-medium'

const Sidebar = ({ open, onClose }: SidebarProps) => {
  const { pathname } = useLocation()
  const role = useAppSelector(selectAuth).role
  const visibleMenus = menus.filter((menu) => canSeeMenu(menu, role))
  const activeMenuId = visibleMenus.find(
    (menu) =>
      !isDirectMenu(menu) &&
      menu.sections.some((section) =>
        section.items.some((item) => item.to === pathname && canSeeMenuItem(item, role)),
      ),
  )?.id
  const firstGroupId = visibleMenus.find((menu) => !isDirectMenu(menu))?.id ?? null
  const [openId, setOpenId] = useState<string | null>(activeMenuId ?? firstGroupId)
  const [openSectionKey, setOpenSectionKey] = useState<string | null>(null)

  useEffect(() => {
    setOpenSectionKey(null)
  }, [pathname, openId])

  useEffect(() => {
    if (open) return
    if (window.matchMedia('(max-width: 1023px)').matches) setOpenSectionKey(null)
  }, [open])

  const closeSidebar = () => {
    setOpenSectionKey(null)
    onClose()
  }

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-x-0 top-16 bottom-12 z-30 bg-scrim/30 lg:hidden"
          aria-label="Close menu"
          onClick={closeSidebar}
        />
      )}
      <aside
        className={`fixed top-16 bottom-12 left-0 z-40 flex w-64 flex-col border-r border-line bg-canvas px-3 py-4 text-ink transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {visibleMenus.map((menu) => {
            if (isDirectMenu(menu)) {
              return (
                <NavLink
                  key={menu.id}
                  to={menu.to}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 ${menuTextClass} transition ${
                      isActive ? 'bg-soft text-ink' : 'text-ink-soft hover:bg-hover'
                    }`
                  }
                >
                  <ItemIcon name={menu.icon} />
                  {menu.label}
                </NavLink>
              )
            }

            const isOpen = openId === menu.id
            const containsActive = activeMenuId === menu.id

            return (
              <div key={menu.id}>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${menuTextClass} transition ${
                    isOpen || containsActive ? 'bg-soft text-ink' : 'text-ink-soft hover:bg-hover'
                  }`}
                  aria-expanded={isOpen}
                  aria-controls={`menu-${menu.id}`}
                  onClick={() => setOpenId(isOpen ? null : menu.id)}
                >
                  <span>{menu.label}</span>
                  <Chevron open={isOpen} />
                </button>
                {isOpen && menu.sections.length > 0 && (
                  <div id={`menu-${menu.id}`} className="mt-1 mb-2 ml-3 space-y-0.5 border-l border-line pl-2">
                    {menu.sections.map((section, index) => {
                      const visibleItems = section.items.filter((item) => canSeeMenuItem(item, role))
                      if (visibleItems.length === 0) return null

                      if (!section.title) {
                        return (
                          <div key={index} className="space-y-0.5">
                            {visibleItems.map((item) => (
                              <MenuItemLink key={item.to} item={item} onNavigate={closeSidebar} />
                            ))}
                          </div>
                        )
                      }

                      const sectionKey = `${menu.id}:${section.title}`

                      return (
                        <SectionTitle
                          key={sectionKey}
                          title={section.title}
                          items={visibleItems}
                          pathname={pathname}
                          open={openSectionKey === sectionKey}
                          onOpen={() => setOpenSectionKey(sectionKey)}
                          onClose={() => setOpenSectionKey((current) => (current === sectionKey ? null : current))}
                          onNavigate={closeSidebar}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

function MenuItemLink({ item, onNavigate }: { item: MenuItem; onNavigate: () => void }) {
  return (
    <NavLink
      to={item.to}
      end
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 ${menuTextClass} transition ${
          isActive ? 'bg-soft text-ink' : 'text-ink-soft hover:bg-hover'
        }`
      }
    >
      <ItemIcon name={item.icon} />
      {item.label}
    </NavLink>
  )
}

type SectionTitleProps = {
  title: string
  items: MenuItem[]
  pathname: string
  open: boolean
  onOpen: () => void
  onClose: () => void
  onNavigate: () => void
}

function SectionTitle({ title, items, pathname, open, onOpen, onClose, onNavigate }: SectionTitleProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<number | null>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const containsActive = items.some((item) => item.to === pathname)

  const clearCloseTimer = () => {
    if (closeTimer.current != null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const placeFlyout = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return

    const width = 240
    const estimatedHeight = Math.min(items.length * 40 + 12, window.innerHeight - 80)
    let top = rect.top
    const maxTop = window.innerHeight - estimatedHeight - 56
    if (top > maxTop) top = Math.max(68, maxTop)

    let left = rect.right + 4
    if (left + width > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - width - 8)
    }

    setCoords({ top, left })
  }

  const openFlyout = () => {
    clearCloseTimer()
    placeFlyout()
    onOpen()
  }

  const scheduleClose = () => {
    clearCloseTimer()
    closeTimer.current = window.setTimeout(() => onClose(), 140)
  }

  useEffect(() => {
    return () => clearCloseTimer()
  }, [])

  useEffect(() => {
    if (!open) return

    const update = () => placeFlyout()
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || flyoutRef.current?.contains(target)) return
      onClose()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, items.length])

  return (
    <div onMouseEnter={openFlyout} onMouseLeave={scheduleClose}>
      <button
        ref={triggerRef}
        type="button"
        className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left ${menuTextClass} transition ${
          open || containsActive ? 'bg-soft text-ink' : 'text-ink-soft hover:bg-hover'
        }`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => openFlyout()}
        onFocus={openFlyout}
      >
        <span>{title}</span>
        <RightChevron />
      </button>
      {open &&
        createPortal(
          <div
            ref={flyoutRef}
            className="fixed z-[60] w-60 rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-lg"
            style={{ top: coords.top, left: coords.left }}
            role="menu"
            aria-label={title}
            onMouseEnter={openFlyout}
            onMouseLeave={scheduleClose}
          >
            <div className="max-h-[min(24rem,calc(100svh-8rem))] space-y-0.5 overflow-y-auto">
              {items.map((item) => (
                <MenuItemLink key={item.to} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function RightChevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

function ItemIcon({ name }: { name?: MenuIcon }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {iconPath(name)}
    </svg>
  )
}

function iconPath(name?: MenuIcon) {
  switch (name) {
    case 'partners':
    case 'people':
      return (
        <>
          <circle cx="9" cy="8" r="2.5" />
          <path d="M4.5 17.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
          <circle cx="16.5" cy="9" r="2" />
          <path d="M16 14c1.7.2 3 1.3 3.6 3" />
        </>
      )
    case 'cash':
    case 'currency':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.5v9M14.8 9.2c-.4-1-1.5-1.6-2.8-1.6-1.7 0-2.7.8-2.7 1.9 0 1.1 1 1.6 2.7 2s2.8.9 2.8 2.1-1.2 2-2.8 2-2.5-.7-2.8-1.8" />
        </>
      )
    case 'driver':
    case 'person':
      return (
        <>
          <circle cx="12" cy="8" r="2.6" />
          <path d="M6.5 18.5c.7-2.6 2.8-4 5.5-4s4.8 1.4 5.5 4" />
        </>
      )
    case 'journal':
    case 'po':
    case 'user-log':
      return (
        <>
          <rect x="6" y="3.5" width="12" height="17" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h3" />
        </>
      )
    case 'pin':
      return (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
          <circle cx="12" cy="11" r="2" />
        </>
      )
    case 'unit':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M9 16V8.5L12 13l3-4.5V16" />
        </>
      )
    case 'location':
      return (
        <>
          <path d="M4 20V9.5L8 6v14" />
          <path d="M8 20V7.5L16 4v16" />
          <path d="M16 20v-8l4 2V20" />
          <path d="M3 20h18" />
        </>
      )
    case 'vat':
      return (
        <>
          <path d="M4 17l5-5 3 3 8-8" />
          <path d="M14 7h6v6" />
        </>
      )
    case 'group':
      return (
        <>
          <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="8" y="13" width="7.5" height="7.5" rx="1.5" />
        </>
      )
    case 'category':
      return <path d="M5 7h14v4H5zM7 13h10v4H7z" />
    case 'basket':
      return (
        <>
          <path d="M6.5 10h11l-1.2 8.5H7.7L6.5 10z" />
          <path d="M9 10c0-2 1.3-3.5 3-3.5S15 8 15 10" />
        </>
      )
    case 'bank':
      return (
        <>
          <path d="M12 3.5 3.5 8h17L12 3.5z" />
          <path d="M5.5 10v7M9.5 10v7M14.5 10v7M18.5 10v7M4 18.5h16" />
        </>
      )
    case 'voucher-delete':
      return (
        <>
          <rect x="6" y="3.5" width="12" height="17" rx="2" />
          <path d="m9.5 10 5 5M14.5 10l-5 5" />
        </>
      )
    case 'journal-edit':
    case 'list-pencil':
      return (
        <>
          <path d="M5 7h8M5 12h8M5 17h5" />
          <path d="m15 15 4.5-4.5 1.5 1.5L16.5 16.5 15 17z" />
        </>
      )
    case 'wallet':
      return (
        <>
          <rect x="3.5" y="7" width="17" height="11" rx="2" />
          <path d="M3.5 11h17" />
          <circle cx="16" cy="14.2" r="0.8" fill="currentColor" stroke="none" />
        </>
      )
    case 'receipt':
      return (
        <>
          <path d="M7 3.5h10v17l-2.5-1.6L12 20.5l-2.5-1.6L7 20.5z" />
          <path d="M9.5 8h5M9.5 11.5h5" />
        </>
      )
    case 'recurring':
    case 'purchase-return':
      return (
        <>
          <path d="M7.5 8.5A5 5 0 0 1 16 7" />
          <path d="M16 4.5V7.5h-3" />
          <path d="M16.5 15.5A5 5 0 0 1 8 17" />
          <path d="M8 19.5V16.5h3" />
        </>
      )
    case 'pdc-issued':
      return (
        <>
          <rect x="3" y="6.5" width="18" height="11" rx="2" />
          <path d="M3 10.5h18M7 14h4" />
        </>
      )
    case 'pdc-received':
      return (
        <>
          <rect x="3" y="7" width="12" height="10" rx="1.5" />
          <path d="M15 12h5.5M18 9.5 20.5 12 18 14.5" />
        </>
      )
    case 'pdc-report':
    case 'analysis':
      return (
        <>
          <path d="M4 19V5M4 19h16" />
          <path d="M8 15v-3M12 15V8M16 15v-5" />
        </>
      )
    case 'statement':
      return (
        <>
          <rect x="7" y="4" width="11" height="14" rx="1.5" />
          <path d="M5 7.5V19a1.5 1.5 0 0 0 1.5 1.5H15" />
        </>
      )
    case 'po-list':
      return (
        <>
          <path d="M9 7h9M9 12h9M9 17h6" />
          <path d="M5 7h.01M5 12h.01M5 17h.01" strokeLinecap="round" />
        </>
      )
    case 'po':
      return (
        <>
          <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" />
          <path d="M14 3.5V8h4.5M8.5 12h5M8.5 15.5h3" />
        </>
      )
    case 'pencil':
      return <path d="M14 5.5 18.5 10 9 19.5H4.5V15zM13 6.5l4.5 4.5" />
    case 'po-info':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
        </>
      )
    case 'hand-doc':
      return (
        <>
          <path d="M7 11.5V6.5a1.5 1.5 0 0 1 3 0V11" />
          <path d="M10 10.5V5.5a1.5 1.5 0 0 1 3 0V11" />
          <path d="M13 10V7a1.5 1.5 0 0 1 3 0v7.5c0 2.5-1.8 4.5-4.5 4.5H10c-2.2 0-3.8-1-4.8-2.6L4 14.2a1.6 1.6 0 0 1 2.6-1.8L7 13.5" />
        </>
      )
    case 'calendar':
      return (
        <>
          <rect x="4" y="5.5" width="16" height="14" rx="2" />
          <path d="M8 3.5v4M16 3.5v4M4 10h16" />
        </>
      )
    case 'box':
      return (
        <>
          <path d="M3.5 8 12 4.5 20.5 8 12 11.5z" />
          <path d="M3.5 8v8L12 19.5 20.5 16V8M12 11.5V19.5" />
        </>
      )
    case 'transfer-out':
      return (
        <>
          <rect x="3.5" y="6.5" width="11" height="13" rx="1.5" />
          <path d="M16 9.5h4.5M18 7.2 20.5 9.5 18 11.8" />
        </>
      )
    case 'transfer-in':
      return (
        <>
          <rect x="9.5" y="6.5" width="11" height="13" rx="1.5" />
          <path d="M8 9.5H3.5M6 7.2 3.5 9.5 6 11.8" />
        </>
      )
    case 'handshake':
      return (
        <>
          <path d="M8 13.2 4.6 10.4a1.5 1.5 0 0 1 0-2.2L8 5.2 12 8.6l4-3.4 3.4 2.6a1.5 1.5 0 0 1 0 2.2L16 13.2" />
          <path d="m8.4 13.4 2.3 2.2a2 2 0 0 0 2.6 0l2.3-2.2" />
        </>
      )
    case 'doc-pencil':
      return (
        <>
          <path d="M6 4.5h8l3 3V19.5H6z" />
          <path d="M14 4.5V7.5h3M8.5 11h4M8.5 14h2.5" />
          <path d="m13.2 16.2 4.2-4.2 1.4 1.4-4.2 4.2h-1.4z" />
        </>
      )
    case 'printer':
      return (
        <>
          <path d="M8 8V4.5h8V8" />
          <rect x="5" y="8" width="14" height="7" rx="1.5" />
          <path d="M8 13.5h8V19.5H8z" />
        </>
      )
    case 'scales':
      return (
        <>
          <path d="M12 4.5v13M8 19.5h8M6.5 8h11" />
          <path d="M6.5 8 4 13h5zM17.5 8 15 13h5z" />
        </>
      )
    case 'pie':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 12V4.2M12 12l5.6 5.6" />
        </>
      )
    case 'monitor':
      return (
        <>
          <rect x="3.5" y="4.5" width="17" height="11.5" rx="1.5" />
          <path d="M8 19.5h8M12 16V19.5M7.5 13V10M11 13V8.5M14.5 13v-2" />
        </>
      )
    case 'bars-up':
      return (
        <>
          <path d="M4 19h16" />
          <path d="M7 19v-5M12 19V9M17 19V6" />
          <path d="M6.5 11.5 11 8l3 1.5L18 6" />
        </>
      )
    case 'coins':
      return (
        <>
          <ellipse cx="12" cy="8" rx="6" ry="2.3" />
          <path d="M6 8v3c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3V8" />
          <path d="M6 11v3c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3v-3" />
        </>
      )
    case 'bars-down':
      return (
        <>
          <path d="M4 19h16" />
          <path d="M7 19V7M12 19v-6M17 19v-3" />
        </>
      )
    case 'pie-doc':
      return (
        <>
          <path d="M6 3.5h8l4 4V20.5H6z" />
          <path d="M14 3.5V7.5h4" />
          <circle cx="12" cy="14" r="3.2" />
          <path d="M12 14V10.8M12 14l2.2 1.8" />
        </>
      )
    default:
      return <circle cx="12" cy="12" r="3" />
  }
}

export default Sidebar
