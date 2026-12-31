import { useEffect, useState, type SubmitEvent } from 'react'
import { BackendServiceError, type ManagedUser } from '../services/BackendService'
import { useAuth } from '../contexts/auth'
import { useBackend } from '../contexts/backend'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from '../config/settings'

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof BackendServiceError ? error.message : fallback
}

function UserManagementPage() {
  const backend = useBackend()
  const { authState } = useAuth()
  const currentUsername =
    authState.kind === 'authenticated' ? authState.user.username : null
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [isCreating, setIsCreating] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    async function loadUsers() {
      try {
        const result = await backend.listUsers()
        if (active) {
          setUsers(result)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            getErrorMessage(error, 'Could not load users. Check the backend connection and try again.'),
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadUsers()
    return () => {
      active = false
    }
  }, [backend, reloadCount])

  async function handleCreateUser(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const username = formData.get('username')
    const password = formData.get('password')
    const isAdmin = formData.get('is_admin') === 'on'

    if (typeof username !== 'string' || typeof password !== 'string') {
      setActionError('Enter a username and password.')
      return
    }
    if (
      Array.from(username).length < USERNAME_MIN_LENGTH ||
      Array.from(username).length > USERNAME_MAX_LENGTH
    ) {
      setActionError(
        `The username must contain ${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} characters.`,
      )
      return
    }
    if (
      Array.from(password).length < PASSWORD_MIN_LENGTH ||
      Array.from(password).length > PASSWORD_MAX_LENGTH
    ) {
      setActionError(
        `The password must contain ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters.`,
      )
      return
    }

    setIsCreating(true)
    setActionError('')
    try {
      const createdUser = await backend.createUser({
        username,
        password,
        is_admin: isAdmin,
      })
      setUsers((currentUsers) => [...currentUsers, createdUser].sort((a, b) => a.id - b.id))
      form.reset()
    } catch (error) {
      setActionError(getErrorMessage(error, 'Could not create the user.'))
    } finally {
      setIsCreating(false)
    }
  }

  async function handleDeleteUser(user: ManagedUser) {
    if (user.username === currentUsername) {
      return
    }
    if (!window.confirm(`Delete user "${user.username}"?`)) {
      return
    }

    setDeletingUserId(user.id)
    setActionError('')
    try {
      await backend.deleteUser(user.id)
      setUsers((currentUsers) => currentUsers.filter((current) => current.id !== user.id))
    } catch (error) {
      setActionError(getErrorMessage(error, 'Could not delete the user.'))
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <section className="user-management-page">
      <h2>User Management</h2>

      <section aria-labelledby="users-heading" className="user-management-section">
        <div className="user-management-section__header">
          <h3 id="users-heading">Users</h3>
          <button
            disabled={isLoading}
            onClick={() => {
              setIsLoading(true)
              setLoadError('')
              setReloadCount((count) => count + 1)
            }}
            type="button"
          >
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
        {loadError && <p className="user-management-error" role="alert">{loadError}</p>}
        {isLoading && <p role="status">Loading users...</p>}
        {!isLoading && !loadError && users.length === 0 && (
          <p>No users found.</p>
        )}
        {!isLoading && !loadError && users.length > 0 && (
          <div className="user-table-wrapper">
            <table className="user-table">
              <thead>
                <tr>
                  <th scope="col">Username</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isCurrentUser = user.username === currentUsername
                  return (
                    <tr key={user.id}>
                      <th scope="row">
                        {user.username}{isCurrentUser ? ' (you)' : ''}
                      </th>
                      <td>{user.is_admin ? 'Admin' : 'User'}</td>
                      <td>{user.is_active ? 'Active' : 'Inactive'}</td>
                      <td>{new Date(user.created_at).toLocaleString()}</td>
                      <td>
                        {isCurrentUser ? (
                          <span>Cannot delete yourself</span>
                        ) : (
                          <button
                            disabled={deletingUserId !== null}
                            onClick={() => void handleDeleteUser(user)}
                            type="button"
                          >
                            {deletingUserId === user.id ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="create-user-heading" className="user-management-section">
        <h3 id="create-user-heading">Add user</h3>
        <form className="user-create-form" onSubmit={handleCreateUser}>
          <label htmlFor="new-username">Username</label>
          <input
            autoComplete="off"
            id="new-username"
            maxLength={USERNAME_MAX_LENGTH}
            minLength={USERNAME_MIN_LENGTH}
            name="username"
            required
          />
          <label htmlFor="new-password">Password</label>
          <input
            autoComplete="new-password"
            id="new-password"
            maxLength={PASSWORD_MAX_LENGTH}
            minLength={PASSWORD_MIN_LENGTH}
            name="password"
            required
            type="password"
          />
          <label className="user-create-admin-option" htmlFor="new-is-admin">
            <input id="new-is-admin" name="is_admin" type="checkbox" />
            <span>Administrator</span>
          </label>
          <button disabled={isCreating} type="submit">
            {isCreating ? 'Creating...' : 'Add user'}
          </button>
        </form>
        {actionError && <p className="user-management-error" role="alert">{actionError}</p>}
      </section>
    </section>
  )
}

export default UserManagementPage
