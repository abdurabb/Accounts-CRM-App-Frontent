import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import { useCurrencies } from '../../apis/currencies'
import { useVoucherTypePages } from '../../apis/vouchers'
import { WindowScreen, useWindowScreen } from '../../components/windowScreens'
import { useScrollPagination } from '../../hooks/useScrollPagination'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { clearLedgerPick, openLedgerPick, selectLedgerState } from '../../redux/ledger/ledgerSlice'
import type { Currency } from '../../types/currencies'
import type { VoucherType } from '../../types/vouchers'

const voucherTypeLimit = 10
const GRID_COL_COUNT = 14
const MIN_ROWS = 20
const emptyCurrencies: Currency[] = []

type VoucherLine = {
  id: string
  enabled: boolean
  account: string
  accountName: string
  accountLocked: boolean
  reference: string
  description: string
  ty: 'D' | 'C'
  amount: string
  currency: string
  rate: string
  vatPercent: string
  chqNo: string
  chqDate: string
  bank: string
  pdcAcc: string
  jobCode: string
  trn: string
}

const headerFieldClass =
  'h-8 min-w-0 rounded-md border border-accent bg-surface px-2.5 text-size text-ink shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60'
const headerSelectClass = `${headerFieldClass} w-full appearance-none pr-7`
const cellClass =
  'h-7 w-full min-w-0 bg-transparent px-2 text-size leading-none outline-none focus:bg-white focus:ring-1 focus:ring-inset focus:ring-accent disabled:cursor-not-allowed'
const numberCellClass = `${cellClass} no-spinner text-right tabular-nums`
const selectCellClass =
  'mx-1 h-6 w-[calc(100%-0.5rem)] appearance-none rounded-md border border-accent/40 bg-surface px-1.5 pr-6 text-center text-size leading-none outline-none transition-colors hover:border-accent/70 focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed'
const lockedCellClass = `${cellClass} cursor-default text-ink-soft`
const actionButtonClass =
  'h-7 min-w-16 border px-2.5 text-size font-semibold whitespace-nowrap transition-colors disabled:opacity-50'
const thClass = 'border-l border-line px-2 py-1 font-semibold whitespace-nowrap'
const tdClass = 'border-l border-line'
const computedClass = `${tdClass} h-7 bg-soft/40 px-2 text-right align-middle tabular-nums`
const checkboxClass = 'size-3.5 cursor-pointer align-middle accent-accent disabled:cursor-not-allowed'
const gridCellProps = (row: number, col: number, disabled = false) => ({
  disabled,
  'data-grid-cell': 'true',
  'data-grid-row': String(row),
  'data-grid-col': String(col),
})

function todayIsoDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function parseAmount(value: string) {
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : 0
}

