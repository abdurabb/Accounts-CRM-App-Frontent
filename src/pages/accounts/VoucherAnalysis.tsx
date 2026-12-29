import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import { useVoucherTypes } from '../../apis/vouchers'
import VoucherEntryForm, { type SavedVoucher } from './VoucherEntryForm'

// const dummyVouchers: SavedVoucher[] = [
//   {
//     date: '2026-12-01',
//     voucherNo: 'JV-1001',
//     type: 'Journal',
//     account: 'Cash in Hand',
//     narration: 'Opening adjustment',
//     debit: 12500,
//     credit: 0,
//   },
//   {
//     date: '2026-12-03',
//     voucherNo: 'PV-2044',
//     type: 'Payment',
//     account: 'Office Rent',
//     narration: 'December rent',
//     debit: 8000,
//     credit: 0,
//   },
//   {
//     date: '2026-12-05',
//     voucherNo: 'RV-3102',
//     type: 'Receipt',
//     account: 'Al Noor Trading',
//     narration: 'Invoice collection',
//     debit: 0,
//     credit: 15400,
//   },
//   {
//     date: '2026-12-08',
//     voucherNo: 'JV-1008',
//     type: 'Journal',
//     account: 'Purchase Account',
//     narration: 'Stock transfer entry',
//     debit: 6200,
//     credit: 0,
//   },
//   {
//     date: '2026-12-12',
//     voucherNo: 'PV-2051',
//     type: 'Payment',
//     account: 'City Supplies LLC',
//     narration: 'Vendor settlement',
//     debit: 4300,
//     credit: 0,
//   },
//   {
//     date: '2026-12-18',
//     voucherNo: 'RV-3118',
//     type: 'Receipt',
//     account: 'Gulf Mart',
//     narration: 'Partial receipt',
//     debit: 0,
//     credit: 9700,
//   },
// ]

const voucherTypePage = 1
const voucherTypeLimit = 100
// const fieldClass =
//   'h-11 w-full rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10'
//
// function formatAmount(value: number) {
//   return value.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
// }

