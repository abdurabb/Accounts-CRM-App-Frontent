import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Ledger, LedgerCategory, LedgerState } from '../../types/ledger'

const ALL_CATEGORY_ID = 'all'

const seedCategories: LedgerCategory[] = [
  { id: ALL_CATEGORY_ID, name: 'All' },
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank' },
  { id: 'pdc', name: 'PDC' },
  { id: 'customers', name: 'Customers' },
  { id: 'suppliers', name: 'Suppliers' },
  { id: 'assets', name: 'Assets' },
  { id: 'liabilities', name: 'Liabilities' },
  { id: 'income', name: 'Income' },
  { id: 'expenses', name: 'Expenses' },
  { id: 'inexpenses', name: 'INExpenses' },
  { id: 'intercompany', name: 'InterCompany' },
]

const seedLedgers: Ledger[] = [
  { id: '12010001', name: 'Cash in Hand', categoryId: 'cash' },
  { id: '12010002', name: 'Petty Cash - Office', categoryId: 'cash' },
  { id: '12010003', name: 'Cash - Hamza', categoryId: 'cash' },
  { id: '12010004', name: 'Cash - Ashraf Driver', categoryId: 'cash' },
  { id: '12010005', name: 'Cash - Muthalib Driver', categoryId: 'cash' },
  { id: '12010006', name: 'Cash - Salahuddin Driver', categoryId: 'cash' },
  { id: '12010007', name: 'Cash - Shameer Driver', categoryId: 'cash' },
  { id: '12010008', name: 'Cash - Office Counter', categoryId: 'cash' },
  { id: '12020001', name: 'ADIB Bank AE27 0500 0000 0001 6169 388', categoryId: 'bank' },
  { id: '12020002', name: 'RAK Bank AE14 0400 0000 3646 2429 061', categoryId: 'bank' },
  { id: '12020003', name: 'Loan - National Bank of Ras Al Khaima', categoryId: 'bank' },
  { id: '12020004', name: 'DIB - Vehicle Loan Hiace Reg#76994', categoryId: 'bank' },
  { id: '12020005', name: 'ENBD Bank AE24 0260 0010 1418 3227 102', categoryId: 'bank' },
  { id: '12020006', name: 'DIB - Vehicle Loan Hiace - H R Reg#71396', categoryId: 'bank' },
  { id: '12030001', name: 'PDC RCVD', categoryId: 'pdc' },
  { id: '12040001', name: 'Computer & Printers', categoryId: 'assets' },
  { id: '12040003', name: 'Warehouse Equipment & Freezer', categoryId: 'assets' },
  { id: '12040004', name: 'Vehicle', categoryId: 'assets' },
  { id: '12040005', name: 'Warehouse Equipment', categoryId: 'assets' },
  { id: '12050001', name: 'Maykaya Al Madina Supermarket', categoryId: 'customers' },
  { id: '12050002', name: 'Nahlath Old', categoryId: 'customers' },
  { id: '12050003', name: 'Mohammed Alahudeen Resturant', categoryId: 'customers' },
  { id: '12050004', name: 'Souk Al Mubarak Hyper Market, Maliha Road, Sharja', categoryId: 'customers' },
  { id: '12050005', name: 'Nahalat Al Madina Supermarket [Br]', categoryId: 'customers' },
  { id: '12050006', name: 'Hilal Al Madina Super Market, Sharja, Kalba Road', categoryId: 'customers' },
  { id: '12050007', name: 'Rasheed Chicken', categoryId: 'customers' },
  { id: '12050008', name: 'Rava Al Talal Super Market L.L.C', categoryId: 'customers' },
]

const initialState: LedgerState = {
  isOpen: false,
  search: '',
  selectedCategoryId: ALL_CATEGORY_ID,
  selectedLedgerId: null,
  pickLineId: null,
  confirmedPick: false,
  categories: seedCategories,
  ledgers: seedLedgers,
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
      state.search = ''
      state.selectedCategoryId = ALL_CATEGORY_ID
      state.selectedLedgerId = null
      state.pickLineId = action.payload
      state.confirmedPick = false
    },
    closeLedgerList(state) {
      state.isOpen = false
      if (!state.confirmedPick) state.pickLineId = null
    },
    confirmLedgerPick(state) {
      if (!state.selectedLedgerId) return
      state.confirmedPick = true
      state.isOpen = false
    },
    clearLedgerPick(state) {
      state.pickLineId = null
      state.selectedLedgerId = null
      state.confirmedPick = false
      state.search = ''
      state.selectedCategoryId = ALL_CATEGORY_ID
    },
    setLedgerSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
    },
    setLedgerCategory(state, action: PayloadAction<string>) {
      state.selectedCategoryId = action.payload
    },
    selectLedger(state, action: PayloadAction<string>) {
      state.selectedLedgerId = action.payload
    },
  },
})

export const {
  openLedgerList,
  openLedgerPick,
  closeLedgerList,
  confirmLedgerPick,
  clearLedgerPick,
  setLedgerSearch,
  setLedgerCategory,
  selectLedger,
} = ledgerSlice.actions

export const selectLedgerState = (state: { ledger: LedgerState }) => state.ledger

export const ALL_LEDGER_CATEGORY_ID = ALL_CATEGORY_ID

export default ledgerSlice.reducer
