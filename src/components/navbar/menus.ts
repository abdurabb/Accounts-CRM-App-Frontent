import type { UserRole } from '../../types/auth'

export const menuScreenRoles = ['owner', 'admin', 'vendor', 'customer'] as const satisfies readonly UserRole[]

export type MenuIcon =
  | 'people'
  | 'currency'
  | 'driver'
  | 'user-log'
  | 'pin'
  | 'unit'
  | 'location'
  | 'vat'
  | 'person'
  | 'group'
  | 'category'
  | 'basket'

export type MenuItem = {
  label: string
  to: string
  icon?: MenuIcon
}

export type MenuSection = {
  title?: string
  items: MenuItem[]
}

type MenuAccess = {
  roles?: readonly UserRole[]
}

export type DirectMenu = MenuAccess & {
  id: string
  label: string
  to: string
  icon?: MenuIcon
}

export type GroupMenu = MenuAccess & {
  id: string
  label: string
  sections: MenuSection[]
}

export type AppMenu = DirectMenu | GroupMenu

export function isDirectMenu(menu: AppMenu): menu is DirectMenu {
  return 'to' in menu
}

export function canSeeMenu(menu: AppMenu, role: UserRole | null) {
  if (!menu.roles) return true
  return role != null && menu.roles.includes(role)
}

export const menus: AppMenu[] = [
  {
    id: 'masters',
    label: 'Masters',
    roles: menuScreenRoles,
    sections: [
      {
        items: [
          { label: 'Currency', to: '/masters/currency', icon: 'currency' },
          { label: 'Driver', to: '/masters/driver', icon: 'driver' },
          { label: 'User Log', to: '/masters/user-log', icon: 'user-log' },
          { label: 'Area Code', to: '/masters/area-code', icon: 'pin' },
          { label: 'Unit', to: '/masters/unit', icon: 'unit' },
          { label: 'Location Master', to: '/masters/location-master', icon: 'location' },
          { label: 'Vat', to: '/masters/vat', icon: 'vat' },
          { label: 'Salesman', to: '/masters/salesman', icon: 'person' },
        ],
      },
      {
        title: 'Inventory Classes',
        items: [
          { label: 'Group', to: '/masters/group', icon: 'group' },
          { label: 'Category', to: '/masters/category', icon: 'category' },
          { label: 'Sub Category', to: '/masters/sub-category', icon: 'basket' },
          { label: 'Sub Group', to: '/masters/sub-group', icon: 'basket' },
        ],
      },
    ],
  },
  {
    id: 'sales-and-marketing',
    label: 'Sales and Marketing',
    roles: menuScreenRoles,
    sections: [],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    roles: menuScreenRoles,
    sections: [],
  },
  {
    id: 'procurement',
    label: 'Procurement',
    roles: menuScreenRoles,
    sections: [],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    roles: menuScreenRoles,
    sections: [],
  },
  {
    id: 'mis-report',
    label: 'MIS Report',
    roles: menuScreenRoles,
    sections: [],
  },
  {
    id: 'employees',
    label: 'Employees',
    to: '/employees',
    icon: 'people',
    roles: ['owner'],
  },
]

export function findMenuItem(pathname: string) {
  for (const menu of menus) {
    if (isDirectMenu(menu)) continue
    for (const section of menu.sections) {
      const item = section.items.find((entry) => entry.to === pathname)
      if (item) return { menu, section, item }
    }
  }
  return null
}
