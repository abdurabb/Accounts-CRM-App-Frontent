import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import { useAcGrandSubGroupPages, useAcSubGroupPages } from '../../apis/groups'
import { useDebounce } from '../../hooks/useDebounce'
import { useScrollPagination } from '../../hooks/useScrollPagination'
import {
  closeLedgerList,
  confirmLedgerPick,
  selectLedger,
  selectLedgerState,
} from '../../redux/ledger/ledgerSlice'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import type { AcGrandSubGroup } from '../../types/groups'
import type { Ledger } from '../../types/ledger'

const PAGE_LIMIT = 10
const ALL_SUB_GROUP_ID = 'all'

const toLedger = (row: AcGrandSubGroup): Ledger => ({
  uuid: row.uuid,
  id: String(row.ACGCODE),
  name: row.name,
})

const toLedgerOrNull = (row?: AcGrandSubGroup) => (row ? toLedger(row) : null)

const LedgerList = () => {
  const { isOpen } = useAppSelector(selectLedgerState)
  if (!isOpen) return null
  return <LedgerListDialog />
}

const LedgerListDialog = () => {
  const dispatch = useAppDispatch()
  const { selectedLedgerId, pickLineId } = useAppSelector(selectLedgerState)
  const [selectedSubGroupUuid, setSelectedSubGroupUuid] = useState(ALL_SUB_GROUP_ID)
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), 300)
  const [subGroupPages, setSubGroupPages] = useState(1)
  const [grandSubGroupPages, setGrandSubGroupPages] = useState(1)
  const [pageSearch, setPageSearch] = useState(search)

  if (pageSearch !== search) {
    setPageSearch(search)
    setGrandSubGroupPages(1)
  }

  const subGroupsQuery = useAcSubGroupPages('', '', subGroupPages, PAGE_LIMIT, true)
  const subGroups = subGroupsQuery.rows
  const showAll = selectedSubGroupUuid === ALL_SUB_GROUP_ID
  const selectedSubGroup = showAll
    ? null
    : (subGroups.find((subGroup) => subGroup.uuid === selectedSubGroupUuid) ?? null)
  const subGroupUuid = selectedSubGroup?.uuid ?? ''

  const grandSubGroupsQuery = useAcGrandSubGroupPages(
    subGroupUuid,
    search,
    grandSubGroupPages,
    PAGE_LIMIT,
    showAll || Boolean(subGroupUuid),
  )
  const rows = grandSubGroupsQuery.rows

  const subGroupListRef = useScrollPagination(
    subGroupsQuery.hasMore && !subGroupsQuery.isFetchingMore,
    () => {
      if (!subGroupsQuery.hasMore || subGroupsQuery.isFetchingMore) return
      setSubGroupPages((current) => current + 1)
    },
    subGroups.length,
  )
  const ledgerListRef = useScrollPagination(
    (showAll || Boolean(subGroupUuid)) && grandSubGroupsQuery.hasMore && !grandSubGroupsQuery.isFetchingMore,
    () => {
      if (!grandSubGroupsQuery.hasMore || grandSubGroupsQuery.isFetchingMore) return
      setGrandSubGroupPages((current) => current + 1)
    },
    rows.length,
  )

  useEffect(() => {
    if (!subGroupsQuery.error) return
    toast.error(apiErrorMessage(subGroupsQuery.error, 'Could not load sub groups.'))
  }, [subGroupsQuery.error])

  useEffect(() => {
    if (!grandSubGroupsQuery.error) return
    toast.error(apiErrorMessage(grandSubGroupsQuery.error, 'Could not load ledger accounts.'))
  }, [grandSubGroupsQuery.error])

  const chooseSubGroup = (uuid: string) => {
    setSelectedSubGroupUuid(uuid)
    setGrandSubGroupPages(1)
  }

  const confirmSelection = (ledger?: Ledger) => {
    const next = ledger ?? toLedgerOrNull(rows.find((row) => row.uuid === selectedLedgerId) ?? rows[0])
    if (!next) return
    dispatch(selectLedger(next))
    if (pickLineId) dispatch(confirmLedgerPick())
    else dispatch(closeLedgerList())
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(closeLedgerList())
        return
      }
      if (event.key !== 'Enter') return
      event.preventDefault()
      const next = rows.find((row) => row.uuid === selectedLedgerId) ?? rows[0]
      if (!next) return
      dispatch(selectLedger(toLedger(next)))
      if (pickLineId) dispatch(confirmLedgerPick())
      else dispatch(closeLedgerList())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch, pickLineId, rows, selectedLedgerId])

  const emptyMessage = search
    ? 'No ledger accounts match this search.'
    : showAll
      ? 'No ledger accounts yet.'
      : 'No ledger accounts in this sub group yet.'

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/40 p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ledger-list-title"
        className="flex h-[min(40rem,90svh)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line bg-soft px-4 py-1.5 text-ink sm:px-5">
          <h2 id="ledger-list-title" className="font-sans text-size font-semibold">
            Ledger list
          </h2>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-soft hover:bg-hover"
            aria-label="Close ledger list"
            onClick={() => dispatch(closeLedgerList())}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          <aside className="flex w-64 shrink-0 flex-col overflow-hidden border-r border-line bg-stripe sm:w-80">
            <div ref={subGroupListRef} className="min-h-0 flex-1 overflow-y-auto">
              {subGroupsQuery.isPending && (
                <p className="px-3 py-2 text-size text-muted">Loading sub groups…</p>
              )}
              {subGroupsQuery.isSuccess && subGroups.length === 0 && (
                <p className="px-3 py-2 text-size text-muted">No sub groups</p>
              )}
              <fieldset className="py-1">
                <legend className="sr-only">Account sub group</legend>
                <label
                  className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-size ${
                    showAll ? 'bg-soft font-semibold text-ink' : 'text-ink-soft hover:bg-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="ledger-sub-group"
                    className="accent-accent"
                    checked={showAll}
                    onChange={() => chooseSubGroup(ALL_SUB_GROUP_ID)}
                  />
                  All
                </label>
                {subGroups.map((subGroup) => (
                  <label
                    key={subGroup.uuid}
                    className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-size ${
                      selectedSubGroup?.uuid === subGroup.uuid
                        ? 'bg-soft font-semibold text-ink'
                        : 'text-ink-soft hover:bg-hover'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ledger-sub-group"
                      className="accent-accent"
                      checked={selectedSubGroup?.uuid === subGroup.uuid}
                      onChange={() => chooseSubGroup(subGroup.uuid)}
                    />
                    <span className="min-w-0 truncate">
                       {subGroup.name}
                    </span>
                  </label>
                ))}
              </fieldset>
              {subGroupsQuery.isFetchingMore && (
                <p className="px-3 py-2 text-size text-muted">Loading more…</p>
              )}
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2.5 sm:px-4">
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search"
                aria-label="Search ledgers"
                autoFocus
                className="h-10 min-w-0 flex-1 rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
              />
            </div>

            <div ref={ledgerListRef} className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[28rem] text-left">
                <thead className="sticky top-0 border-b border-line bg-stripe text-heading tracking-[0.12em] text-label uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap">Account</th>
                    <th className="px-4 py-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="text-size">
                  {grandSubGroupsQuery.isPending && (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-muted">
                        Loading ledger accounts…
                      </td>
                    </tr>
                  )}
                  {!grandSubGroupsQuery.isPending && rows.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-muted">
                        {emptyMessage}
                      </td>
                    </tr>
                  )}
                  {rows.map((ledger, index) => {
                    const selected = selectedLedgerId === ledger.uuid
                    return (
                      <tr
                        key={ledger.uuid}
                        className={`cursor-pointer border-b border-line-soft last:border-0 ${
                          selected
                            ? 'bg-accent text-white'
                            : index % 2 === 0
                              ? 'bg-stripe hover:bg-hover'
                              : 'bg-surface hover:bg-hover'
                        }`}
                        onClick={() => dispatch(selectLedger(toLedger(ledger)))}
                        onDoubleClick={() => confirmSelection(toLedger(ledger))}
                      >
                        <td className="px-4 py-2 font-semibold whitespace-nowrap">{ledger.ACGCODE}</td>
                        <td className={`px-4 py-2 ${selected ? 'text-white' : 'text-muted'}`}>{ledger.name}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {grandSubGroupsQuery.isFetchingMore && (
                <p className="px-4 py-3 text-center text-size text-muted">Loading more ledger accounts…</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export default LedgerList
