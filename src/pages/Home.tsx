import { selectAuth } from '../redux/auth/authSlice'
import { useAppSelector } from '../redux/hooks'

const Home = () => {
  const role = useAppSelector(selectAuth).role

  return (
    <section>
      <p className="text-xs font-semibold tracking-[0.18em] text-[#8a7352]">OVERVIEW</p>
      <h1 className="mt-2 text-3xl font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
        Dashboard
      </h1>
      <p className="mt-3 text-sm text-[#5e584e]">
        You are signed in as {role ?? 'a user'}.
      </p>
    </section>
  )
}

export default Home
