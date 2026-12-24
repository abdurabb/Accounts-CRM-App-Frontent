import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from '../ConfirmModal'
import LedgerList from '../../pages/ledger/LedgerList'
import { clearCredentials, selectAuth } from '../../redux/auth/authSlice'
import { openLedgerList } from '../../redux/ledger/ledgerSlice'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'

type NavBarProps = {
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

const NavBar = ({ sidebarOpen, onToggleSidebar }: NavBarProps) => {
  const dispatch = useAppDispatch()
  const role = useAppSelector(selectAuth).role
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmingLogout, setConfirmingLogout] = useState(false)

  return (
    <>
    <header className="shell-watermark fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-line px-4 text-ink sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-accent hover:bg-hover lg:hidden"
          aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={sidebarOpen}
          onClick={onToggleSidebar}
        >
          {sidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
        <Link to="/" className="text-heading font-normal tracking-tight">
          Daybook
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-lg bg-accent px-2 py-1 text-size font-semibold text-white hover:bg-accent-hover"
          onClick={() => dispatch(openLedgerList())}
        >
          Open Ledger
        </button>
        {role && (
          <span className="rounded-lg bg-soft px-2 py-1 text-size font-semibold tracking-[0.14em] text-accent-ink uppercase">
            {role}
          </span>
        )}
        <div
          className="group relative"
          onMouseEnter={() => setMenuOpen(true)}
          onMouseLeave={() => setMenuOpen(false)}
        >
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-accent hover:bg-hover"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <SettingsIcon />
          </button>
          <div className={`absolute right-0 top-full z-50 w-44 pt-2 ${menuOpen ? 'visible' : 'invisible'} group-hover:visible`}>
            <div className="rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-lg">
              <button
                type="button"
                className="flex w-full rounded-xl px-3 py-2 text-left text-size font-semibold hover:bg-hover"
              >
                Settings
              </button>
              <button
                type="button"
                className="flex w-full rounded-xl px-3 py-2 text-left text-size font-semibold text-danger-ink hover:bg-danger-soft"
                onClick={() => {
                  setMenuOpen(false)
                  setConfirmingLogout(true)
                }}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <LedgerList />
    {confirmingLogout && (
      <ConfirmModal
        title="Log out"
        message="Log out of Daybook on this device?"
        confirmLabel="Log out"
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={() => dispatch(clearCredentials())}
      />
    )}
    </>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6" />
    </svg>
  )
}

export default NavBar
