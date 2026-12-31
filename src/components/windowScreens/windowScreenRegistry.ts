import type { ComponentType } from 'react'
import JournalVoucherEntry from '../../pages/accounts/JournalVoucherEntry'
import type { UserRole } from '../../types/auth'
import { mainAccountRoles } from '../navbar/menus'

export type WindowScreenConfig = {
  /** Menu path that opens this window. Must match the `to` value in menus.ts. */
  path: string
  title: string
  /** The page shown inside the window. Its root element must be <WindowScreen>. */
  component: ComponentType
  roles?: readonly UserRole[]
  /** Starting size in pixels. It shrinks to fit smaller screens. */
  width?: number
  height?: number
  startMaximized?: boolean
}

// Add an entry here to open another page as a window.
export const windowScreens: WindowScreenConfig[] = [
  {
    path: '/accounts/journal-voucher',
    title: 'Journal Voucher Entry',
    component: JournalVoucherEntry,
    roles: mainAccountRoles,
    width: 1800,
    height: 980,
  },
]

export function findWindowScreen(path: string) {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path
  return windowScreens.find((screen) => screen.path === normalized)
}

export function canOpenWindowScreen(screen: WindowScreenConfig, role: UserRole | null) {
  if (!screen.roles) return true
  return role != null && screen.roles.includes(role)
}
