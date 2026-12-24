import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'
import { toast } from 'react-toastify'
import { useAppSelector } from '../../redux/hooks'
import { ALL_LEDGER_CATEGORY_ID, selectLedgerState } from '../../redux/ledger/ledgerSlice'
import type { VoucherType } from '../../types/vouchers'

const currencies = ['AED', 'USD', 'EUR', 'SAR', 'INR'] as const
const lineCount = 8
const GRID_COL_COUNT = 15

export type SavedVoucher = {
  date: string
  voucherNo: string
  type: string
  account: string
  narration: string
  debit: number
  credit: number
}

type VoucherLine = {
  id: string
  account: string
  accountName: string
  reference: string
  description: string
  ty: '' | 'D' | 'C'
  amount: string
  currency: (typeof currencies)[number]
  rate: string
  vatPercent: string
  chqNo: string
  chqDate: string
  bank: string
  pdcAcc: string
  jobCode: string
  trn: string
}

type VoucherEntryFormProps = {
  voucherTypes: VoucherType[]
  typesLoading: boolean
  onBack: () => void
  onCancel: () => void
  onSave: (voucher: SavedVoucher) => void
}

const headerFieldClass =
  'h-7 min-w-0 rounded-md border border-white/35 bg-surface px-1.5 text-size text-ink outline-none focus:border-white focus:ring-2 focus:ring-white/25'
const cellClass =
  'h-8 w-full min-w-0 bg-transparent px-1.5 text-size outline-none focus:bg-white focus:ring-1 focus:ring-inset focus:ring-accent'
