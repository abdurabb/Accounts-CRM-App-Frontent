import { useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import { useLogin } from '../../apis/auth'

type FieldErrors = {
  email?: string
  password?: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const highlights = [
  {
    label: '01',
    title: 'A close you can finish',
    text: 'Reconcile, review, and lock the period with the trail still attached.',
  },
  {
    label: '02',
    title: 'One set of books',
    text: 'Invoices, bills, and payments post to the same ledger.',
  },
  {
    label: '03',
    title: 'Numbers that agree',
    text: 'Profit, cash, and tax reports all start from the same balances.',
  },
]

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  const trimmed = email.trim()

  if (!trimmed) errors.email = 'Enter your work email.'
  else if (!emailPattern.test(trimmed)) errors.email = 'Enter a valid email address.'

  if (!password) errors.password = 'Enter your password.'
  else if (password.length < 8) errors.password = 'Use at least 8 characters.'

  return errors
}

const Login = () => {
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(email, password)
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return

    login.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (response) => {
          toast.success(response.message)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not sign in.'))
        },
      },
    )
  }

  return (
    <div
      className="min-h-svh bg-[#f3efe6] text-[#1c1915] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]"
      style={{ fontFamily: '"Manrope", sans-serif' }}
    >
      <aside className="relative hidden overflow-hidden bg-[#10211c] text-[#f6f1e6] lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(228,197,137,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(228,197,137,0.08) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-[#e4c589]/10 blur-3xl" />

        <div className="relative flex items-center gap-3 px-12 pt-10">
          <Mark />
          <span className="text-xl font-normal tracking-tight" style={{ fontFamily: '"Young Serif", serif' }}>
            Daybook
          </span>
        </div>

        <div className="relative px-12 pb-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#e4c589]">
            ACCOUNTING
          </p>
          <h1
            className="mt-4 max-w-md text-5xl leading-[1.05] font-normal text-[#f7f3ea]"
            style={{ fontFamily: '"Young Serif", serif' }}
          >
            The books, kept in balance.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#d9d3c6]">
            Sign in to the ledger your team already trusts. Every entry, payment, and report stays on one set of books.
          </p>

          <ul className="mt-10 max-w-md space-y-5">
            {highlights.map((item) => (
              <li key={item.label} className="flex gap-4">
                <span className="pt-0.5 text-xs font-semibold tracking-[0.16em] text-[#e4c589]">
                  {item.label}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#f7f3ea]">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-[#c9c2b4]">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-12 mb-10 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-[#e4c589]">
            <span>TRIAL BALANCE</span>
            <span>THIS PERIOD</span>
          </div>
          <dl className="mt-4 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-[#e7e1d6]">
              <dt>Cash</dt>
              <dd>86,440.00 Dr</dd>
            </div>
            <div className="flex justify-between text-[#e7e1d6]">
              <dt>Accounts receivable</dt>
              <dd>41,220.00 Dr</dd>
            </div>
            <div className="flex justify-between text-[#e7e1d6]">
              <dt>Accounts payable</dt>
              <dd>127,660.00 Cr</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-sm font-semibold text-[#e4c589]">
            <span>Difference</span>
            <span className="tabular-nums">0.00</span>
          </div>
        </div>
      </aside>

      <main className="flex min-h-svh flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center gap-3 lg:hidden">
          <Mark />
          <span className="text-xl font-normal tracking-tight text-[#10211c]" style={{ fontFamily: '"Young Serif", serif' }}>
            Daybook
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#8a7352]">SIGN IN</p>
          <h2
            className="mt-3 text-4xl font-normal text-[#1c1915]"
            style={{ fontFamily: '"Young Serif", serif' }}
          >
            Welcome back
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5e584e]">
            Use the work email your organization invited you with.
          </p>

          <form className="mt-8 space-y-5" noValidate onSubmit={onSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#2a261f]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                spellCheck={false}
                value={email}
                disabled={login.isPending}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (errors.email) setErrors((current) => ({ ...current, email: undefined }))
                }}
                className={`mt-2 h-12 w-full rounded-xl border bg-white px-3.5 text-base text-[#1c1915] outline-none transition placeholder:text-[#a39b90] focus:border-[#16382c] focus:ring-4 focus:ring-[#16382c]/10 disabled:opacity-60 ${
                  errors.email ? 'border-[#b42318]' : 'border-[#ddd6c8]'
                }`}
                placeholder="name@company.com"
              />
              {errors.email && (
                <p id="email-error" role="alert" className="mt-2 text-sm text-[#b42318]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#2a261f]">
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  disabled={login.isPending}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (errors.password) setErrors((current) => ({ ...current, password: undefined }))
                  }}
                  className={`h-12 w-full rounded-xl border bg-white px-3.5 pr-12 text-base text-[#1c1915] outline-none transition placeholder:text-[#a39b90] focus:border-[#16382c] focus:ring-4 focus:ring-[#16382c]/10 disabled:opacity-60 ${
                    errors.password ? 'border-[#b42318]' : 'border-[#ddd6c8]'
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#5e584e] hover:bg-[#f3efe6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16382c]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" role="alert" className="mt-2 text-sm text-[#b42318]">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm font-semibold text-[#16382c] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16382c]"
                onClick={() => toast.info('Ask your administrator to reset your password.')}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              aria-busy={login.isPending}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16382c] text-sm font-semibold text-[#f6f1e6] transition hover:bg-[#1d4a39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16382c] disabled:cursor-wait disabled:opacity-80"
            >
              {login.isPending && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
              {login.isPending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mx-auto w-full max-w-[420px] text-center text-xs leading-relaxed text-[#8a8175]">
          Access is issued by your organization. Contact an administrator if you need an account.
        </p>
      </main>
    </div>
  )
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#e4c589" />
      <path
        d="M16 7.5 24.5 25h-3.1l-1.7-4.2h-7.4L10.6 25H7.5L16 7.5z"
        fill="#10211c"
      />
      <path d="M13.4 17.6h5.2L16 11.8l-2.6 5.8z" fill="#e4c589" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 5l16 14" />
      <path d="M9.5 9.8A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2" />
      <path d="M6.2 7.8C4.2 9.2 2.8 11.2 2.5 12c0 0 3.5 5.5 9.5 5.5 1.5 0 2.9-.4 4.1-1" />
      <path d="M10 6.7A9.7 9.7 0 0 1 12 6.5c6 0 9.5 5.5 9.5 5.5a15 15 0 0 1-2.2 2.8" />
    </svg>
  )
}

export default Login
