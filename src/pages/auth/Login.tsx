import { useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import { useLogin } from '../../apis/auth'

type FieldErrors = {
  email?: string
  password?: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
      className="shell-watermark relative flex min-h-svh items-center justify-center px-5 py-10"
      style={{ fontFamily: '"Manrope", sans-serif' }}
    >
      <div className="w-full min-w-0 max-w-[420px] rounded-2xl border border-line bg-surface px-6 py-8 shadow-[0_16px_40px_rgba(16,33,28,0.06)] sm:px-8">
        <div className="flex items-center gap-3">
          <Mark />
          <span className="text-heading font-normal tracking-tight text-ink" style={{ fontFamily: '"Young Serif", serif' }}>
            Daybook
          </span>
        </div>

        <p className="mt-8 text-size font-semibold tracking-[0.18em] text-label">SIGN IN</p>
        
        <p className="mt-3 text-size leading-relaxed text-muted">
          Use the work email your organization invited you with.
        </p>

        <form className="mt-8 space-y-5" noValidate onSubmit={onSubmit}>
          <div>
            <label htmlFor="email" className="block text-size font-semibold text-ink">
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
              className={`mt-2 h-12 w-full rounded-xl border bg-surface px-3.5 text-size text-ink outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/10 disabled:opacity-60 ${
                errors.email ? 'border-danger' : 'border-field'
              }`}
              placeholder="name@company.com"
            />
            {errors.email && (
              <p id="email-error" role="alert" className="mt-2 text-size text-danger">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-size font-semibold text-ink">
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
                className={`h-12 w-full rounded-xl border bg-surface px-3.5 pr-12 text-size text-ink outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/10 disabled:opacity-60 ${
                  errors.password ? 'border-danger' : 'border-field'
                }`}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" role="alert" className="mt-2 text-size text-danger">
                {errors.password}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              className="text-size font-semibold text-accent-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => toast.info('Ask your administrator to reset your password.')}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={login.isPending}
            aria-busy={login.isPending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-size font-semibold text-white transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-80"
          >
            {login.isPending && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-size leading-relaxed text-muted">
          Access is issued by your organization. Contact an administrator if you need an account.
        </p>
      </div>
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
