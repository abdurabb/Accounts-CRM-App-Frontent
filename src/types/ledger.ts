export type LedgerCategory = {
  id: string
  name: string
}

export type Ledger = {
  id: string
  name: string
  categoryId: string
}

export type LedgerState = {
  isOpen: boolean
  search: string
  selectedCategoryId: string
  selectedLedgerId: string | null
  pickLineId: string | null
  confirmedPick: boolean
  categories: LedgerCategory[]
  ledgers: Ledger[]
}
