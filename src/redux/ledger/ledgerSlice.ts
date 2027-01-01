import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Ledger, LedgerState } from '../../types/ledger'

const initialState: LedgerState = {
  isOpen: false,
  selectedLedgerId: null,
  pickedLedger: null,
  pickLineId: null,
  confirmedPick: false,
}

const ledgerSlice = createSlice({
  name: 'ledger',
  initialState,
  reducers: {
    openLedgerList(state) {
      state.isOpen = true
      state.pickLineId = null
      state.confirmedPick = false
    },
    openLedgerPick(state, action: PayloadAction<string>) {
      state.isOpen = true
      state.selectedLedgerId = null
      state.pickedLedger = null
      state.pickLineId = action.payload
      state.confirmedPick = false
    },
    closeLedgerList(state) {
      state.isOpen = false
      if (!state.confirmedPick) {
        state.pickLineId = null
        state.selectedLedgerId = null
        state.pickedLedger = null
      }
    },
    confirmLedgerPick(state) {
      if (!state.selectedLedgerId || !state.pickedLedger) return
      state.confirmedPick = true
      state.isOpen = false
    },
    clearLedgerPick(state) {
      state.pickLineId = null
      state.selectedLedgerId = null
      state.pickedLedger = null
      state.confirmedPick = false
    },
    selectLedger(state, action: PayloadAction<Ledger>) {
      state.selectedLedgerId = action.payload.uuid
      state.pickedLedger = action.payload
    },
  },
})

export const {
  openLedgerList,
  openLedgerPick,
  closeLedgerList,
  confirmLedgerPick,
  clearLedgerPick,
  selectLedger,
} = ledgerSlice.actions

export const selectLedgerState = (state: { ledger: LedgerState }) => state.ledger

export default ledgerSlice.reducer
