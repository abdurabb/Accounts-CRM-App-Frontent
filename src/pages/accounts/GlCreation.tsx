import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../apis/apiError'
import {
  useAcGrandSubGroupPages,
  useAcGroups,
  useAcSubGroupPages,
  useAcSubGroups,
  useCreateAcGrandSubGroup,
  useCreateAcGroup,
  useCreateAcSubGroup,
  useDeleteAcGrandSubGroups,
  useDeleteAcGroup,
  useDeleteAcSubGroups,
  useUpdateAcGrandSubGroup,
  useUpdateAcGroup,
  useUpdateAcSubGroup,
} from '../../apis/groups'
import ConfirmModal from '../../components/ConfirmModal'
import { useDebounce } from '../../hooks/useDebounce'
import { useScrollPagination } from '../../hooks/useScrollPagination'
import { selectAuth } from '../../redux/auth/authSlice'
import { useAppSelector } from '../../redux/hooks'
import type { AcGrandSubGroup, AcGroup, AcSubGroup } from '../../types/groups'

const NAME_MAX = 255
const PAGE_LIMIT = 10

const groupTones = [
  { idle: 'bg-accent text-white', selected: 'bg-accent-hover text-white ring-2 ring-accent ring-offset-2 ring-offset-canvas' },
  { idle: 'bg-[#b42318] text-white', selected: 'bg-[#9c1e14] text-white ring-2 ring-[#b42318] ring-offset-2 ring-offset-canvas' },
  { idle: 'bg-[#1d4e89] text-white', selected: 'bg-[#173e6c] text-white ring-2 ring-[#1d4e89] ring-offset-2 ring-offset-canvas' },
  { idle: 'bg-[#4b5563] text-white', selected: 'bg-[#374151] text-white ring-2 ring-[#4b5563] ring-offset-2 ring-offset-canvas' },
  { idle: 'bg-[#8a6a2f] text-white', selected: 'bg-[#6f5526] text-white ring-2 ring-[#8a6a2f] ring-offset-2 ring-offset-canvas' },
  { idle: 'bg-[#3f3f46] text-white', selected: 'bg-[#27272a] text-white ring-2 ring-[#3f3f46] ring-offset-2 ring-offset-canvas' },
] as const

