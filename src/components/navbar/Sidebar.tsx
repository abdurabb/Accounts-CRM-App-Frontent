import { NavLink } from 'react-router-dom'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

const Sidebar = ({ open, onClose }: SidebarProps) => {
  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 top-16 z-30 bg-[#1c1915]/30 lg:hidden"
          aria-label="Close menu"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex w-64 flex-col border-r border-[#e4ddd0] bg-[#f7f3ea] px-3 py-4 text-[#10211c] transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav aria-label="Main">
          <NavLink
            to="/employees"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-[#ebe4d6] text-[#10211c]' : 'text-[#5e584e] hover:bg-[#ebe4d6]'
              }`
            }
          >
            <PeopleIcon />
            Employees
          </NavLink>
        </nav>
      </aside>
    </>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="9" cy="8" r="2.5" />
      <path d="M4.5 17.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
      <circle cx="16.5" cy="9" r="2" />
      <path d="M16 14c1.7.2 3 1.3 3.6 3" />
    </svg>
  )
}

export default Sidebar
