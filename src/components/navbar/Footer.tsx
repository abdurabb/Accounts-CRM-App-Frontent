const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="shell-watermark fixed inset-x-0 bottom-0 z-50 flex h-12 items-center justify-between gap-4 border-t border-line px-4 text-size text-ink-soft sm:px-6">
      <span className="shrink-0 text-heading tracking-tight text-ink" style={{ fontFamily: '"Young Serif", serif' }}>
        Daybook
      </span>
      <span className="truncate">© {year} Daybook</span>
    </footer>
  )
}

export default Footer