const GlCreation = () => {
  const role = useAppSelector(selectAuth).role
  const canManage = role === 'owner'

  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), 300)
  const [selectedUuid, setSelectedUuid] = useState<string | null>(null)
  const [selectedSubGroup, setSelectedSubGroup] = useState<AcSubGroup | null>(null)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<AcGroup | null>(null)
  const [removing, setRemoving] = useState<AcGroup | null>(null)

  const groupsQuery = useAcGroups(search)
  const createGroup = useCreateAcGroup()
  const updateGroup = useUpdateAcGroup()
  const deleteGroup = useDeleteAcGroup()

  const groups = groupsQuery.data?.data ?? []
  const selectedGroup =
    groups.find((group) => group.uuid === selectedUuid) ?? groups[0] ?? null
  const firstSubGroups = useAcSubGroups(selectedGroup?.uuid ?? '', '', 1, PAGE_LIMIT)
  const defaultSubGroup = firstSubGroups.data?.data[0] ?? null
  const activeSubGroup =
    selectedSubGroup && selectedGroup && selectedSubGroup.parentUuid === selectedGroup.uuid
      ? selectedSubGroup
      : defaultSubGroup

  useEffect(() => {
    if (!groupsQuery.error) return
    toast.error(apiErrorMessage(groupsQuery.error, 'Could not load account groups.'))
  }, [groupsQuery.error])

  const saveNew = (name: string) => {
    createGroup.mutate(
      { name },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Account group created.')
          setCreating(false)
          if (response.data?.uuid) {
            setSelectedUuid(response.data.uuid)
            setSelectedSubGroup(null)
          }
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not create the account group.'))
        },
      },
    )
  }

  const saveEdit = (name: string) => {
    if (!editing) return
    updateGroup.mutate(
      { uuid: editing.uuid, payload: { name } },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Account group updated.')
          setEditing(null)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not update the account group.'))
        },
      },
    )
  }

  const confirmDelete = () => {
    if (!removing) return
    deleteGroup.mutate(removing.uuid, {
      onSuccess: (response) => {
        toast.success(response.message || 'Account group deleted.')
        if (selectedGroup?.uuid === removing.uuid) {
          setSelectedUuid(null)
          setSelectedSubGroup(null)
        }
        setRemoving(null)
      },
      onError: (error) => {
        toast.error(apiErrorMessage(error, 'Could not delete the account group.'))
      },
    })
  }

  return (
    <section className="-my-6 flex min-h-[calc(100svh-7rem)] flex-col py-2 font-sans text-size">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-baseline gap-3">
          <p className="text-size font-semibold tracking-[0.18em] text-label uppercase">GL Creation</p>
          {groupsQuery.isSuccess && (
            <p className="text-size text-muted">
              {groups.length} {groups.length === 1 ? 'group' : 'groups'}
            </p>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:ml-auto">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search groups"
            aria-label="Search account groups"
            className="h-10 min-w-0 flex-1 rounded-xl border border-field bg-surface px-3.5 text-size outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 sm:w-56 sm:flex-none"
          />
          {canManage && (
            <button
              type="button"
              className="h-10 shrink-0 rounded-xl bg-accent px-3.5 text-size font-semibold whitespace-nowrap text-white hover:bg-accent-hover"
              onClick={() => setCreating(true)}
            >
              Add group
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-surface px-4 py-5 sm:px-6">
        {groupsQuery.isPending && (
          <p className="py-6 text-center text-size text-muted">Loading groups…</p>
        )}

        {groupsQuery.isError && (
          <div className="py-6 text-center">
            <p className="text-size text-danger">
              {apiErrorMessage(groupsQuery.error, 'Could not load account groups.')}
            </p>
            <button
              type="button"
              className="mt-3 text-size font-semibold text-accent"
              onClick={() => groupsQuery.refetch()}
            >
              Try again
            </button>
          </div>
        )}

        {groupsQuery.isSuccess && groups.length === 0 && (
          <p className="py-6 text-center text-size text-muted">
            {search ? 'No groups match this search.' : 'No account groups yet.'}
          </p>
        )}

        {groups.length > 0 && (
          <div className="flex flex-wrap items-stretch justify-center gap-2">
            {groups.map((group, index) => {
              const tone = groupTones[index % groupTones.length]
              const selected = selectedGroup?.uuid === group.uuid

              return (
                <div
                  key={group.uuid}
                  className={`flex min-w-[7.5rem] max-w-[11rem] overflow-hidden rounded-lg shadow-[0_1px_0_rgba(16,33,28,0.06)] ${
                    selected ? tone.selected : tone.idle
                  }`}
                >
                  <button
                    type="button"
                    className="flex min-h-10 min-w-0 flex-1 flex-col items-start justify-center px-2.5 py-1.5 text-left text-size"
                    onClick={() => {
                      setSelectedUuid(group.uuid)
                      setSelectedSubGroup(null)
                    }}
                    aria-pressed={selected}
                  >
                    <span className="text-size font-semibold tracking-[0.12em] text-white/75">
                      {group.ACGCODE}
                    </span>
                    <span className="w-full truncate text-size font-semibold">{group.name}</span>
                  </button>
                  {canManage && (
                    <div className="flex flex-col items-center justify-center border-l border-white/15 px-0.5 py-0.5">
                      <button
                        type="button"
                        aria-label={`Edit ${group.name}`}
                        title="Edit"
                        className="flex h-6 w-6 items-center justify-center rounded-md text-white/90 hover:bg-white/15"
                        onClick={() => setEditing(group)}
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${group.name}`}
                        title="Delete"
                        className="flex h-6 w-6 items-center justify-center rounded-md text-white/90 hover:bg-white/15"
                        onClick={() => setRemoving(group)}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-4 grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
        <GroupLevelPanel
          key={`group-${selectedGroup?.uuid ?? 'none'}`}
          group={selectedGroup}
          canManage={canManage}
          selectedSubUuid={activeSubGroup?.uuid ?? null}
          onSelectSubGroup={setSelectedSubGroup}
        />
        <LedgerLevelPanel
          key={`ledger-${activeSubGroup?.uuid ?? 'none'}`}
          subGroup={activeSubGroup}
          canManage={canManage}
        />
      </div>

      {creating && (
        <NameForm
          title="Add group"
          fieldLabel="Group name"
          emptyError="Enter a group name."
          submitLabel="Add group"
          initialName=""
          submitting={createGroup.isPending}
          onClose={() => setCreating(false)}
          onSubmit={saveNew}
        />
      )}
      {editing && (
        <NameForm
          title="Edit group"
          fieldLabel="Group name"
          emptyError="Enter a group name."
          submitLabel="Save changes"
          initialName={editing.name}
          submitting={updateGroup.isPending}
          onClose={() => setEditing(null)}
          onSubmit={saveEdit}
        />
      )}
      {removing && (
        <ConfirmModal
          title="Delete group"
          message={`Delete ${removing.name}? Groups with sub groups or ledger accounts cannot be removed.`}
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          pending={deleteGroup.isPending}
          onCancel={() => setRemoving(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}

function GroupLevelPanel({
  group,
  canManage,
  selectedSubUuid,
  onSelectSubGroup,
}: {
  group: AcGroup | null
  canManage: boolean
  selectedSubUuid: string | null
  onSelectSubGroup: (subGroup: AcSubGroup | null) => void
}) {
  const parentUuid = group?.uuid ?? ''
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), 300)
  const [pageCount, setPageCount] = useState(1)
  const [pageSearch, setPageSearch] = useState(search)
  if (pageSearch !== search) {
    setPageSearch(search)
    setPageCount(1)
  }
  const limit = PAGE_LIMIT
  const page = pageCount
  const subGroupsQuery = useAcSubGroupPages(parentUuid, search, page, limit)
  const createSubGroup = useCreateAcSubGroup()
  const updateSubGroup = useUpdateAcSubGroup()
  const deleteSubGroups = useDeleteAcSubGroups()

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<AcSubGroup | null>(null)
  const [removing, setRemoving] = useState<AcSubGroup[] | null>(null)
  const [checked, setChecked] = useState<string[]>([])

  const rows = subGroupsQuery.rows
  const visibleChecked = checked.filter((uuid) => rows.some((row) => row.uuid === uuid))
  const allChecked = rows.length > 0 && visibleChecked.length === rows.length
  const listRef = useScrollPagination(
    Boolean(group) && subGroupsQuery.hasMore && !subGroupsQuery.isFetchingMore,
    () => {
      if (!subGroupsQuery.hasMore || subGroupsQuery.isFetchingMore) return
      setPageCount((current) => current + 1)
    },
    rows.length,
  )

  useEffect(() => {
    if (!subGroupsQuery.error) return
    toast.error(apiErrorMessage(subGroupsQuery.error, 'Could not load sub groups.'))
  }, [subGroupsQuery.error])

  const toggleAll = () => {
    setChecked(allChecked ? [] : rows.map((row) => row.uuid))
  }

  const toggleOne = (uuid: string) => {
    setChecked((current) =>
      current.includes(uuid) ? current.filter((id) => id !== uuid) : [...current, uuid],
    )
  }

  const saveNew = (name: string) => {
    if (!group) return
    createSubGroup.mutate(
      { parentUuid: group.uuid, name },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Sub group created.')
          setCreating(false)
          if (response.data) onSelectSubGroup(response.data)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not create the sub group.'))
        },
      },
    )
  }

  const saveEdit = (name: string) => {
    if (!editing || !group) return
    updateSubGroup.mutate(
      { uuid: editing.uuid, name, parentUuid: group.uuid },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Sub group updated.')
          setEditing(null)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not update the sub group.'))
        },
      },
    )
  }

  const confirmDelete = () => {
    if (!removing || !group) return
    const uuids = removing.map((row) => row.uuid)
    deleteSubGroups.mutate(
      { uuids, parentUuid: group.uuid },
      {
        onSuccess: (response) => {
          toast.success(
            response.message ||
              (uuids.length > 1 ? 'Sub groups deleted.' : 'Sub group deleted.'),
          )
          setChecked((current) => current.filter((uuid) => !uuids.includes(uuid)))
          if (selectedSubUuid && uuids.includes(selectedSubUuid)) onSelectSubGroup(null)
          setRemoving(null)
        },
        onError: (error) => {
          toast.error(
            apiErrorMessage(
              error,
              uuids.length > 1 ? 'Could not delete the sub groups.' : 'Could not delete the sub group.',
            ),
          )
        },
      },
    )
  }

  return (
    <section className="flex min-h-[22rem] flex-col overflow-hidden rounded-2xl border border-line bg-surface font-sans text-size">
      <div className="flex flex-col gap-3 border-b border-line bg-accent px-4 py-2.5 text-white sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-size font-semibold">Group Level</p>
          <p className="truncate text-size text-white/80">
            {group ? `${group.ACGCODE} ${group.name}` : 'Select a group'}
          </p>
        </div>
        {group && (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:justify-end">
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search Group Level"
              aria-label="Search Group Level"
              className="h-9 min-w-0 flex-1 rounded-lg border border-white/30 bg-white px-3 text-size text-ink outline-none focus:border-white sm:max-w-48 sm:flex-none"
            />
            {canManage && (
              <>
                <button
                  type="button"
                  className="h-9 rounded-lg bg-white px-3 text-size font-semibold text-accent hover:bg-soft"
                  onClick={() => setCreating(true)}
                >
                  New
                </button>
                <button
                  type="button"
                  disabled={visibleChecked.length === 0}
                  className="h-9 rounded-lg bg-danger px-3 text-size font-semibold text-white hover:bg-danger-hover disabled:opacity-50"
                  onClick={() => setRemoving(rows.filter((row) => visibleChecked.includes(row.uuid)))}
                >
                  {visibleChecked.length > 1 ? `Delete (${visibleChecked.length})` : 'Delete'}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {!group && (
        <p className="px-4 py-8 text-center text-size text-muted">Select a group to see its sub groups.</p>
      )}

      {group && subGroupsQuery.isPending && (
        <p className="px-4 py-8 text-center text-size text-muted">Loading sub groups…</p>
      )}

      {group && subGroupsQuery.isError && rows.length === 0 && (
        <div className="px-4 py-8 text-center">
          <p className="text-size text-danger">
            {apiErrorMessage(subGroupsQuery.error, 'Could not load sub groups.')}
          </p>
          <button
            type="button"
            className="mt-3 text-size font-semibold text-accent"
            onClick={() => subGroupsQuery.refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {group && subGroupsQuery.isSuccess && rows.length === 0 && (
        <p className="px-4 py-8 text-center text-size text-muted">
          {search ? 'No sub groups match this search.' : 'No sub groups in this group yet.'}
        </p>
      )}

      {group && rows.length > 0 && (
        <div ref={listRef} className="max-h-[min(32rem,calc(100svh-18rem))] min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[32rem] text-left text-size">
            <thead className="sticky top-0 border-b border-line bg-stripe text-size text-label">
              <tr>
                {canManage && (
                  <th className="w-10 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label="Select all sub groups"
                      className="size-4 cursor-pointer accent-accent"
                    />
                  </th>
                )}
                <th className="px-3 py-2 font-semibold whitespace-nowrap">TYPE</th>
                <th className="px-3 py-2 font-semibold">DESCRIPTION</th>
                {/* <th className="px-3 py-2 font-semibold whitespace-nowrap">NATURE</th> */}
                <th className="px-3 py-2 font-semibold whitespace-nowrap">UNDER</th>
                {canManage && <th className="px-3 py-2 font-semibold whitespace-nowrap">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const selected = selectedSubUuid === row.uuid
                return (
                  <tr
                    key={row.uuid}
                    className={`cursor-pointer border-b border-line-soft last:border-0 ${
                      selected ? 'bg-soft' : index % 2 === 0 ? 'bg-stripe' : 'bg-surface'
                    } hover:bg-hover`}
                    onClick={() => onSelectSubGroup(row)}
                  >
                    {canManage && (
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={visibleChecked.includes(row.uuid)}
                          onChange={() => toggleOne(row.uuid)}
                          onClick={(event) => event.stopPropagation()}
                          aria-label={`Select ${row.name}`}
                          className="size-4 cursor-pointer accent-accent"
                        />
                      </td>
                    )}
                    <td className="px-3 py-2 font-semibold whitespace-nowrap">{row.ACGCODE}</td>
                    <td className="px-3 py-2">{row.name}</td>
                    {/* <td className="px-3 py-2 whitespace-nowrap text-muted">
                      {group.ACGCODE}.{group.name}
                    </td> */}
                    <td className="px-3 py-2 text-muted">—</td>
                    {canManage && (
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Edit ${row.name}`}
                            title="Edit"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-accent hover:bg-hover"
                            onClick={(event) => {
                              event.stopPropagation()
                              onSelectSubGroup(row)
                              setEditing(row)
                            }}
                          >
                            <PencilIcon />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${row.name}`}
                            title="Delete"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
                            onClick={(event) => {
                              event.stopPropagation()
                              setRemoving([row])
                            }}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {subGroupsQuery.isFetchingMore && (
            <p className="px-4 py-3 text-center text-size text-muted">Loading more sub groups…</p>
          )}
          {subGroupsQuery.isError && (
            <div className="px-4 py-3 text-center">
              <p className="text-size text-danger">
                {apiErrorMessage(subGroupsQuery.error, 'Could not load more sub groups.')}
              </p>
              <button
                type="button"
                className="mt-2 text-size font-semibold text-accent"
                onClick={() => subGroupsQuery.refetch()}
              >
                Try again
              </button>
            </div>
          )}
        </div>
      )}

      {creating && (
        <NameForm
          title="Add sub group"
          fieldLabel="Sub group name"
          emptyError="Enter a sub group name."
          submitLabel="Add sub group"
          initialName=""
          submitting={createSubGroup.isPending}
          onClose={() => setCreating(false)}
          onSubmit={saveNew}
        />
      )}
      {editing && (
        <NameForm
          title="Edit sub group"
          fieldLabel="Sub group name"
          emptyError="Enter a sub group name."
          submitLabel="Save changes"
          initialName={editing.name}
          submitting={updateSubGroup.isPending}
          onClose={() => setEditing(null)}
          onSubmit={saveEdit}
        />
      )}
      {removing && (
        <ConfirmModal
          title={removing.length > 1 ? 'Delete sub groups' : 'Delete sub group'}
          message={
            removing.length > 1
              ? `Delete ${removing.length} sub groups? Sub groups used by ledger accounts cannot be removed.`
              : `Delete ${removing[0].name}? Sub groups with grand sub groups or ledger accounts cannot be removed.`
          }
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          pending={deleteSubGroups.isPending}
          onCancel={() => setRemoving(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}

function LedgerLevelPanel({
  subGroup,
  canManage,
}: {
  subGroup: AcSubGroup | null
  canManage: boolean
}) {
  const parentUuid = subGroup?.uuid ?? ''
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), 300)
  const [pageCount, setPageCount] = useState(1)
  const [pageSearch, setPageSearch] = useState(search)
  if (pageSearch !== search) {
    setPageSearch(search)
    setPageCount(1)
  }
  const limit = PAGE_LIMIT
  const page = pageCount
  const grandSubGroupsQuery = useAcGrandSubGroupPages(parentUuid, search, page, limit)
  const createGrandSubGroup = useCreateAcGrandSubGroup()
  const updateGrandSubGroup = useUpdateAcGrandSubGroup()
  const deleteGrandSubGroups = useDeleteAcGrandSubGroups()

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<AcGrandSubGroup | null>(null)
  const [removing, setRemoving] = useState<AcGrandSubGroup[] | null>(null)
  const [checked, setChecked] = useState<string[]>([])

  const rows = grandSubGroupsQuery.rows
  const visibleChecked = checked.filter((uuid) => rows.some((row) => row.uuid === uuid))
  const allChecked = rows.length > 0 && visibleChecked.length === rows.length
  const listRef = useScrollPagination(
    Boolean(subGroup) && grandSubGroupsQuery.hasMore && !grandSubGroupsQuery.isFetchingMore,
    () => {
      if (!grandSubGroupsQuery.hasMore || grandSubGroupsQuery.isFetchingMore) return
      setPageCount((current) => current + 1)
    },
    rows.length,
  )

  useEffect(() => {
    if (!grandSubGroupsQuery.error) return
    toast.error(apiErrorMessage(grandSubGroupsQuery.error, 'Could not load grand sub groups.'))
  }, [grandSubGroupsQuery.error])

  const toggleAll = () => {
    setChecked(allChecked ? [] : rows.map((row) => row.uuid))
  }

  const toggleOne = (uuid: string) => {
    setChecked((current) =>
      current.includes(uuid) ? current.filter((id) => id !== uuid) : [...current, uuid],
    )
  }

  const saveNew = (name: string) => {
    if (!subGroup) return
    createGrandSubGroup.mutate(
      { parentUuid: subGroup.uuid, name },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Grand sub group created.')
          setCreating(false)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not create the grand sub group.'))
        },
      },
    )
  }

  const saveEdit = (name: string) => {
    if (!editing || !subGroup) return
    updateGrandSubGroup.mutate(
      { uuid: editing.uuid, name, parentUuid: subGroup.uuid },
      {
        onSuccess: (response) => {
          toast.success(response.message || 'Grand sub group updated.')
          setEditing(null)
        },
        onError: (error) => {
          toast.error(apiErrorMessage(error, 'Could not update the grand sub group.'))
        },
      },
    )
  }

  const confirmDelete = () => {
    if (!removing || !subGroup) return
    const uuids = removing.map((row) => row.uuid)
    deleteGrandSubGroups.mutate(
      { uuids, parentUuid: subGroup.uuid },
      {
        onSuccess: (response) => {
          toast.success(
            response.message ||
              (uuids.length > 1 ? 'Grand sub groups deleted.' : 'Grand sub group deleted.'),
          )
          setChecked((current) => current.filter((uuid) => !uuids.includes(uuid)))
          setRemoving(null)
        },
        onError: (error) => {
          toast.error(
            apiErrorMessage(
              error,
              uuids.length > 1
                ? 'Could not delete the grand sub groups.'
                : 'Could not delete the grand sub group.',
            ),
          )
        },
      },
    )
  }

  return (
    <section className="flex min-h-[22rem] flex-col overflow-hidden rounded-2xl border border-line bg-surface font-sans text-size">
      <div className="flex flex-col gap-3 border-b border-line bg-accent px-4 py-2.5 text-white sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-size font-semibold">Ledger Level</p>
          <p className="truncate text-size text-white/80">
            {subGroup ? `${subGroup.ACGCODE} ${subGroup.name}` : 'Select a sub group'}
          </p>
        </div>
        {subGroup && (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:justify-end">
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search Ledger Accounts"
              aria-label="Search Ledger Accounts"
              className="h-9 min-w-0 flex-1 rounded-lg border border-white/30 bg-white px-3 text-size text-ink outline-none focus:border-white sm:max-w-48 sm:flex-none"
            />
            {canManage && (
              <>
                <button
                  type="button"
                  className="h-9 rounded-lg bg-white px-3 text-size font-semibold text-accent hover:bg-soft"
                  onClick={() => setCreating(true)}
                >
                  New
                </button>
                <button
                  type="button"
                  disabled={visibleChecked.length === 0}
                  className="h-9 rounded-lg bg-danger px-3 text-size font-semibold text-white hover:bg-danger-hover disabled:opacity-50"
                  onClick={() => setRemoving(rows.filter((row) => visibleChecked.includes(row.uuid)))}
                >
                  {visibleChecked.length > 1 ? `Delete (${visibleChecked.length})` : 'Delete'}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {!subGroup && (
        <p className="px-4 py-8 text-center text-size text-muted">
          Select a sub group to see its grand sub groups.
        </p>
      )}

      {subGroup && grandSubGroupsQuery.isPending && (
        <p className="px-4 py-8 text-center text-size text-muted">Loading grand sub groups…</p>
      )}

      {subGroup && grandSubGroupsQuery.isError && rows.length === 0 && (
        <div className="px-4 py-8 text-center">
          <p className="text-size text-danger">
            {apiErrorMessage(grandSubGroupsQuery.error, 'Could not load grand sub groups.')}
          </p>
          <button
            type="button"
            className="mt-3 text-size font-semibold text-accent"
            onClick={() => grandSubGroupsQuery.refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {subGroup && grandSubGroupsQuery.isSuccess && rows.length === 0 && (
        <p className="px-4 py-8 text-center text-size text-muted">
          {search ? 'No grand sub groups match this search.' : 'No grand sub groups in this sub group yet.'}
        </p>
      )}

      {subGroup && rows.length > 0 && (
        <div ref={listRef} className="max-h-[min(32rem,calc(100svh-18rem))] min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[32rem] text-left text-size">
            <thead className="sticky top-0 border-b border-line bg-stripe text-size text-label">
              <tr>
                {canManage && (
                  <th className="w-10 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label="Select all grand sub groups"
                      className="size-4 cursor-pointer accent-accent"
                    />
                  </th>
                )}
                <th className="px-3 py-2 font-semibold whitespace-nowrap">TYPE</th>
                <th className="px-3 py-2 font-semibold">DESCRIPTION</th>
                <th className="px-3 py-2 font-semibold whitespace-nowrap">UNDER</th>
                {canManage && <th className="px-3 py-2 font-semibold whitespace-nowrap">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={row.uuid}
                  className={`border-b border-line-soft last:border-0 ${
                    index % 2 === 0 ? 'bg-stripe' : 'bg-surface'
                  } hover:bg-hover`}
                >
                  {canManage && (
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={visibleChecked.includes(row.uuid)}
                        onChange={() => toggleOne(row.uuid)}
                        aria-label={`Select ${row.name}`}
                        className="size-4 cursor-pointer accent-accent"
                      />
                    </td>
                  )}
                  <td className="px-3 py-2 font-semibold whitespace-nowrap">{row.ACGCODE}</td>
                  <td className="px-3 py-2">{row.name}</td>
                  <td className="px-3 py-2 text-muted">{subGroup.name}</td>
                  {canManage && (
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${row.name}`}
                          title="Edit"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-accent hover:bg-hover"
                          onClick={() => setEditing(row)}
                        >
                          <PencilIcon />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${row.name}`}
                          title="Delete"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
                          onClick={() => setRemoving([row])}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {grandSubGroupsQuery.isFetchingMore && (
            <p className="px-4 py-3 text-center text-size text-muted">Loading more grand sub groups…</p>
          )}
          {grandSubGroupsQuery.isError && (
            <div className="px-4 py-3 text-center">
              <p className="text-size text-danger">
                {apiErrorMessage(grandSubGroupsQuery.error, 'Could not load more grand sub groups.')}
              </p>
              <button
                type="button"
                className="mt-2 text-size font-semibold text-accent"
                onClick={() => grandSubGroupsQuery.refetch()}
              >
                Try again
              </button>
            </div>
          )}
        </div>
      )}

      {creating && (
        <NameForm
          title="Add grand sub group"
          fieldLabel="Grand sub group name"
          emptyError="Enter a grand sub group name."
          submitLabel="Add grand sub group"
          initialName=""
          submitting={createGrandSubGroup.isPending}
          onClose={() => setCreating(false)}
          onSubmit={saveNew}
        />
      )}
      {editing && (
        <NameForm
          title="Edit grand sub group"
          fieldLabel="Grand sub group name"
          emptyError="Enter a grand sub group name."
          submitLabel="Save changes"
          initialName={editing.name}
          submitting={updateGrandSubGroup.isPending}
          onClose={() => setEditing(null)}
          onSubmit={saveEdit}
        />
      )}
      {removing && (
        <ConfirmModal
          title={removing.length > 1 ? 'Delete grand sub groups' : 'Delete grand sub group'}
          message={
            removing.length > 1
              ? `Delete ${removing.length} grand sub groups? Grand sub groups used by ledger accounts cannot be removed.`
              : `Delete ${removing[0].name}? Grand sub groups used by ledger accounts cannot be removed.`
          }
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          pending={deleteGrandSubGroups.isPending}
          onCancel={() => setRemoving(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  )
}

function NameForm({
  title,
  fieldLabel,
  emptyError,
  submitLabel,
  initialName,
  submitting,
  onClose,
  onSubmit,
}: {
  title: string
  fieldLabel: string
  emptyError: string
  submitLabel: string
  initialName: string
  submitting: boolean
  onClose: () => void
  onSubmit: (name: string) => void
}) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError(emptyError)
      return
    }
    if (trimmed.length > NAME_MAX) {
      setError(`Use ${NAME_MAX} characters or fewer.`)
      return
    }
    onSubmit(trimmed)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-overlay/40 p-4 font-sans text-size">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="name-form-title"
        className="my-auto w-full max-w-md rounded-2xl bg-surface p-4 shadow-xl sm:p-6"
      >
        <h2 id="name-form-title" className="text-size font-normal text-ink">
          {title}
        </h2>
        <form className="mt-6" noValidate onSubmit={handleSubmit}>
          <label className="block text-size font-semibold text-ink">
            {fieldLabel}
            <input
              value={name}
              disabled={submitting}
              autoFocus
              maxLength={NAME_MAX}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
              className={`mt-2 h-11 w-full rounded-xl border bg-surface px-3.5 text-size text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10 disabled:opacity-60 ${
                error ? 'border-danger' : 'border-field'
              }`}
            />
          </label>
          {error && <p className="mt-2 text-size font-medium text-danger">{error}</p>}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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

function PencilIcon({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <path d="M13.5 6.5l3 3" />
    </svg>
  )
}

function TrashIcon({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 7h14" />
      <path d="M9 7V5h6v2" />
      <path d="M8 7l.8 12h6.4L16 7" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  )
}

export default GlCreation
