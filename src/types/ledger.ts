export type Ledger = {
  uuid: string
  id: string
  name: string
}

export type LedgerState = {
  isOpen: boolean
  selectedLedgerId: string | null
  pickedLedger: Ledger | null
  pickLineId: string | null
  confirmedPick: boolean
}
