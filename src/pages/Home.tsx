import { Link } from 'react-router-dom'
import { selectAuth } from '../redux/auth/authSlice'
import { useAppSelector } from '../redux/hooks'

const Home = () => {
  const role = useAppSelector(selectAuth).role

  return (
    <section>
      <p className="text-size font-semibold tracking-[0.18em] text-label">IN PROGRESS</p>
      <h1 className="mt-2 text-heading font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
        Dashboard comes later
      </h1>
      <p className="mt-3 max-w-md text-size text-muted">
        {role === 'owner'
          ? 'The books overview is still being built. Open the employee directory for now.'
          : 'The books overview is still being built. Open a screen from the menu.'}
      </p>
      {role === 'owner' && (
        <Link
          to="/employees"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-accent px-4 text-size font-semibold text-white hover:bg-accent-hover"
        >
          Go to employees
        </Link>
      )}
    </section>
  )
}

export default Home