const VoucherAnalysis = () => {
  const { data, error, isPending } = useVoucherTypes(voucherTypePage, voucherTypeLimit)
  const voucherTypes = data?.data ?? []

  useEffect(() => {
    if (!error) return
    toast.error(apiErrorMessage(error, 'Could not load voucher types.'))
  }, [error])

  const navigate = useNavigate()
  const [formKey, setFormKey] = useState(0)

  const resetForm = () => setFormKey((key) => key + 1)

  const handleSave = (voucher: SavedVoucher) => {
    toast.success(`Voucher ${voucher.voucherNo} saved.`)
    resetForm()
  }

  // const [vouchers, setVouchers] = useState(dummyVouchers)
  // const [fromDate, setFromDate] = useState('2026-12-01')
  // const [toDate, setToDate] = useState('2026-12-31')
  // const [voucherType, setVoucherType] = useState('All')
  // const [voucherNoFilter, setVoucherNoFilter] = useState('')
  // const [searchInput, setSearchInput] = useState('')
  // const [showFilters, setShowFilters] = useState(false)
  // const [showForm, setShowForm] = useState(false)
  //
  // const rows = useMemo(() => {
  //   const voucherQuery = voucherNoFilter.trim().toLowerCase()
  //   const query = searchInput.trim().toLowerCase()
  //   return vouchers.filter((voucher) => {
  //     if (voucher.date < fromDate || voucher.date > toDate) return false
  //     if (voucherType !== 'All' && voucher.type !== voucherType) return false
  //     if (voucherQuery && !voucher.voucherNo.toLowerCase().includes(voucherQuery)) return false
  //     if (!query) return true
  //     return voucher.account.toLowerCase().includes(query) || voucher.narration.toLowerCase().includes(query)
  //   })
  // }, [fromDate, toDate, voucherType, voucherNoFilter, searchInput, vouchers])
  //
  // const totals = useMemo(
  //   () =>
  //     rows.reduce(
  //       (sum, voucher) => ({
  //         debit: sum.debit + voucher.debit,
  //         credit: sum.credit + voucher.credit,
  //       }),
  //       { debit: 0, credit: 0 },
  //     ),
  //   [rows],
  // )
  //
  // const openForm = () => {
  //   setShowForm(true)
  //   setShowFilters(false)
  // }
  //
  // const closeForm = () => {
  //   setShowForm(false)
  // }
  //
  // const toggleFilters = () => {
  //   if (showForm) setShowForm(false)
  //   setShowFilters((open) => !open)
  // }
  //
  // const handleSave = (voucher: SavedVoucher) => {
  //   setVouchers((current) => [voucher, ...current])
  //   toast.success(`Voucher ${voucher.voucherNo} saved.`)
  //   closeForm()
  // }

  return (
    <section className="-my-6 flex h-[calc(100svh-7rem)] flex-col py-2 text-size">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <p className="text-size font-semibold tracking-[0.18em] text-label uppercase">Journal Voucher</p>
        {/*
        <div className="flex items-center gap-2">
          {showForm ? (
            <></>
          ) : (
            <>
              <button
                type="button"
                aria-pressed={showFilters}
                className={`rounded-lg border px-2 py-1 text-size font-semibold whitespace-nowrap ${
                  showFilters
                    ? 'border-accent bg-soft text-accent-ink'
                    : 'border-field bg-surface text-ink hover:bg-hover'
                }`}
                onClick={toggleFilters}
              >
                Filter
              </button>
              <button
                type="button"
                className="rounded-lg bg-accent px-2 py-1 text-size font-semibold whitespace-nowrap text-white hover:bg-accent-hover"
                onClick={openForm}
              >
                Create voucher
              </button>
            </>
          )}
        </div>
        */}
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col">
        <VoucherEntryForm
          key={formKey}
          voucherTypes={voucherTypes}
          typesLoading={isPending}
          onBack={() => navigate(-1)}
          onCancel={resetForm}
          onSave={handleSave}
        />
      </div>

      {/*
        <>
          {showFilters && (
            <div className="mt-5 grid gap-3 rounded-2xl border border-line bg-surface p-4 text-size sm:grid-cols-2 lg:grid-cols-5">
              <label className="block">
                <span className="mb-1.5 block text-size font-semibold text-ink">From date</span>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-size font-semibold text-ink">To date</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-size font-semibold text-ink">Voucher type</span>
                <select
                  value={voucherType}
                  onChange={(event) => setVoucherType(event.target.value)}
                  className={fieldClass}
                  disabled={isPending}
                >
                  <option value="All" className="text-size">
                    All
                  </option>
                  {voucherTypes.map((type) => (
                    <option key={type.uuid} value={type.value} className="text-size">
                      {type.value}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-size font-semibold text-ink">Voucher number</span>
                <input
                  value={voucherNoFilter}
                  onChange={(event) => setVoucherNoFilter(event.target.value)}
                  placeholder="e.g. PV-2044"
                  aria-label="Filter by voucher number"
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-size font-semibold text-ink">Search</span>
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Account or narration"
                  aria-label="Search sample vouchers"
                  className={fieldClass}
                />
              </label>
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <SummaryCard label="Vouchers" value={String(rows.length)} />
            <SummaryCard label="Total debit" value={formatAmount(totals.debit)} />
            <SummaryCard label="Total credit" value={formatAmount(totals.credit)} />
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface text-size">
            {rows.length === 0 ? (
              <p className="px-5 py-8 text-size text-muted">No sample vouchers match these filters.</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[720px] text-left text-size">
                    <thead className="border-b border-line bg-stripe text-size tracking-[0.12em] text-label uppercase">
                      <tr>
                        <th className="px-4 py-2 text-size font-semibold whitespace-nowrap lg:px-5">Date</th>
                        <th className="px-4 py-2 text-size font-semibold whitespace-nowrap lg:px-5">Voucher no</th>
                        <th className="px-4 py-2 text-size font-semibold whitespace-nowrap lg:px-5">Type</th>
                        <th className="px-4 py-2 text-size font-semibold whitespace-nowrap lg:px-5">Account</th>
                        <th className="px-4 py-2 text-size font-semibold lg:px-5">Narration</th>
                        <th className="px-4 py-2 text-right text-size font-semibold whitespace-nowrap lg:px-5">Debit</th>
                        <th className="px-4 py-2 text-right text-size font-semibold whitespace-nowrap lg:px-5">Credit</th>
                      </tr>
                    </thead>
                    <tbody className="text-size">
                      {rows.map((voucher, index) => (
                        <tr
                          key={voucher.voucherNo}
                          className={`border-b border-line-soft last:border-0 ${
                            index % 2 === 0 ? 'bg-stripe' : 'bg-surface'
                          }`}
                        >
                          <td className="px-4 py-2 text-size whitespace-nowrap text-muted lg:px-5">{voucher.date}</td>
                          <td className="px-4 py-2 text-size font-semibold whitespace-nowrap lg:px-5">{voucher.voucherNo}</td>
                          <td className="px-4 py-2 text-size whitespace-nowrap text-muted lg:px-5">{voucher.type}</td>
                          <td className="px-4 py-2 text-size whitespace-nowrap lg:px-5">{voucher.account}</td>
                          <td className="px-4 py-2 text-size text-muted lg:px-5">{voucher.narration}</td>
                          <td className="px-4 py-2 text-right text-size whitespace-nowrap lg:px-5">
                            {voucher.debit ? formatAmount(voucher.debit) : '—'}
                          </td>
                          <td className="px-4 py-2 text-right text-size whitespace-nowrap lg:px-5">
                            {voucher.credit ? formatAmount(voucher.credit) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-line-soft md:hidden">
                  {rows.map((voucher) => (
                    <article key={voucher.voucherNo} className="px-4 py-3 text-size">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-size font-semibold">{voucher.voucherNo}</p>
                          <p className="mt-1 text-size text-muted">
                            {voucher.date} · {voucher.type}
                          </p>
                        </div>
                        <p className="text-size font-semibold">
                          {voucher.debit ? formatAmount(voucher.debit) : formatAmount(voucher.credit)}
                        </p>
                      </div>
                      <p className="mt-2 text-size">{voucher.account}</p>
                      <p className="mt-1 text-size text-muted">{voucher.narration}</p>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      */}
    </section>
  )
}

// function SummaryCard({ label, value }: { label: string; value: string }) {
//   return (
//     <div className="rounded-2xl border border-line bg-surface px-4 py-3">
//       <p className="text-size font-semibold tracking-[0.12em] text-label uppercase">{label}</p>
//       <p className="mt-1 text-size font-semibold text-ink">{value}</p>
//     </div>
//   )
// }

export default VoucherAnalysis