const actionButtonClass = 'rounded-lg px-2 py-1 text-size font-semibold whitespace-nowrap'
const gridCellProps = (row: number, col: number) => ({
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

function createLine(index: number, ty: VoucherLine['ty'] = ''): VoucherLine {
  return {
    id: `line-${index}-${crypto.randomUUID()}`,
    account: '',
    accountName: '',
    reference: '',
    description: '',
    ty,
    amount: '',
    currency: 'AED',
    rate: '1',
    vatPercent: '0',
    chqNo: '',
    chqDate: '',
    bank: '',
    pdcAcc: '',
    jobCode: '',
    trn: '',
  }
}

function createLines() {
  return Array.from({ length: lineCount }, (_, index) => createLine(index, index === 0 ? 'D' : index === 1 ? 'C' : ''))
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

function lineHasValue(line: VoucherLine) {
  return Boolean(line.account || line.accountName || line.reference || line.description || line.amount)
}

function preferredVoucherType(types: VoucherType[]) {
  return types.find((type) => type.value === 'Payment')?.value ?? types[0]?.value ?? ''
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
  if (start === null || end === null) return true
  const allSelected = start === 0 && end === input.value.length && input.value.length > 0
  if (allSelected) return true
  if (key === 'ArrowLeft') return start === 0 && end === 0
  return start === input.value.length && end === input.value.length
}

const VoucherEntryForm = ({
  voucherTypes,
  typesLoading,
  onBack,
  onCancel,
  onSave,
}: VoucherEntryFormProps) => {
  const ledgerState = useAppSelector(selectLedgerState)
  const [voucherType, setVoucherType] = useState('')
  const [voucherNo, setVoucherNo] = useState('')
  const [voucherDate, setVoucherDate] = useState(todayIsoDate)
  const [lines, setLines] = useState(createLines)
  const [setupBill, setSetupBill] = useState(false)
  const [repeatAmount, setRepeatAmount] = useState(false)
  const [repeatDesc, setRepeatDesc] = useState(false)
  const [pickingLineId, setPickingLineId] = useState<string | null>(null)
  const [accountSearch, setAccountSearch] = useState('')
  const [accountCategoryId, setAccountCategoryId] = useState(ALL_LEDGER_CATEGORY_ID)

  useEffect(() => {
    if (voucherTypes.length === 0) return
    if (voucherTypes.some((type) => type.value === voucherType)) return
    setVoucherType(preferredVoucherType(voucherTypes))
  }, [voucherType, voucherTypes])

  const totals = useMemo(() => {
    return lines.reduce(
      (sum, line) => {
        if (!lineHasValue(line) || (line.ty !== 'D' && line.ty !== 'C')) return sum
        const total = lineFigures(line).total
        if (line.ty === 'D') sum.debit += total
        else sum.credit += total
        return sum
      },
      { debit: 0, credit: 0 },
    )
  }, [lines])

  const difference = totals.debit - totals.credit

  const pickerRows = useMemo(() => {
    const query = accountSearch.trim().toLowerCase()
    return ledgerState.ledgers.filter((ledger) => {
      const inCategory =
        accountCategoryId === ALL_LEDGER_CATEGORY_ID || ledger.categoryId === accountCategoryId
      if (!inCategory) return false
      if (!query) return true
      return ledger.id.toLowerCase().includes(query) || ledger.name.toLowerCase().includes(query)
    })
  }, [accountCategoryId, accountSearch, ledgerState.ledgers])

  const updateLine = (id: string, patch: Partial<VoucherLine>) => {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)))
  }

  const pickAccount = (lineId: string) => {
    setAccountSearch('')
    setAccountCategoryId(ALL_LEDGER_CATEGORY_ID)
    setPickingLineId(lineId)
  }

  const applyAccount = (account: string, accountName: string) => {
    if (!pickingLineId) return
    updateLine(pickingLineId, { account, accountName })
    setPickingLineId(null)
  }

  const addLine = () => {
    setLines((current) => {
      const lastFilled = [...current].reverse().find(lineHasValue)
      const next = createLine(current.length, lastFilled?.ty === 'D' ? 'C' : 'D')
      if (repeatAmount && lastFilled) next.amount = lastFilled.amount
      if (repeatDesc && lastFilled) {
        next.description = lastFilled.description
        next.reference = lastFilled.reference
      }
      return [...current, next]
    })
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (pickingLineId) return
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
      if (nextRow < 0 || nextRow >= lines.length) return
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

    if (event.key === 'Enter' && (isInput || isSelect)) {
      event.preventDefault()
      const nextRow = row + 1
      if (nextRow < lines.length) focusGridCell(grid, nextRow, col)
    }
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const usedLines = lines.filter(lineHasValue)
    if (!voucherType) {
      toast.error('Select a voucher type.')
      return
    }
    if (!voucherNo.trim()) {
      toast.error('Enter a voucher number.')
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

    const firstLine = usedLines[0]
    onSave({
      date: voucherDate,
      voucherNo: voucherNo.trim(),
      type: voucherType,
      account: firstLine.accountName || firstLine.account || '—',
      narration: firstLine.description || firstLine.reference || '—',
      debit: totals.debit,
      credit: totals.credit,
    })
  }

  return (
    <form
      className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface text-size"
      noValidate
      onSubmit={handleSave}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return
        const target = event.target as HTMLElement
        if (target.tagName === 'BUTTON' || target.tagName === 'TEXTAREA') return
        if (target.dataset.gridCell === 'true') return
        event.preventDefault()
      }}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-accent px-2.5 py-1.5 text-white">
        <label className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-size font-semibold tracking-wide uppercase">Type</span>
          <select
            value={voucherType}
            onChange={(event) => setVoucherType(event.target.value)}
            className={`${headerFieldClass} min-w-[8.5rem] font-semibold`}
            disabled={typesLoading || voucherTypes.length === 0}
            aria-label="Voucher type"
          >
            {typesLoading && <option value="">Loading…</option>}
            {!typesLoading && voucherTypes.length === 0 && <option value="">No types</option>}
            {voucherTypes.map((type) => (
              <option key={type.uuid} value={type.value}>
                {type.value}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          <span className="shrink-0 text-size font-semibold tracking-wide uppercase">No</span>
          <input
            value={voucherNo}
            onChange={(event) => setVoucherNo(event.target.value)}
            placeholder="Enter no"
            aria-label="Voucher number"
            className={`${headerFieldClass} w-24 text-center font-semibold`}
          />
        </label>
        <label className="flex items-center gap-1.5">
          <span className="shrink-0 text-size font-semibold tracking-wide uppercase">Date</span>
          <input
            type="date"
            value={voucherDate}
            onChange={(event) => setVoucherDate(event.target.value)}
            aria-label="Voucher date"
            className={`${headerFieldClass} w-[9.5rem]`}
          />
        </label>
        
      </div>

      <div className="overflow-x-auto" onKeyDown={handleGridKeyDown}>
        <table className="w-full min-w-[1480px] border-collapse text-left text-size">
          <thead className="sticky top-0 bg-ink-soft text-white">
            <tr>
              <th className="w-8 px-1 py-1.5" />
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Account</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Account Name</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Reference</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Description</th>
              <th className="px-2.5 py-1.5 font-semibold whitespace-nowrap">TY</th>
              <th className="px-2.5 py-1.5 text-right font-semibold whitespace-nowrap">Amount</th>
              <th className="px-2.5 py-1.5 font-semibold whitespace-nowrap">Cur</th>
              <th className="px-2.5 py-1.5 text-right font-semibold whitespace-nowrap">Rate</th>
              <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap">FC Amount</th>
              <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap">Vat%</th>
              <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap">Total</th>
              <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap">VatAmt</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Chq No</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Chq Date</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Bank</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Pdc Acc</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">JobCode</th>
              <th className="px-1.5 py-1.5 font-semibold whitespace-nowrap">Trn</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const figures = lineFigures(line)
              const filled = lineHasValue(line)
              return (
                <tr
                  key={line.id}
                  className={`border-b border-line-soft ${index % 2 === 0 ? 'bg-stripe' : 'bg-surface'}`}
                >
                  <td className="px-1 py-0.5 text-center text-muted">{filled ? '✎' : ''}</td>
                  <td className="min-w-[8.5rem] border-l border-line-soft px-1">
                    <div className="flex items-center gap-1">
                      <input
                        value={line.account}
                        onChange={(event) => updateLine(line.id, { account: event.target.value })}
                        className={cellClass}
                        aria-label={`Account ${index + 1}`}
                        {...gridCellProps(index, 0)}
                      />
                      <button
                        type="button"
                        className="shrink-0 rounded px-1 text-size font-semibold text-accent hover:bg-hover"
                        aria-label={`Pick account for line ${index + 1}`}
                        onClick={() => pickAccount(line.id)}
                      >
                        …
                      </button>
                    </div>
                  </td>
                  <td className="min-w-[14rem] border-l border-line-soft">
                    <input
                      value={line.accountName}
                      onChange={(event) => updateLine(line.id, { accountName: event.target.value })}
                      className={cellClass}
                      aria-label={`Account name ${index + 1}`}
                      {...gridCellProps(index, 1)}
                    />
                  </td>
                  <td className="min-w-[9rem] border-l border-line-soft">
                    <input
                      value={line.reference}
                      onChange={(event) => updateLine(line.id, { reference: event.target.value })}
                      className={cellClass}
                      aria-label={`Reference ${index + 1}`}
                      {...gridCellProps(index, 2)}
                    />
                  </td>
                  <td className="min-w-[14rem] border-l border-line-soft">
                    <input
                      value={line.description}
                      onChange={(event) => updateLine(line.id, { description: event.target.value })}
                      className={cellClass}
                      aria-label={`Description ${index + 1}`}
                      {...gridCellProps(index, 3)}
                    />
                  </td>
                  <td className="min-w-[4.25rem] border-l border-line-soft px-1">
                    <select
                      value={line.ty}
                      onChange={(event) => updateLine(line.id, { ty: event.target.value as VoucherLine['ty'] })}
                      className={`h-8 w-full px-1.5 text-center text-size font-bold text-white outline-none focus:ring-1 focus:ring-inset focus:ring-white ${
                        line.ty === 'D' ? 'bg-accent' : line.ty === 'C' ? 'bg-danger' : 'bg-muted'
                      }`}
                      aria-label={`Type ${index + 1}`}
                      {...gridCellProps(index, 4)}
                    >
                      <option value="" className="bg-surface text-ink">
                        —
                      </option>
                      <option value="D" className="bg-accent text-white">
                        D
                      </option>
                      <option value="C" className="bg-danger text-white">
                        C
                      </option>
                    </select>
                  </td>
                  <td className="min-w-[7.5rem] border-l border-line-soft px-1">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.amount}
                      onChange={(event) => updateLine(line.id, { amount: event.target.value })}
                      className={`${cellClass} px-2 text-right`}
                      aria-label={`Amount ${index + 1}`}
                      {...gridCellProps(index, 5)}
                    />
                  </td>
                  <td className="min-w-[5.75rem] border-l border-line-soft px-1">
                    <select
                      value={line.currency}
                      onChange={(event) =>
                        updateLine(line.id, { currency: event.target.value as (typeof currencies)[number] })
                      }
                      className={`${cellClass} px-2 text-center`}
                      aria-label={`Currency ${index + 1}`}
                      {...gridCellProps(index, 6)}
                    >
                      {currencies.map((currency) => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="min-w-[5.5rem] border-l border-line-soft px-1">
                    <input
                      type="number"
                      min="0"
                      step="0.0001"
                      value={line.rate}
                      onChange={(event) => updateLine(line.id, { rate: event.target.value })}
                      className={`${cellClass} px-2 text-right`}
                      aria-label={`Rate ${index + 1}`}
                      {...gridCellProps(index, 7)}
                    />
                  </td>
                  <td className="min-w-[6.5rem] border-l border-line-soft bg-soft/60 px-2 text-right">
                    {filled && line.amount ? formatAmount(figures.fcAmount) : ''}
                  </td>
                  <td className="w-16 border-l border-line-soft bg-yellow-100">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.vatPercent}
                      onChange={(event) => updateLine(line.id, { vatPercent: event.target.value })}
                      className={`${cellClass} text-right`}
                      aria-label={`VAT percent ${index + 1}`}
                      {...gridCellProps(index, 8)}
                    />
                  </td>
                  <td className="min-w-[6.5rem] border-l border-line-soft px-2 text-right">
                    {filled && line.amount ? formatAmount(figures.total) : ''}
                  </td>
                  <td className="min-w-[6rem] border-l border-line-soft px-2 text-right">
                    {filled && line.amount && figures.vatAmt ? formatAmount(figures.vatAmt) : ''}
                  </td>
                  <td className="min-w-[6rem] border-l border-line-soft">
                    <input
                      value={line.chqNo}
                      onChange={(event) => updateLine(line.id, { chqNo: event.target.value })}
                      className={cellClass}
                      aria-label={`Cheque number ${index + 1}`}
                      {...gridCellProps(index, 9)}
                    />
                  </td>
                  <td className="min-w-[8.5rem] border-l border-line-soft">
                    <input
                      type="date"
                      value={line.chqDate}
                      onChange={(event) => updateLine(line.id, { chqDate: event.target.value })}
                      className={cellClass}
                      aria-label={`Cheque date ${index + 1}`}
                      {...gridCellProps(index, 10)}
                    />
                  </td>
                  <td className="min-w-[8rem] border-l border-line-soft">
                    <input
                      value={line.bank}
                      onChange={(event) => updateLine(line.id, { bank: event.target.value })}
                      className={cellClass}
                      aria-label={`Bank ${index + 1}`}
                      {...gridCellProps(index, 11)}
                    />
                  </td>
                  <td className="min-w-[7rem] border-l border-line-soft">
                    <input
                      value={line.pdcAcc}
                      onChange={(event) => updateLine(line.id, { pdcAcc: event.target.value })}
                      className={cellClass}
                      aria-label={`PDC account ${index + 1}`}
                      {...gridCellProps(index, 12)}
                    />
                  </td>
                  <td className="min-w-[6rem] border-l border-line-soft">
                    <input
                      value={line.jobCode}
                      onChange={(event) => updateLine(line.id, { jobCode: event.target.value })}
                      className={cellClass}
                      aria-label={`Job code ${index + 1}`}
                      {...gridCellProps(index, 13)}
                    />
                  </td>
                  <td className="min-w-[6rem] border-l border-line-soft">
                    <input
                      value={line.trn}
                      onChange={(event) => updateLine(line.id, { trn: event.target.value })}
                      className={cellClass}
                      aria-label={`TRN ${index + 1}`}
                      {...gridCellProps(index, 14)}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 border-t border-line px-2.5 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:px-3">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-soft px-2 py-1 text-size font-semibold text-accent-ink">Total debit</span>
          <span className="min-w-16 text-size font-semibold text-accent">{formatAmount(totals.debit)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-danger-soft px-2 py-1 text-size font-semibold text-danger-ink">
            Total credit
          </span>
          <span className="min-w-16 text-size font-semibold text-danger">{formatAmount(totals.credit)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-stripe px-2 py-1 text-size font-semibold text-label">Diff</span>
          <span className={`min-w-12 text-size font-semibold ${difference === 0 ? 'text-ink' : 'text-danger'}`}>
            {formatAmount(difference)}
          </span>
        </div>
        <label className="flex items-center gap-2 text-size">
          <input
            type="checkbox"
            checked={setupBill}
            onChange={(event) => setSetupBill(event.target.checked)}
            className="accent-accent"
          />
          Setup Bill
        </label>
        <label className="flex items-center gap-2 text-size">
          <input
            type="checkbox"
            checked={repeatAmount}
            onChange={(event) => setRepeatAmount(event.target.checked)}
            className="accent-accent"
          />
          Repeat Amount
        </label>
        <label className="flex items-center gap-2 text-size">
          <input
            type="checkbox"
            checked={repeatDesc}
            onChange={(event) => setRepeatDesc(event.target.checked)}
            className="accent-accent"
          />
          Repeat Desc
        </label>
        <button
          type="button"
          className={`${actionButtonClass} ml-auto bg-accent text-white hover:bg-accent-hover`}
          onClick={addLine}
        >
          Add
        </button>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-line bg-stripe px-2.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-3">
        <button
          type="button"
          className={`${actionButtonClass} border border-field bg-surface text-ink hover:bg-hover`}
          onClick={onBack}
        >
          Back
        </button>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            className={`${actionButtonClass} text-accent hover:bg-hover`}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`${actionButtonClass} bg-accent text-white hover:bg-accent-hover disabled:opacity-60`}
            disabled={typesLoading || voucherTypes.length === 0}
          >
            Save
          </button>
        </div>
      </div>

      {pickingLineId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/40 p-3 sm:p-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="voucher-account-title"
            className="flex h-[min(36rem,90svh)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-line bg-accent px-4 py-3 text-white">
              <h2 id="voucher-account-title" className="text-heading font-normal">
                Select account
              </h2>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-size font-semibold hover:bg-white/15"
                onClick={() => setPickingLineId(null)}
              >
                Close
              </button>
            </div>
            <div className="flex min-h-0 flex-1">
              <aside className="w-36 shrink-0 overflow-y-auto border-r border-line bg-stripe sm:w-44">
                {ledgerState.categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    className={`block w-full px-3 py-2 text-left text-size ${
                      accountCategoryId === category.id
                        ? 'bg-soft font-semibold text-ink'
                        : 'text-ink-soft hover:bg-hover'
                    }`}
                    onClick={() => setAccountCategoryId(category.id)}
                  >
                    {category.name}
                  </button>
                ))}
              </aside>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="border-b border-line px-3 py-2.5">
                  <input
                    value={accountSearch}
                    onChange={(event) => setAccountSearch(event.target.value)}
                    placeholder="Search"
                    aria-label="Search accounts"
                    autoFocus
                    className="h-10 w-full rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
                  />
                </div>
                <div className="min-h-0 flex-1 overflow-auto">
                  <table className="w-full text-left">
                    <thead className="sticky top-0 border-b border-line bg-stripe text-heading tracking-[0.12em] text-label uppercase">
                      <tr>
                        <th className="px-4 py-2 font-semibold whitespace-nowrap">Account</th>
                        <th className="px-4 py-2 font-semibold">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pickerRows.length === 0 && (
                        <tr>
                          <td colSpan={2} className="px-4 py-8 text-muted">
                            No accounts match this search.
                          </td>
                        </tr>
                      )}
                      {pickerRows.map((ledger, index) => (
                        <tr
                          key={ledger.id}
                          className={`cursor-pointer border-b border-line-soft last:border-0 ${
                            index % 2 === 0 ? 'bg-stripe hover:bg-hover' : 'bg-surface hover:bg-hover'
                          }`}
                          onClick={() => applyAccount(ledger.id, ledger.name)}
                        >
                          <td className="px-4 py-2 font-semibold whitespace-nowrap">{ledger.id}</td>
                          <td className="px-4 py-2 text-muted">{ledger.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}

export default VoucherEntryForm
