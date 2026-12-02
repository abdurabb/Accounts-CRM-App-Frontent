import type { EmployeePayload } from '../../types/users'

export type EmployeeFormValues = EmployeePayload

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormValues, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emptyEmployeeForm: EmployeeFormValues = {
  name: '',
  email: '',
  dob: '',
  address: '',
  department: '',
}

export function dateInputValue(value: string) {
  return value.slice(0, 10)
}

export function validateEmployee(values: EmployeeFormValues): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const address = values.address.trim()
  const department = values.department.trim()

  if (!name) errors.name = 'Enter the employee name.'
  else if (name.length > 100) errors.name = 'Use 100 characters or fewer.'

  if (!email) errors.email = 'Enter an email address.'
  else if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'

  if (!values.dob) errors.dob = 'Enter a date of birth.'
  else if (!isCalendarDate(values.dob)) errors.dob = 'Use a valid date.'

  if (!address) errors.address = 'Enter an address.'
  else if (address.length > 500) errors.address = 'Use 500 characters or fewer.'

  if (!department) errors.department = 'Enter a department.'
  else if (department.length > 100) errors.department = 'Use 100 characters or fewer.'

  return errors
}

function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