function formatAmount(value: number) {
  return value.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function preferredCurrency(currencies: Currency[]) {
  return currencies.find((item) => item.currency === 'AED') ?? currencies[0]
}

function currencyRate(currencies: Currency[], code: string) {
  return currencies.find((item) => item.currency === code)?.rate ?? ''
}

function createLine(index: number, enabled = false, currency?: Currency): VoucherLine {
  return {
    id: `line-${index}-${crypto.randomUUID()}`,
    enabled,
    account: '',
    accountName: '',
    accountLocked: false,
    reference: '',
    description: '',
    ty: 'D',
    amount: '',
    currency: currency?.currency ?? '',
    rate: currency?.rate ?? '',
    vatPercent: '0',
    chqNo: '',
    chqDate: '',
    bank: '',
    pdcAcc: '',
    jobCode: '',
    trn: '',
  }
}

function createLines(currency?: Currency) {
  return Array.from({ length: MIN_ROWS }, (_, index) => createLine(index, false, currency))
}

function lineFigures(line: VoucherLine) {
  const amount = parseAmount(line.amount)
  const rate = parseAmount(line.rate) || 1
  const vatPercent = parseAmount(line.vatPercent)
  const fcAmount = amount * rate
  const vatAmt = fcAmount * (vatPercent / 100)
  const total = fcAmount + vatAmt
  return { amount, fcAmount, vatAmt, total }
}

function lineIsComplete(line: VoucherLine) {
  return Boolean((line.account.trim() || line.accountName.trim()) && parseAmount(line.amount) > 0)
}

function lineHasValue(line: VoucherLine) {
  return line.enabled && Boolean(line.account || line.accountName || line.reference || line.description || line.amount)
}

function preferredVoucherType(types: VoucherType[]) {
  return (
    types.find((type) => type.refType === 'JV' || type.value === 'Journal Voucher' || type.value === 'Payment') ??
    types[0]
  )
}

function voucherNumber(type?: VoucherType) {
  if (!type) return ''
  if (type.refType && type.refNumber) return `${type.refType}-${type.refNumber}`
  return type.refNumber
}

function focusGridCell(root: HTMLElement, row: number, col: number) {
  const cell = root.querySelector<HTMLElement>(`[data-grid-row="${row}"][data-grid-col="${col}"]`)
  if (!cell) return false
  cell.focus()
  if (cell instanceof HTMLInputElement && (cell.type === 'text' || cell.type === 'number')) {
    cell.select()
  }
  cell.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return true
}

function shouldLeaveInput(input: HTMLInputElement, key: 'ArrowLeft' | 'ArrowRight') {
  const start = input.selectionStart
  const end = input.selectionEnd
  if (input.readOnly || start === null || end === null) return true
  const allSelected = start === 0 && end === input.value.length && input.value.length > 0
  if (allSelected) return true
  if (key === 'ArrowLeft') return start === 0 && end === 0
  return start === input.value.length && end === input.value.length
}

const JournalVoucherEntry = () => {
  const { close } = useWindowScreen()
  const dispatch = useAppDispatch()
  const ledgerState = useAppSelector(selectLedgerState)
  const gridRef = useRef<HTMLDivElement>(null)
  const pendingFocusRow = useRef<number | null>(null)
  const [voucherTypeId, setVoucherTypeId] = useState('')
  const [voucherTypePages, setVoucherTypePages] = useState(1)
  const [voucherDate, setVoucherDate] = useState(todayIsoDate)
  const [lines, setLines] = useState(createLines)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [setupBill, setSetupBill] = useState(false)
  const [repeatAmount, setRepeatAmount] = useState(false)
  const [repeatDesc, setRepeatDesc] = useState(false)

  const {
    rows: voucherTypes,
    error,
    isPending: typesLoading,
    isFetchingMore: typesLoadingMore,
    hasMore: hasMoreVoucherTypes,
  } = useVoucherTypePages(voucherTypePages, voucherTypeLimit)
  const {
    data: currencyData,
    error: currencyError,
    isPending: currenciesLoading,
  } = useCurrencies()
  const currencies = currencyData?.data ?? emptyCurrencies
  const defaultCurrency = preferredCurrency(currencies)

  const selectedVoucherType =
    voucherTypes.find((type) => type.uuid === voucherTypeId) ?? preferredVoucherType(voucherTypes)
  const voucherNo = voucherNumber(selectedVoucherType)

  const totals = useMemo(() => {
    return lines.reduce(
      (sum, line) => {
        if (!lineHasValue(line)) return sum
        const total = lineFigures(line).total
        if (line.ty === 'D') sum.debit += total
        else sum.credit += total
        return sum
      },
      { debit: 0, credit: 0 },
    )
  }, [lines])

  const difference = totals.debit - totals.credit
  const enabledLines = lines.filter((line) => line.enabled)
  const allSelected = enabledLines.length > 0 && selectedIds.length === enabledLines.length
  const someSelected = selectedIds.length > 0 && !allSelected
  const pickedLedger =
    ledgerState.confirmedPick && ledgerState.pickLineId && ledgerState.pickedLedger
      ? ledgerState.pickedLedger
      : undefined

  if (pickedLedger && ledgerState.pickLineId) {
    const lineId = ledgerState.pickLineId
    const target = lines.find((line) => line.id === lineId)
    if (
      target &&
      (!target.accountLocked || target.account !== pickedLedger.id || target.accountName !== pickedLedger.name)
    ) {
      setLines((current) =>
        current.map((line) =>
          line.id === lineId
            ? { ...line, account: pickedLedger.id, accountName: pickedLedger.name, accountLocked: true }
            : line,
        ),
      )
    }
  }

  useEffect(() => {
    if (!error) return
    toast.error(apiErrorMessage(error, 'Could not load voucher types.'))
  }, [error])

  useEffect(() => {
    if (!currencyError) return
    toast.error(apiErrorMessage(currencyError, 'Could not load currencies.'))
  }, [currencyError])

  useEffect(() => {
    if (!defaultCurrency) return
    setLines((current) => {
      let changed = false
      const next = current.map((line) => {
        const match = currencies.find((item) => item.currency === line.currency)
        const currency = match?.currency ?? defaultCurrency.currency
        const rate = match?.rate ?? defaultCurrency.rate
        if (line.currency === currency && line.rate === rate) return line
        changed = true
        return { ...line, currency, rate }
      })
      return changed ? next : current
    })
  }, [currencies, defaultCurrency])

  useEffect(() => {
    if (!ledgerState.confirmedPick) return
    dispatch(clearLedgerPick())
  }, [dispatch, ledgerState.confirmedPick])

  useEffect(() => {
    if (pendingFocusRow.current == null || !gridRef.current) return
    const row = pendingFocusRow.current
    pendingFocusRow.current = null
    focusGridCell(gridRef.current, row, 0)
  }, [lines])

  const updateLine = (id: string, patch: Partial<VoucherLine>) => {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)))
  }

  const toggleSelected = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : enabledLines.map((line) => line.id))
  }

  const deleteSelected = () => {
    if (selectedIds.length === 0) return
    setLines((current) => {
      const remaining = current.filter((line) => !selectedIds.includes(line.id))
      while (remaining.length < MIN_ROWS) remaining.push(createLine(remaining.length, false, defaultCurrency))
      return remaining
    })
    setSelectedIds([])
  }

  const isEditingField = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false
    if (target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) return true
    if (target instanceof HTMLInputElement) {
      return target.type !== 'checkbox' && target.type !== 'button' && !target.readOnly
    }
    return false
  }

  const pickAccount = (lineId: string) => {
    dispatch(openLedgerPick(lineId))
  }

  const focusLineStart = (row: number, col = 0) => {
    requestAnimationFrame(() => {
      if (gridRef.current) focusGridCell(gridRef.current, row, col)
    })
  }

  const addLine = () => {
    const lastIndex = lines.findLastIndex((line) => line.enabled)
    const last = lastIndex >= 0 ? lines[lastIndex] : undefined

    if (last && !lineIsComplete(last)) {
      toast.error(`Enter the account and amount for row ${lastIndex + 1}.`)
      const hasAccount = Boolean(last.account.trim() || last.accountName.trim())
      focusLineStart(lastIndex, hasAccount ? 5 : 0)
      return
    }

    const nextIndex = lastIndex + 1
    pendingFocusRow.current = nextIndex
    setLines((current) => {
      const next = { ...(current[nextIndex] ?? createLine(nextIndex, false, defaultCurrency)), enabled: true }
      if (repeatAmount && last) next.amount = last.amount
      if (repeatDesc && last) {
        next.description = last.description
        next.reference = last.reference
      }
      return [...current.slice(0, nextIndex), next, ...current.slice(nextIndex + 1)]
    })
  }

  const goToNextLine = (row: number) => {
    const nextRow = row + 1
    if (lines[nextRow]?.enabled) {
      if (gridRef.current) focusGridCell(gridRef.current, nextRow, 0)
      return
    }
    addLine()
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (ledgerState.isOpen) return
    const target = event.target
    if (!(target instanceof HTMLElement) || target.dataset.gridCell !== 'true') return

    const row = Number(target.dataset.gridRow)
    const col = Number(target.dataset.gridCol)
    if (!Number.isInteger(row) || !Number.isInteger(col)) return

    const grid = event.currentTarget
    const isSelect = target instanceof HTMLSelectElement
    const isInput = target instanceof HTMLInputElement

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (isSelect) return
      event.preventDefault()
      const nextRow = event.key === 'ArrowDown' ? row + 1 : row - 1
      if (!lines[nextRow]?.enabled) return
      focusGridCell(grid, nextRow, col)
      return
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (isInput && !shouldLeaveInput(target, event.key)) return
      event.preventDefault()
      const nextCol = event.key === 'ArrowRight' ? col + 1 : col - 1
      if (nextCol < 0 || nextCol >= GRID_COL_COUNT) return
      focusGridCell(grid, row, nextCol)
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      goToNextLine(row)
    }
  }

  const resetForm = () => {
    pendingFocusRow.current = null
    gridRef.current?.scrollTo(0, 0)
    setVoucherTypeId('')
    setVoucherDate(todayIsoDate())
    setLines(createLines(defaultCurrency))
    setSelectedIds([])
    setSetupBill(false)
    setRepeatAmount(false)
    setRepeatDesc(false)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const usedLines = lines.filter(lineHasValue)
    if (!selectedVoucherType) {
      toast.error('Select a voucher type.')
      return
    }
    if (currencies.length === 0) {
      toast.error('Currencies are not available.')
      return
    }
    if (!voucherNo.trim()) {
      toast.error('Voucher number is not available for the selected type.')
      return
    }
    if (!voucherDate) {
      toast.error('Select a voucher date.')
      return
    }
    if (usedLines.length === 0) {
      toast.error('Add at least one voucher line.')
      return
    }
    if (Math.abs(difference) > 0.001) {
      toast.error('Debit and credit totals must match.')
      return
    }

    toast.success(`Voucher ${voucherNo.trim()} saved.`)
    resetForm()
  }

  return (
    <WindowScreen hideTitle>
      <form
        className="flex flex-1 flex-col bg-surface text-size"
        noValidate
        onSubmit={handleSave}
        onKeyDown={(event) => {
          if (event.key === 'Backspace' && selectedIds.length > 0 && !isEditingField(event.target)) {
            event.preventDefault()
            deleteSelected()
            return
          }
          if (event.key !== 'Enter') return
          const target = event.target as HTMLElement
          if (target.tagName === 'BUTTON' || target.tagName === 'TEXTAREA') return
          if (target.dataset.gridCell === 'true') return
          event.preventDefault()
        }}
      >
        <div className="grid shrink-0 grid-cols-1 items-center gap-x-4 gap-y-2 border-b border-line bg-soft px-4 py-3 text-ink sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 sm:flex-nowrap">
            <label className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 text-size font-semibold tracking-wide text-label">Type</span>
              <VoucherTypeSelect
                types={voucherTypes}
                selected={selectedVoucherType}
                loading={typesLoading}
                loadingMore={typesLoadingMore}
                hasMore={hasMoreVoucherTypes}
                disabled={typesLoading || voucherTypes.length === 0}
                onSelect={setVoucherTypeId}
                onLoadMore={() => {
                  if (!hasMoreVoucherTypes || typesLoadingMore) return
                  setVoucherTypePages((current) => current + 1)
                }}
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="shrink-0 text-size font-semibold tracking-wide text-label">No</span>
              <input
                value={voucherNo}
                readOnly
                aria-label="Voucher number"
                className={`${headerFieldClass} w-32 cursor-default text-center font-semibold`}
              />
            </label>
          </div>
          <h1 className="text-center text-heading font-semibold tracking-wide text-accent-ink">
            Journal Voucher Entry
          </h1>
          <label className="flex items-center gap-1.5 sm:justify-self-end">
            <span className="shrink-0 text-size font-semibold tracking-wide text-label">Date</span>
            <input
              type="date"
              value={voucherDate}
              onChange={(event) => setVoucherDate(event.target.value)}
              aria-label="Voucher date"
              className={`${headerFieldClass} w-[9.5rem]`}
            />
          </label>
        </div>

        <div className="flex min-h-40 flex-1 basis-0 flex-col bg-stripe/40 p-2 sm:min-h-36 sm:p-2.5">
          <div
            ref={gridRef}
            className="max-h-full min-h-0 overflow-auto border border-field bg-surface"
            onKeyDown={handleGridKeyDown}
          >
            <table className="w-full min-w-[1680px] border-collapse text-left text-size">
              <thead className="sticky top-0 z-10 border-b border-line bg-stripe text-label">
                <tr>
                  <th className="w-10 px-2 py-1 text-center">
                    <input
                      type="checkbox"
                      className={checkboxClass}
                      checked={allSelected}
                      ref={(input) => {
                        if (input) input.indeterminate = someSelected
                      }}
                      disabled={enabledLines.length === 0}
                      onChange={toggleSelectAll}
                      aria-label="Select all rows"
                    />
                  </th>
                  <th className={`${thClass} w-10 text-center`}>S.No</th>
                  <th className={thClass}>Account</th>
                  <th className={thClass}>Account Name</th>
                  <th className={thClass}>Reference</th>
                  <th className={thClass}>Description</th>
                  <th className={`${thClass} text-center`}>Cr/Dr</th>
                  <th className={`${thClass} text-right`}>Amount</th>
                  <th className={thClass}>CUR</th>
                  <th className={`${thClass} text-right`}>Rate</th>
                  <th className={`${thClass} text-right`}>FC Amount</th>
                  <th className={`${thClass} text-right`}>VAT %</th>
                  <th className={`${thClass} text-right`}>Total</th>
                  <th className={`${thClass} text-right`}>VAT Amt</th>
                  <th className={thClass}>Chq No</th>
                  <th className={thClass}>Chq Date</th>
                  <th className={thClass}>Bank</th>
                  <th className={thClass}>PDC Acc</th>
                  <th className={thClass}>Job Code</th>
                  <th className={thClass}>TRN</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => {
                  const figures = lineFigures(line)
                  const filled = lineHasValue(line)
                  const disabled = !line.enabled
                  const selected = selectedIds.includes(line.id)
                  const cell = (col: number) => gridCellProps(index, col, disabled)
                  return (
                    <tr
                      key={line.id}
                      className={`border-b border-line last:border-b-0 ${
                        disabled
                          ? 'bg-stripe/60 text-muted [&>td]:opacity-50'
                          : selected
                            ? 'bg-hover'
                            : index % 2 === 0
                              ? 'bg-surface'
                              : 'bg-stripe/50'
                      }`}
                    >
                      <td className="h-7 px-2 text-center align-middle">
                        <input
                          type="checkbox"
                          className={checkboxClass}
                          checked={selected}
                          disabled={disabled}
                          onChange={() => toggleSelected(line.id)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </td>
                      <td className={`${tdClass} h-7 w-10 px-2 text-center align-middle tabular-nums`}>{index + 1}</td>
                      <td className={`${tdClass} min-w-[10rem] ${line.accountLocked ? 'bg-soft/40' : ''}`}>
                        <div className="flex items-center pr-1.5">
                          <input
                            value={line.account}
                            onChange={(event) => updateLine(line.id, { account: event.target.value })}
                            readOnly={line.accountLocked}
                            className={line.accountLocked ? lockedCellClass : cellClass}
                            aria-label={`Account ${index + 1}`}
                            {...cell(0)}
                          />
                          <button
                            type="button"
                            className="h-5 w-5 shrink-0 border border-field text-size font-semibold leading-none text-accent enabled:hover:bg-hover"
                            aria-label={`Pick account for line ${index + 1}`}
                            disabled={disabled}
                            onClick={() => pickAccount(line.id)}
                          >
                            …
                          </button>
                        </div>
                      </td>
                      <td className={`${tdClass} min-w-[14rem] ${line.accountLocked ? 'bg-soft/40' : ''}`}>
                        <input
                          value={line.accountName}
                          onChange={(event) => updateLine(line.id, { accountName: event.target.value })}
                          readOnly={line.accountLocked}
                          className={line.accountLocked ? lockedCellClass : cellClass}
                          aria-label={`Account name ${index + 1}`}
                          {...cell(1)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[9rem]`}>
                        <input
                          value={line.reference}
                          onChange={(event) => updateLine(line.id, { reference: event.target.value })}
                          className={cellClass}
                          aria-label={`Reference ${index + 1}`}
                          {...cell(2)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[14rem]`}>
                        <input
                          value={line.description}
                          onChange={(event) => updateLine(line.id, { description: event.target.value })}
                          className={cellClass}
                          aria-label={`Description ${index + 1}`}
                          {...cell(3)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[5.75rem] p-0`}>
                        <button
                          type="button"
                          onClick={() => updateLine(line.id, { ty: line.ty === 'D' ? 'C' : 'D' })}
                          className={`flex h-7 w-full items-center justify-between gap-1 px-2 text-size font-bold leading-none outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            line.ty === 'D'
                              ? 'bg-soft text-accent-ink enabled:hover:bg-hover'
                              : 'bg-danger-soft text-danger-ink enabled:hover:bg-danger-soft'
                          }`}
                          aria-label={`Type ${index + 1}: ${line.ty}`}
                          title="Click to switch between D and C"
                          {...cell(4)}
                        >
                          <span>{line.ty}</span>
                          <svg viewBox="0 0 20 20" fill="currentColor" className="size-3.5 shrink-0" aria-hidden="true">
                            <path
                              fillRule="evenodd"
                              d="M5.22 7.22a.75.75 0 0 1 1.06 0L10 10.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.28a.75.75 0 0 1 0-1.06Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </td>
                      <td className={`${tdClass} min-w-[8rem]`}>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={line.amount}
                          onChange={(event) => updateLine(line.id, { amount: event.target.value })}
                          className={numberCellClass}
                          aria-label={`Amount ${index + 1}`}
                          {...cell(5)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[7rem]`}>
                        <div className="relative flex h-7 items-center">
                          <select
                            value={line.currency}
                            onChange={(event) => {
                              const currency = event.target.value
                              updateLine(line.id, { currency, rate: currencyRate(currencies, currency) })
                            }}
                            className={selectCellClass}
                            aria-label={`Currency ${index + 1}`}
                            {...cell(6)}
                            disabled={disabled || currenciesLoading || currencies.length === 0}
                          >
                            {currenciesLoading && <option value="">Loading…</option>}
                            {!currenciesLoading && currencies.length === 0 && <option value="">No currencies</option>}
                            {currencies.map((item) => (
                              <option key={item.uuid} value={item.currency}>
                                {item.currency}
                              </option>
                            ))}
                          </select>
                          <SelectChevron className="right-2" />
                        </div>
                      </td>
                      <td className={`${computedClass} min-w-[6rem]`} aria-label={`Rate ${index + 1}`}>
                        {line.rate}
                      </td>
                      <td className={`${computedClass} min-w-[7rem]`}>
                        {filled && line.amount ? formatAmount(figures.fcAmount) : ''}
                      </td>
                      <td className={`${tdClass} min-w-[5rem] bg-yellow-100`}>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={line.vatPercent}
                          onChange={(event) => updateLine(line.id, { vatPercent: event.target.value })}
                          className={numberCellClass}
                          aria-label={`VAT percent ${index + 1}`}
                          {...cell(7)}
                        />
                      </td>
                      <td className={`${computedClass} min-w-[7rem] font-semibold`}>
                        {filled && line.amount ? formatAmount(figures.total) : ''}
                      </td>
                      <td className={`${computedClass} min-w-[6.5rem]`}>
                        {filled && line.amount && figures.vatAmt ? formatAmount(figures.vatAmt) : ''}
                      </td>
                      <td className={`${tdClass} min-w-[6.5rem]`}>
                        <input
                          value={line.chqNo}
                          onChange={(event) => updateLine(line.id, { chqNo: event.target.value })}
                          className={cellClass}
                          aria-label={`Cheque number ${index + 1}`}
                          {...cell(8)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[9.5rem]`}>
                        <input
                          type="date"
                          value={line.chqDate}
                          onChange={(event) => updateLine(line.id, { chqDate: event.target.value })}
                          className={cellClass}
                          aria-label={`Cheque date ${index + 1}`}
                          {...cell(9)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[8rem]`}>
                        <input
                          value={line.bank}
                          onChange={(event) => updateLine(line.id, { bank: event.target.value })}
                          className={cellClass}
                          aria-label={`Bank ${index + 1}`}
                          {...cell(10)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[7rem]`}>
                        <input
                          value={line.pdcAcc}
                          onChange={(event) => updateLine(line.id, { pdcAcc: event.target.value })}
                          className={cellClass}
                          aria-label={`PDC account ${index + 1}`}
                          {...cell(11)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[7rem]`}>
                        <input
                          value={line.jobCode}
                          onChange={(event) => updateLine(line.id, { jobCode: event.target.value })}
                          className={cellClass}
                          aria-label={`Job code ${index + 1}`}
                          {...cell(12)}
                        />
                      </td>
                      <td className={`${tdClass} min-w-[6.5rem]`}>
                        <input
                          value={line.trn}
                          onChange={(event) => updateLine(line.id, { trn: event.target.value })}
                          className={cellClass}
                          aria-label={`TRN ${index + 1}`}
                          {...cell(13)}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {enabledLines.length === 0 && (
            <p className="mt-3 text-size text-muted">Click Add to start entering voucher lines.</p>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-1.5 border-t border-line px-3 py-1.5 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex items-center gap-1.5">
              <span className="bg-soft px-2 py-0.5 text-size font-semibold text-accent-ink">Total debit</span>
              <span className="min-w-16 text-size font-semibold text-accent tabular-nums">{formatAmount(totals.debit)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="bg-danger-soft px-2 py-0.5 text-size font-semibold text-danger-ink">Total credit</span>
              <span className="min-w-16 text-size font-semibold text-danger tabular-nums">
                {formatAmount(totals.credit)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="bg-stripe px-2 py-0.5 text-size font-semibold text-label">Diff</span>
              <span
                className={`min-w-12 text-size font-semibold tabular-nums ${difference === 0 ? 'text-ink' : 'text-danger'}`}
              >
                {formatAmount(difference)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <label className="flex items-center gap-1.5 text-size">
              <input
                type="checkbox"
                checked={setupBill}
                onChange={(event) => setSetupBill(event.target.checked)}
                className={checkboxClass}
              />
              Setup Bill
            </label>
            <label className="flex items-center gap-1.5 text-size">
              <input
                type="checkbox"
                checked={repeatAmount}
                onChange={(event) => setRepeatAmount(event.target.checked)}
                className={checkboxClass}
              />
              Repeat Amount
            </label>
            <label className="flex items-center gap-1.5 text-size">
              <input
                type="checkbox"
                checked={repeatDesc}
                onChange={(event) => setRepeatDesc(event.target.checked)}
                className={checkboxClass}
              />
              Repeat Desc
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 lg:ml-auto">
            {/* Keep the Delete button in code. Hide it for now; selected rows delete with Backspace. */}
            {/*
            <button
              type="button"
              className={`${actionButtonClass} border-danger bg-danger text-white enabled:hover:border-danger-hover enabled:hover:bg-danger-hover`}
              disabled={selectedIds.length === 0}
              onClick={deleteSelected}
            >
              Delete{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
            </button>
            */}
            <button
              type="button"
              className={`${actionButtonClass} border-field bg-soft text-accent-ink hover:bg-hover`}
              onClick={addLine}
            >
              Add
            </button>
            <button
              type="button"
              className={`${actionButtonClass} border-field bg-surface text-accent hover:bg-hover`}
            >
              Copy Entry
            </button>
            <button
              type="button"
              className={`${actionButtonClass} border-field bg-surface text-accent hover:bg-hover`}
            >
              Reverse Entry
            </button>
            <button
              type="button"
              className={`${actionButtonClass} border-field bg-surface text-accent hover:bg-hover`}
            >
              Print
            </button>
            <button
              type="button"
              className={`${actionButtonClass} border-field bg-surface text-accent hover:bg-hover`}
              onClick={close}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${actionButtonClass} border-field bg-soft text-accent-ink enabled:hover:bg-hover`}
              disabled={
                typesLoading ||
                voucherTypes.length === 0 ||
                currenciesLoading ||
                currencies.length === 0
              }
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </WindowScreen>
  )
}

function VoucherTypeSelect({
  types,
  selected,
  loading,
  loadingMore,
  hasMore,
  disabled,
  onSelect,
  onLoadMore,
}: {
  types: VoucherType[]
  selected?: VoucherType
  loading: boolean
  loadingMore: boolean
  hasMore: boolean
  disabled: boolean
  onSelect: (uuid: string) => void
  onLoadMore: () => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const listRef = useScrollPagination(open && hasMore && !loadingMore, onLoadMore, types.length)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const label = loading ? 'Loading…' : selected?.value || (types.length === 0 ? 'No types' : 'Select type')

  return (
    <div ref={rootRef} className="relative min-w-[12rem]">
      <button
        type="button"
        className={`${headerSelectClass} flex items-center text-left font-semibold`}
        disabled={disabled}
        aria-label="Voucher type"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="truncate">{label}</span>
      </button>
      <SelectChevron />
      {open && (
        <div
          ref={listRef}
          role="listbox"
          aria-label="Voucher types"
          className="absolute top-full left-0 z-30 mt-1 max-h-64 w-full min-w-[14rem] overflow-auto rounded-md border border-accent bg-surface py-1 shadow-lg"
        >
          {types.map((type) => {
            const active = type.uuid === selected?.uuid
            return (
              <button
                key={type.uuid}
                type="button"
                role="option"
                aria-selected={active}
                className={`flex w-full items-center px-2.5 py-1.5 text-left text-size ${
                  active ? 'bg-soft font-semibold text-accent-ink' : 'text-ink hover:bg-hover'
                }`}
                onClick={() => {
                  onSelect(type.uuid)
                  setOpen(false)
                }}
              >
                {type.value}
              </button>
            )
          })}
          {(loadingMore || hasMore) && (
            <p className="px-2.5 py-1.5 text-size text-muted">{loadingMore ? 'Loading…' : 'Scroll for more'}</p>
          )}
        </div>
      )}
    </div>
  )
}

function SelectChevron({ className = 'right-2' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-accent ${className}`}
    >
      <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default JournalVoucherEntry
