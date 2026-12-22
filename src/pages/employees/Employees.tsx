import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  useCreateEmployee,
  useDeleteEmployee,
  useEmployees,
  useUpdateEmployee,
} from '../../apis/users'
import { apiErrorMessage } from '../../apis/apiError'
import ConfirmModal from '../../components/ConfirmModal'
import type { Employee, EmployeePayload } from '../../types/users'
import EmployeeForm from './EmployeeDialog'
import { dateInputValue, emptyEmployeeForm } from './employeeFields'

const Employees = () => {
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [removing, setRemoving] = useState<Employee | null>(null)

  const employees = useEmployees(search, page)
  const createEmployee = useCreateEmployee()
  const deleteEmployee = useDeleteEmployee()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const rows = employees.data?.data ?? []
  const pagination = employees.data?.pagination
  const totalPages = pagination ? Math.max(1, Math.ceil(pagination.total / pagination.limit)) : 1

  const saveNew = (payload: EmployeePayload) => {
    createEmployee.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message || 'Employee added.')
        setCreating(false)
        setPage(1)
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not add the employee.'))
      },
    })
  }

  const confirmDelete = () => {
    if (!removing) return
    deleteEmployee.mutate(removing.uuid, {
      onSuccess: (response) => {
        toast.success(response.message || 'Employee deleted.')
        setRemoving(null)
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not delete the employee.'))
      },
    })
  }

  const openEmployee = (uuid: string) => navigate(`/employees/${uuid}`)

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-baseline gap-3">
          <h1 className="text-heading font-normal" style={{ fontFamily: '"Young Serif", serif' }}>
            Employees
          </h1>
          {pagination && <p className="text-size text-muted">{pagination.total} people</p>}
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:ml-auto">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search employees"
            aria-label="Search employees"
            className="h-11 min-w-0 flex-1 rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 sm:w-64 sm:flex-none"
          />
          <button
            type="button"
            className="h-11 shrink-0 rounded-xl bg-accent px-3.5 text-size font-semibold whitespace-nowrap text-white hover:bg-accent-hover sm:px-4"
            onClick={() => setCreating(true)}
          >
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add employee</span>
          </button>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
        {employees.isPending && <p className="px-5 py-8 text-size text-muted">Loading employees…</p>}
        {employees.isError && (
          <div className="px-5 py-8">
            <p className="text-size text-danger">
              {apiErrorMessage(employees.error, 'Could not load employees.')}
            </p>
            <button
              type="button"
              className="mt-3 text-size font-semibold text-accent"
              onClick={() => employees.refetch()}
            >
              Try again
            </button>
          </div>
        )}
        {employees.isSuccess && rows.length === 0 && (
          <p className="px-5 py-8 text-size text-muted">No employees match this search.</p>
        )}
        {rows.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] text-left text-size">
                <thead className="border-b border-line bg-stripe text-size tracking-[0.12em] text-label uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap lg:px-5">Name</th>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap lg:px-5">Email</th>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap lg:px-5">Department</th>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap lg:px-5">Date of birth</th>
                    <th className="px-4 py-2 font-semibold whitespace-nowrap lg:px-5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((employee, index) => (
                    <tr
                      key={employee.uuid}
                      className={`cursor-pointer border-b border-line-soft last:border-0 hover:bg-hover ${
                        index % 2 === 0 ? 'bg-stripe' : 'bg-surface'
                      }`}
                      onClick={() => openEmployee(employee.uuid)}
                    >
                      <td className="max-w-[12rem] truncate px-4 py-2 font-semibold lg:px-5">{employee.name}</td>
                      <td className="max-w-[16rem] truncate px-4 py-2 text-muted lg:px-5">{employee.email}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-muted lg:px-5">{employee.department}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-muted lg:px-5">{dateInputValue(employee.dob)}</td>
                      <td className="px-4 py-2 lg:px-5">
                        <RowActions
                          onEdit={() => setEditing(employee)}
                          onDelete={() => setRemoving(employee)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-line-soft md:hidden">
              {rows.map((employee, index) => (
                <li
                  key={employee.uuid}
                  className={`cursor-pointer px-4 py-2.5 hover:bg-hover ${
                    index % 2 === 0 ? 'bg-stripe' : 'bg-surface'
                  }`}
                  onClick={() => openEmployee(employee.uuid)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{employee.name}</p>
                      <p className="mt-1 truncate text-size text-muted">{employee.email}</p>
                      <p className="mt-1 text-size text-muted">
                        {employee.department} · {dateInputValue(employee.dob)}
                      </p>
                    </div>
                    <RowActions
                      onEdit={() => setEditing(employee)}
                      onDelete={() => setRemoving(employee)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {pagination && pagination.total > pagination.limit && (
        <div className="mt-4 flex items-center justify-between text-size">
          <button
            type="button"
            disabled={page <= 1}
            className="h-10 rounded-xl px-3 font-semibold text-accent disabled:opacity-40"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </button>
          <span className="text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            className="h-10 rounded-xl px-3 font-semibold text-accent disabled:opacity-40"
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}

      {creating && (
        <EmployeeForm
          title="Add employee"
          submitLabel="Add employee"
          initialValues={emptyEmployeeForm}
          submitting={createEmployee.isPending}
          onClose={() => setCreating(false)}
          onSubmit={saveNew}
        />
      )}
      {editing && (
        <EditEmployee
          employee={editing}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <ConfirmModal
          title="Delete employee"
          message={`Delete ${removing.name}? This removes the employee record.`}
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          pending={deleteEmployee.isPending}
          onCancel={() => setRemoving(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}

function EditEmployee({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const updateEmployee = useUpdateEmployee(employee.uuid)

  const save = (payload: EmployeePayload) => {
    updateEmployee.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message || 'Employee updated.')
        onClose()
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not update the employee.'))
      },
    })
  }

  return (
    <EmployeeForm
      title="Edit employee"
      submitLabel="Save changes"
      initialValues={{
        name: employee.name,
        email: employee.email,
        dob: dateInputValue(employee.dob),
        address: employee.address,
        department: employee.department,
      }}
      submitting={updateEmployee.isPending}
      onClose={onClose}
      onSubmit={save}
    />
  )
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        aria-label="Edit employee"
        title="Edit"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-accent hover:bg-hover"
        onClick={(event) => {
          event.stopPropagation()
          onEdit()
        }}
      >
        <PencilIcon />
      </button>
      <button
        type="button"
        aria-label="Delete employee"
        title="Delete"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
        onClick={(event) => {
          event.stopPropagation()
          onDelete()
        }}
      >
        <TrashIcon />
      </button>
    </div>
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

export default Employees
