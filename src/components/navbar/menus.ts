import type { UserRole } from '../../types/auth'

export const menuScreenRoles = ['owner', 'admin', 'vendor', 'customer'] as const satisfies readonly UserRole[]

export const mainAccountRoles = ['owner', 'admin', 'employee'] as const satisfies readonly UserRole[]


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
  | 'bank'
  | 'partners'
  | 'voucher-delete'
  | 'journal-edit'
  | 'wallet'
  | 'receipt'
  | 'cash'
  | 'journal'
  | 'recurring'
  | 'pdc-issued'
  | 'pdc-received'
  | 'pdc-report'
  | 'analysis'
  | 'statement'
  | 'po-list'
  | 'po'
  | 'pencil'
  | 'po-info'
  | 'hand-doc'
  | 'calendar'
  | 'box'
  | 'list-pencil'
  | 'purchase-return'
  | 'transfer-out'
  | 'transfer-in'
  | 'handshake'
  | 'doc-pencil'
  | 'printer'
  | 'scales'
  | 'pie'
  | 'monitor'
  | 'bars-up'
  | 'coins'
  | 'bars-down'
  | 'pie-doc'

export type MenuItem = {
  label: string
  to: string
  icon?: MenuIcon
  roles?: readonly UserRole[]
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

export function canSeeMenuItem(item: MenuItem, role: UserRole | null) {
  if (!item.roles) return true
  return role != null && item.roles.includes(role)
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
        title: 'Accounts Management',
        items: [
          { label: 'GL Creation', to: '/accounts/gl-creation', icon: 'bank' },
          { label: 'Business Partners', to: '/accounts/business-partners', icon: 'partners' },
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
    sections: [
      {
        title: 'Stock Management',
        items: [
          { label: 'Create Item', to: '/sales/create-item', icon: 'box' },
          { label: 'Stock List', to: '/sales/stock-list', icon: 'po-list' },
          { label: 'Stock Transfer Out', to: '/sales/stock-transfer-out', icon: 'transfer-out' },
          { label: 'Edit Stock Adjustment', to: '/sales/edit-stock-adjustment', icon: 'list-pencil' },
          { label: 'Stock Transfer In', to: '/sales/stock-transfer-in', icon: 'transfer-in' },
          { label: 'Edit Transfer In', to: '/sales/edit-transfer-in', icon: 'pencil' },
          { label: 'Location Transfer', to: '/sales/location-transfer', icon: 'pin' },
          { label: 'Edit Location Transfer', to: '/sales/edit-location-transfer', icon: 'pencil' },
        ],
      },
      {
        title: 'Quotation',
        items: [
          { label: 'Quotation', to: '/sales/quotation', icon: 'analysis' },
          { label: 'Edit Quotation', to: '/sales/edit-quotation', icon: 'pencil' },
          { label: 'Quotation List', to: '/sales/quotation-list', icon: 'list-pencil' },
          { label: 'Quotation Report', to: '/sales/quotation-report', icon: 'list-pencil' },
        ],
      },
      {
        title: 'Sales Order',
        items: [
          { label: 'Sales Order', to: '/sales/sales-order', icon: 'handshake' },
          { label: 'Sales Order Reports', to: '/sales/sales-order-reports', icon: 'list-pencil' },
          { label: 'Sales Order List', to: '/sales/sales-order-list', icon: 'journal' },
          { label: 'Edit Sales Order', to: '/sales/edit-sales-order', icon: 'pencil' },
        ],
      },
      {
        title: 'Delivery Order',
        items: [
          { label: 'Delivery Order List', to: '/sales/delivery-order-list', icon: 'journal' },
          { label: 'Delivery Order', to: '/sales/delivery-order', icon: 'box' },
          { label: 'Edit Delivery Order', to: '/sales/edit-delivery-order', icon: 'pencil' },
          { label: 'Delivery Report', to: '/sales/delivery-report', icon: 'list-pencil' },
        ],
      },
      {
        title: 'Invoice',
        items: [
          { label: 'Sales Invoice', to: '/sales/sales-invoice', icon: 'receipt' },
          { label: 'Sales Return', to: '/sales/sales-return', icon: 'purchase-return' },
          { label: 'Edit Sales Invoice', to: '/sales/edit-sales-invoice', icon: 'pencil' },
          { label: 'Invoice List', to: '/sales/invoice-list', icon: 'po-list' },
          { label: 'Edit Sales Return', to: '/sales/edit-sales-return', icon: 'recurring' },
        ],
      },
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    roles: menuScreenRoles,
    sections: [
      {
        title: 'Vouchers',
        items: [
          { label: 'Delete Voucher', to: '/accounts/delete-voucher', icon: 'voucher-delete' },
          { label: 'Edit Journal', to: '/accounts/edit-journal', icon: 'journal-edit' },
          { label: 'Payment Billwise', to: '/accounts/payment-billwise', icon: 'wallet' },
          { label: 'Receipt Billwise', to: '/accounts/receipt-billwise', icon: 'receipt' },
          { label: 'Petty Cash Voucher', to: '/accounts/petty-cash-voucher', icon: 'cash' },
          { label: 'Journal Voucher', to: '/accounts/journal-voucher', icon: 'journal' },
          { label: 'Recurring Journal Entry', to: '/accounts/recurring-journal-entry', icon: 'recurring' },
        ],
      },
      {
        title: 'PDC Transactions',
        items: [
          { label: 'Pdc Issued', to: '/accounts/pdc-issued', icon: 'pdc-issued' },
          { label: 'Pdc Received', to: '/accounts/pdc-received', icon: 'pdc-received' },
          { label: 'Pdc Reports', to: '/accounts/pdc-reports', icon: 'pdc-report' },
        ],
      },
      {
        title: 'Statements',
        items: [
          { label: 'Voucher Analysis', to: '/accounts/voucher-analysis', icon: 'analysis' },
          { label: 'Statement', to: '/accounts/statement', icon: 'statement' },
        ],
      },
    ],
  },
  {
    id: 'purchase',
    label: 'Purchase',
    roles: menuScreenRoles,
    sections: [
      {
        title: 'Ordering',
        items: [
          { label: 'Purchase Order List', to: '/purchase/purchase-order-list', icon: 'po-list' },
          { label: 'Purchase Order', to: '/purchase/purchase-order', icon: 'po' },
          { label: 'Edit Purchase Order', to: '/purchase/edit-purchase-order', icon: 'pencil' },
          { label: 'POrder Information', to: '/purchase/porder-information', icon: 'po-info' },
        ],
      },
      {
        title: 'Purchase',
        items: [
          { label: 'Edit Local Purchase', to: '/purchase/edit-local-purchase', icon: 'hand-doc' },
          { label: 'Edit Import Purchase', to: '/purchase/edit-import-purchase', icon: 'pencil' },
          { label: 'Local Purchase Entry', to: '/purchase/local-purchase-entry', icon: 'calendar' },
          { label: 'Import Purchase', to: '/purchase/import-purchase', icon: 'box' },
          { label: 'Purchase List', to: '/purchase/purchase-list', icon: 'list-pencil' },
        ],
      },
      {
        title: 'Purchase Return',
        items: [
          { label: 'Edit Purchase Return', to: '/purchase/edit-purchase-return', icon: 'hand-doc' },
          { label: 'Purchase Return List', to: '/purchase/purchase-return-list', icon: 'list-pencil' },
          { label: 'Purchase Return', to: '/purchase/purchase-return', icon: 'purchase-return' },
        ],
      },
    ],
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
    roles: mainAccountRoles,
    sections: [
      {
        items: [
          { label: 'Voucher Analysis', to: '/mis-report/voucher-analysis', icon: 'doc-pencil', roles: mainAccountRoles },
          { label: 'Balance Sheet', to: '/mis-report/balance-sheet', icon: 'printer', roles: menuScreenRoles },
          { label: 'Trial Balance', to: '/mis-report/trial-balance', icon: 'scales', roles: menuScreenRoles },
          { label: 'Profit And Loss', to: '/mis-report/profit-and-loss', icon: 'pie', roles: menuScreenRoles },
          { label: 'Sales Analysis', to: '/mis-report/sales-analysis', icon: 'monitor', roles: menuScreenRoles },
          { label: 'Purchase Analysis', to: '/mis-report/purchase-analysis', icon: 'bars-up', roles: menuScreenRoles },
          { label: 'Vat Report', to: '/mis-report/vat-report', icon: 'vat', roles: menuScreenRoles },
          { label: 'Profit Analysis', to: '/mis-report/profit-analysis', icon: 'coins', roles: menuScreenRoles },
          { label: 'Invoice Vs Receipt', to: '/mis-report/invoice-vs-receipt', icon: 'bars-down', roles: menuScreenRoles },
          { label: 'Balance Report', to: '/mis-report/balance-report', icon: 'pie-doc', roles: menuScreenRoles },
        ],
      },
    ],
  },
  // {
  //   id: 'employees',
  //   label: 'Employees',
  //   to: '/employees',
  //   icon: 'people',
  //   roles: ['owner'],
  // },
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
