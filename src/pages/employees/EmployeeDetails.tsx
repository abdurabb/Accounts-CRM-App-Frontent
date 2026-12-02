import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useDeleteEmployee, useEmployee, useUpdateEmployee } from '../../apis/users'
import { apiErrorMessage } from '../../apis/apiError'
import ConfirmModal from '../../components/ConfirmModal'
import type { EmployeePayload } from '../../types/users'
import EmployeeForm from './EmployeeDialog'
import { dateInputValue } from './employeeFields'

const EmployeeDetails = () => {
  const { uuid = '' } = useParams()
  const navigate = useNavigate()
  const employee = useEmployee(uuid)
  const updateEmployee = useUpdateEmployee(uuid)
  const deleteEmployee = useDeleteEmployee()
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const record = employee.data?.data

  const save = (payload: EmployeePayload) => {
    updateEmployee.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message || 'Employee updated.')
        setEditing(false)
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not update the employee.'))
      },
    })
  }

  const remove = () => {
    deleteEmployee.mutate(uuid, {
      onSuccess: (response) => {
        toast.success(response.message || 'Employee deleted.')
        navigate('/employees')
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not delete the employee.'))
      },
    })
  }

  return (
    <section>
      <Link
        to="/employees"
        className="inline-flex h-10 items-center gap-1.5 rounded-xl pr-3 pl-1.5 text-sm font-semibold text-[#16382c] hover:bg-[#ebe4d6]"
      >
        <BackIcon />
        Back
      </Link>

      {employee.isPending && <p className="mt-4 text-sm text-[#5e584e]">Loading employee…</p>}
      {employee.isError && (
        <p className="mt-4 text-sm text-[#b42318]">
          {apiErrorMessage(employee.error, 'Could not load this employee.')}
        </p>
      )}

      {record && (
        <>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1
              className="min-w-0 text-2xl font-normal break-words sm:text-3xl"
              style={{ fontFamily: '"Young Serif", serif' }}
            >
              {record.name}
            </h1>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                type="button"
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#16382c] px-4 text-sm font-semibold text-[#f6f1e6] hover:bg-[#1d4a39]"
                onClick={() => setEditing(true)}
              >
                <PencilIcon />
                Edit
              </button>
              <button
                type="button"
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#b42318] px-4 text-sm font-semibold text-white hover:bg-[#9c1e14]"
                onClick={() => setConfirming(true)}
              >
                <TrashIcon />
                Delete
              </button>
            </div>
          </div>

          <dl className="mt-4 grid gap-4 rounded-2xl border border-[#e4ddd0] bg-white p-4 sm:grid-cols-2 sm:p-5">
            <Detail label="Email" value={record.email} />
            <Detail label="Department" value={record.department} />
            <Detail label="Date of birth" value={dateInputValue(record.dob)} />
            <Detail label="Address" value={record.address} wide />
          </dl>
        </>
      )}

      {editing && record && (
        <EmployeeForm
          title="Edit employee"
          submitLabel="Save changes"
          initialValues={{
            name: record.name,
            email: record.email,
            dob: dateInputValue(record.dob),
            address: record.address,
            department: record.department,
          }}
          submitting={updateEmployee.isPending}
          onClose={() => setEditing(false)}
          onSubmit={save}
        />
      )}

      {confirming && record && (
        <ConfirmModal
          title="Delete employee"
          message={`Delete ${record.name}? This removes the employee record.`}
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          pending={deleteEmployee.isPending}
          onCancel={() => setConfirming(false)}
          onConfirm={remove}
        />
      )}
    </section>
  )
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M15 6 9 12l6 6" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <path d="M13.5 6.5l3 3" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 7h14" />
      <path d="M9 7V5h6v2" />
      <path d="M8 7l.8 12h6.4L16 7" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  )
}

function Detail({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-xs font-semibold tracking-[0.14em] text-[#8a7352] uppercase">{label}</dt>
      <dd className="mt-1 text-sm break-words text-[#1c1915]">{value}</dd>
    </div>
  )
}

export default EmployeeDetails
