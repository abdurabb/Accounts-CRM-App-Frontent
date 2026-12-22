import { useState, type FormEvent, type ReactNode } from 'react'
import type { EmployeePayload } from '../../types/users'
import {
  validateEmployee,
  type EmployeeFormErrors,
  type EmployeeFormValues,
} from './employeeFields'

type EmployeeFormProps = {
  title: string
  submitLabel: string
  initialValues: EmployeeFormValues
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: EmployeePayload) => void
}

const fieldClass = (invalid: boolean) =>
  `mt-2 w-full rounded-xl border bg-surface px-3.5 text-size text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10 disabled:opacity-60 ${
    invalid ? 'border-danger' : 'border-field'
  }`

const EmployeeForm = ({
  title,
  submitLabel,
  initialValues,
  submitting,
  onClose,
  onSubmit,
}: EmployeeFormProps) => {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<EmployeeFormErrors>({})

  const update = (field: keyof EmployeeFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateEmployee(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      name: values.name.trim(),
      email: values.email.trim(),
      dob: values.dob,
      address: values.address.trim(),
      department: values.department.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-overlay/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-form-title"
        className="my-auto w-full max-w-lg rounded-2xl bg-surface p-4 shadow-xl sm:p-6"
      >
        <h2
          id="employee-form-title"
          className="text-heading font-normal text-ink"
          style={{ fontFamily: '"Young Serif", serif' }}
        >
          {title}
        </h2>
        <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit}>
          <Field label="Name" error={errors.name}>
            <input
              value={values.name}
              disabled={submitting}
              autoFocus
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => update('name', event.target.value)}
              className={`${fieldClass(Boolean(errors.name))} h-11`}
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={values.email}
              disabled={submitting}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => update('email', event.target.value)}
              className={`${fieldClass(Boolean(errors.email))} h-11`}
            />
          </Field>
          <Field label="Date of birth" error={errors.dob}>
            <input
              type="date"
              value={values.dob}
              disabled={submitting}
              aria-invalid={Boolean(errors.dob)}
              onChange={(event) => update('dob', event.target.value)}
              className={`${fieldClass(Boolean(errors.dob))} h-11`}
            />
          </Field>
          <Field label="Department" error={errors.department}>
            <input
              value={values.department}
              disabled={submitting}
              aria-invalid={Boolean(errors.department)}
              onChange={(event) => update('department', event.target.value)}
              className={`${fieldClass(Boolean(errors.department))} h-11`}
            />
          </Field>
          <Field label="Address" error={errors.address}>
            <textarea
              rows={3}
              value={values.address}
              disabled={submitting}
              aria-invalid={Boolean(errors.address)}
              onChange={(event) => update('address', event.target.value)}
              className={`${fieldClass(Boolean(errors.address))} py-3`}
            />
          </Field>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              className="h-11 rounded-xl px-4 text-size font-semibold text-accent hover:bg-hover disabled:opacity-60"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 rounded-xl bg-accent px-4 text-size font-semibold text-white hover:bg-accent-hover disabled:opacity-70"
            >
              {submitting ? 'Saving…' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block text-size font-semibold text-ink">
      {label}
      {children}
      {error && <p className="mt-2 text-size font-medium text-danger">{error}</p>}
    </label>
  )
}

export default EmployeeForm
