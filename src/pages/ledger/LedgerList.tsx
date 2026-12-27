import { useEffect, useMemo } from 'react'
import {
  ALL_LEDGER_CATEGORY_ID,
  closeLedgerList,
  confirmLedgerPick,
  selectLedger,
  selectLedgerState,
  setLedgerCategory,
  setLedgerSearch,
} from '../../redux/ledger/ledgerSlice'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'

const LedgerList = () => {
  const dispatch = useAppDispatch()
  const { isOpen, search, selectedCategoryId, selectedLedgerId, pickLineId, categories, ledgers } =
    useAppSelector(selectLedgerState)

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    return ledgers.filter((ledger) => {
      const inCategory =
        selectedCategoryId === ALL_LEDGER_CATEGORY_ID || ledger.categoryId === selectedCategoryId
      if (!inCategory) return false
      if (!query) return true
      return ledger.id.toLowerCase().includes(query) || ledger.name.toLowerCase().includes(query)
    })
  }, [ledgers, search, selectedCategoryId])

  const confirmSelection = (ledgerId?: string) => {
    const nextId = ledgerId ?? selectedLedgerId ?? rows[0]?.id
    if (!nextId) return
    dispatch(selectLedger(nextId))
    if (pickLineId) dispatch(confirmLedgerPick())
    else dispatch(closeLedgerList())
  }

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(closeLedgerList())
        return
      }
      if (event.key !== 'Enter') return
      event.preventDefault()
      const nextId = selectedLedgerId ?? rows[0]?.id
      if (!nextId) return
      dispatch(selectLedger(nextId))
      if (pickLineId) dispatch(confirmLedgerPick())
      else dispatch(closeLedgerList())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch, isOpen, pickLineId, rows, selectedLedgerId])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/40 p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ledger-list-title"
        className="flex h-[min(40rem,90svh)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line bg-accent px-4 py-3 text-white sm:px-5">
          <h2
            id="ledger-list-title"
            className="text-heading font-normal"
          >
            Ledger list
          </h2>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/15"
            aria-label="Close ledger list"
            onClick={() => dispatch(closeLedgerList())}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          <aside className="w-36 shrink-0 overflow-y-auto border-r border-line bg-stripe sm:w-44">
            <fieldset className="py-2">
              <legend className="sr-only">Ledger category</legend>
              {categories.map((category) => (
                <label
                  key={category.id}
                  className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-size ${
                    selectedCategoryId === category.id ? 'bg-soft font-semibold text-ink' : 'text-ink-soft hover:bg-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="ledger-category"
                    className="accent-accent"
                    checked={selectedCategoryId === category.id}
                    onChange={() => dispatch(setLedgerCategory(category.id))}
                  />
                  {category.name}
                </label>
              ))}
            </fieldset>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2.5 sm:px-4">
              <input
                value={search}
                onChange={(event) => dispatch(setLedgerSearch(event.target.value))}
                placeholder="Search"
                aria-label="Search ledgers"
                autoFocus
                className="h-10 min-w-0 flex-1 rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
              />
            </div>

            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[28rem] text-left">
                <thead className="sticky top-0 border-b border-line bg-stripe text-heading tracking-[0.12em] text-label uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap">Account</th>
                    <th className="px-4 py-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="text-size">
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-muted">
                        No ledgers match this search.
                      </td>
                    </tr>
                  )}
                  {rows.map((ledger, index) => {
                    const selected = selectedLedgerId === ledger.id
                    return (
                      <tr
                        key={ledger.id}
                        className={`cursor-pointer border-b border-line-soft last:border-0 ${
                          selected
                            ? 'bg-accent text-white'
                            : index % 2 === 0
                              ? 'bg-stripe hover:bg-hover'
                              : 'bg-surface hover:bg-hover'
                        }`}
                        onClick={() => dispatch(selectLedger(ledger.id))}
                        onDoubleClick={() => confirmSelection(ledger.id)}
                      >
                        <td className="px-4 py-2 font-semibold whitespace-nowrap">{ledger.id}</td>
                        <td className={`px-4 py-2 ${selected ? 'text-white' : 'text-muted'}`}>{ledger.name}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default LedgerList
