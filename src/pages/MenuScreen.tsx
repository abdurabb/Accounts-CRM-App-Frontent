import { Link, useLocation } from 'react-router-dom'
import { findMenuItem } from '../components/navbar/menus'

const MenuScreen = () => {
  const { pathname } = useLocation()
  const match = findMenuItem(pathname)

  if (!match) {
    return (
      <section>
        <h1 className="text-heading font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
          Page not found
        </h1>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-accent px-4 text-size font-semibold text-white hover:bg-accent-hover"
        >
          Back to home
        </Link>
      </section>
    )
  }

  const eyebrow = match.section.title ? `${match.menu.label} · ${match.section.title}` : match.menu.label

  return (
    <section>
      <p className="text-size font-semibold tracking-[0.18em] text-label uppercase">{eyebrow}</p>
      <h1 className="mt-2 text-heading font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
        {match.item.label}
      </h1>
      <p className="mt-3 max-w-md text-size text-muted">This screen is still being built.</p>
    </section>
  )
}

export default MenuScreen
