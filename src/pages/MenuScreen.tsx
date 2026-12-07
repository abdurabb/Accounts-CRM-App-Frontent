import { Link, useLocation } from 'react-router-dom'
import { findMenuItem } from '../components/navbar/menus'

const MenuScreen = () => {
  const { pathname } = useLocation()
  const match = findMenuItem(pathname)

  if (!match) {
    return (
      <section>
        <h1 className="text-3xl font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
          Page not found
        </h1>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#1d6fb5] px-4 text-sm font-semibold text-white hover:bg-[#185f9c]"
        >
          Back to home
        </Link>
      </section>
    )
  }

  const eyebrow = match.section.title ? `${match.menu.label} · ${match.section.title}` : match.menu.label

  return (
    <section>
      <p className="text-xs font-semibold tracking-[0.18em] text-[#3d6290] uppercase">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
        {match.item.label}
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#5e584e]">This screen is still being built.</p>
    </section>
  )
}

export default MenuScreen
