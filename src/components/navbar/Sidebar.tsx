import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'
import { canSeeMenu, isDirectMenu, menus, type MenuIcon } from './menus'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

const Sidebar = ({ open, onClose }: SidebarProps) => {
  const { pathname } = useLocation()
  const role = useAppSelector(selectAuth).role
  const visibleMenus = menus.filter((menu) => canSeeMenu(menu, role))
  const activeMenuId = visibleMenus.find(
    (menu) => !isDirectMenu(menu) && menu.sections.some((section) => section.items.some((item) => item.to === pathname)),
  )?.id
  const firstGroupId = visibleMenus.find((menu) => !isDirectMenu(menu))?.id ?? null
  const [openId, setOpenId] = useState<string | null>(activeMenuId ?? firstGroupId)

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 top-16 z-30 bg-[#1c1915]/30 lg:hidden"
          aria-label="Close menu"
          onClick={onClose}
        />
      )}
      <aside
        className={`shell-watermark fixed top-16 bottom-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r border-[#d4e4f4] px-3 py-4 text-[#10211c] transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav aria-label="Main" className="flex flex-col gap-1">
          {visibleMenus.map((menu) => {
            if (isDirectMenu(menu)) {
              return (
                <NavLink
                  key={menu.id}
                  to={menu.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive ? 'bg-[#d6e9f8] text-[#10211c]' : 'text-[#3d5570] hover:bg-[#e4f0fb]'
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
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    isOpen || containsActive ? 'bg-[#d6e9f8] text-[#10211c]' : 'text-[#3d5570] hover:bg-[#e4f0fb]'
                  }`}
                  aria-expanded={isOpen}
                  aria-controls={`menu-${menu.id}`}
                  onClick={() => setOpenId(isOpen ? null : menu.id)}
                >
                  <span>{menu.label}</span>
                  <Chevron open={isOpen} />
                </button>
                {isOpen && menu.sections.length > 0 && (
                  <div id={`menu-${menu.id}`} className="mt-1 mb-2 ml-3 space-y-2 border-l border-[#d4e4f4] pl-2">
                    {menu.sections.map((section, index) => (
                      <div key={section.title ?? index}>
                        {section.title && (
                          <p className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-[0.14em] text-[#3d6290] uppercase">
                            {section.title}
                          </p>
                        )}
                        <div className="space-y-0.5">
                          {section.items.map((item) => (
                            <NavLink
                              key={item.to}
                              to={item.to}
                              end
                              onClick={onClose}
                              className={({ isActive }) =>
                                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                  isActive ? 'bg-[#d6e9f8] text-[#10211c]' : 'text-[#3d5570] hover:bg-[#e4f0fb]'
                                }`
                              }
                            >
                              <ItemIcon name={item.icon} />
                              {item.label}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    ))}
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

function ItemIcon({ name }: { name?: MenuIcon }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {iconPath(name)}
    </svg>
  )
}

function iconPath(name?: MenuIcon) {
  switch (name) {
    case 'people':
      return (
        <>
          <circle cx="9" cy="8" r="2.5" />
          <path d="M4.5 17.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
          <circle cx="16.5" cy="9" r="2" />
          <path d="M16 14c1.7.2 3 1.3 3.6 3" />
        </>
      )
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
    default:
      return <circle cx="12" cy="12" r="3" />
  }
}

export default Sidebar
