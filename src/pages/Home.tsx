import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <section>
      <p className="text-xs font-semibold tracking-[0.18em] text-[#8a7352]">IN PROGRESS</p>
      <h1 className="mt-2 text-3xl font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
        Dashboard comes later
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#5e584e]">
        The books overview is still being built. Open the employee directory for now.
      </p>
      <Link
        to="/employees"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#16382c] px-4 text-sm font-semibold text-[#f6f1e6] hover:bg-[#1d4a39]"
      >
        Go to employees
      </Link>
    </section>
  )
}

export default Home
