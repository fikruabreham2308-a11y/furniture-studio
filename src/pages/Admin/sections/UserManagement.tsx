
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import {
  Search,
  Plus,
  Users,
  Store,
  Truck,
  UserCog,
  MoreVertical,
  ShieldCheck,
  Ban,
  Trash2,
  X,
  Mail,
  Phone,
  CalendarDays,
  Pencil,
  Download,
} from 'lucide-react'

import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import type {
  AdminUser,
  AccountRole,
  AccountStatus,
  AdminUserRole,
} from '../types/admin.types'

import './UserManagement.css'

// =====================================
// FORM TYPE
// =====================================

interface UserForm {
  name: string
  email: string
  phone: string
  role: AccountRole
}

const emptyForm: UserForm = {
  name: '',
  email: '',
  phone: '',
  role: 'Seller',
}

// =====================================
// FIRESTORE DATA HELPERS
// =====================================

const roleMap: Record<string, AdminUserRole | null> = {
  admin: 'Admin',
  superAdmin: 'Super Admin',
  customer: 'Customer',
  seller: 'Seller',
  employee: 'Employee',
  delivery: 'Delivery',
}

const statusMap: Record<string, AccountStatus> = {
  active: 'Active',
  pending: 'Pending',
  suspended: 'Suspended',
  rejected: 'Inactive',
  inactive: 'Inactive',
}

const formatJoinedAt = (value: unknown): string => {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    const date = (value as { toDate: () => Date }).toDate()

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return 'Not available'
}

const mapFirestoreUser = (
  id: string,
  data: Record<string, unknown>
): AdminUser | null => {
  const role = roleMap[String(data.role || '')]

  if (!role) return null

  const status = statusMap[String(data.status || '')] || 'Inactive'

  return {
    id,
    name: String(data.fullName || 'Unnamed User'),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    role,
    status,
    joinedAt: formatJoinedAt(data.createdAt),
  }
}

// =====================================
// USER MANAGEMENT COMPONENT
// =====================================

export default function UserManagement() {
  const { profile, loading: authLoading } = useAuth()

  const [users, setUsers] = useState<AdminUser[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)

  const [form, setForm] = useState<UserForm>(emptyForm)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSuperAdmin =
    profile?.role === 'superAdmin' &&
    profile?.status === 'active'

  // =====================================
  // REAL-TIME FIRESTORE USER LISTENER
  // =====================================

  useEffect(() => {
    if (authLoading) return

    if (!isSuperAdmin) {
      setUsers([])
      setLoadingUsers(false)
      return
    }

    setLoadingUsers(true)

    const usersRef = collection(db, 'users')

    const unsubscribe = onSnapshot(
      usersRef,
      (snapshot) => {
        const firestoreUsers = snapshot.docs
          .map((userDocument) =>
            mapFirestoreUser(
              userDocument.id,
              userDocument.data()
            )
          )
          .filter(
            (user): user is AdminUser => user !== null
          )
          .sort((a, b) =>
            a.name.localeCompare(b.name)
          )

        setUsers(firestoreUsers)
        setLoadingUsers(false)
      },
      (error) => {
        console.error('Firestore user loading error:', error)

        setMessage(
          'Unable to load users. Check your Firestore permissions.'
        )

        setLoadingUsers(false)
      }
    )

    return () => unsubscribe()
  }, [authLoading, isSuperAdmin])

  // =====================================
  // SEARCH AND FILTER USERS
  // =====================================

  const filteredUsers = useMemo(() => {
    const searchTerm = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        (user.phone || '').toLowerCase().includes(searchTerm)

      const matchesRole =
        roleFilter === 'All' || user.role === roleFilter

      const matchesStatus =
        statusFilter === 'All' || user.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  const counts = useMemo(() => ({
    total: users.length,
    sellers: users.filter(
      (user) => user.role === 'Seller'
    ).length,
    employees: users.filter(
      (user) => user.role === 'Employee'
    ).length,
    delivery: users.filter(
      (user) => user.role === 'Delivery'
    ).length,
    pending: users.filter(
      (user) => user.status === 'Pending'
    ).length,
  }), [users])

  // =====================================
  // OPEN ASSIGN ROLE MODAL
  // =====================================

  const openCreateModal = () => {
    setEditingUser(null)
    setForm(emptyForm)
    setFormError('')
    setShowModal(true)
  }

  // =====================================
  // OPEN EDIT MODAL
  // =====================================

  const openEditModal = (user: AdminUser) => {
    if (
      user.role === 'Super Admin' ||
      user.role === 'Admin'
    ) {
      setMessage(
        'Administrator accounts cannot be edited from this section.'
      )
      return
    }

    setEditingUser(user)

    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
    })

    setFormError('')
    setShowModal(true)
  }

  // =====================================
  // ASSIGN ROLE OR UPDATE ACCOUNT
  // =====================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!isSuperAdmin) {
      setFormError(
        'Only an active Super Admin can manage accounts.'
      )
      return
    }

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()

    if (!name || !email) {
      setFormError('Please complete all required fields.')
      return
    }

    setSubmitting(true)
    setFormError('')

    try {
      if (editingUser) {
        if (email !== editingUser.email.toLowerCase()) {
          setFormError(
            'Email changes are not supported here. The Firebase Authentication email must also be updated.'
          )
          return
        }

        await updateDoc(
          doc(db, 'users', editingUser.id),
          {
            fullName: name,
            phone,
            role: form.role.toLowerCase(),
            updatedAt: serverTimestamp(),
          }
        )

        setMessage(
          `${name}'s account was updated successfully.`
        )
      } else {
        // Find an account that has already registered.
        const existingUser = users.find(
          (user) => user.email.toLowerCase() === email
        )

        if (!existingUser) {
          setFormError(
            'No registered account was found with this email. Ask the user to register through the website first.'
          )
          return
        }

        // Only customer accounts can be assigned a staff role here.
        if (existingUser.role !== 'Customer') {
          setFormError(
            `This email already belongs to a ${existingUser.role} account.`
          )
          return
        }

        // Assign a role to the existing Firebase user.
        // The existing account status is intentionally preserved.
        await updateDoc(
          doc(db, 'users', existingUser.id),
          {
            fullName: name,
            phone,
            role: form.role.toLowerCase(),
            updatedAt: serverTimestamp(),
          }
        )

        setMessage(
          `${name}'s existing account was successfully assigned the ${form.role} role.`
        )
      }

      setForm(emptyForm)
      setEditingUser(null)
      setShowModal(false)
    } catch (error) {
      console.error('User management error:', error)

      const firebaseError = error as {
        code?: string
        message?: string
      }

      if (firebaseError.code === 'permission-denied') {
        setFormError(
          'Permission denied. Check your Super Admin access and Firestore security rules.'
        )
      } else {
        setFormError(
          firebaseError.message ||
          'Something went wrong. Please try again.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  // =====================================
  // UPDATE ACCOUNT STATUS
  // =====================================

  const handleStatusChange = async (user: AdminUser) => {
    if (!isSuperAdmin) {
      setMessage(
        'Only an active Super Admin can change account status.'
      )
      return
    }

    const nextStatus: AccountStatus =
      user.status === 'Pending'
        ? 'Active'
        : user.status === 'Active'
          ? 'Suspended'
          : 'Active'

    const actionMessage =
      user.status === 'Pending'
        ? 'approve'
        : user.status === 'Active'
          ? 'suspend'
          : 'reactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${actionMessage} ${user.name}'s account?`
    )

    if (!confirmed) return

    try {
      await updateDoc(
        doc(db, 'users', user.id),
        {
          status: nextStatus.toLowerCase(),
          updatedAt: serverTimestamp(),
        }
      )

      if (selectedUser?.id === user.id) {
        setSelectedUser({
          ...user,
          status: nextStatus,
        })
      }

      setMessage(
        `${user.name}'s account is now ${nextStatus.toLowerCase()}.`
      )
    } catch (error) {
      console.error('Status update error:', error)

      setMessage(
        'Unable to update account status. Check your Firestore permissions.'
      )
    }
  }

  // =====================================
  // ACCOUNT DELETION
  // =====================================

  const handleDelete = (user: AdminUser) => {
    setMessage(
      `Secure deletion for ${user.name} is not enabled yet. We must implement the server-side deletion function before removing this account.`
    )
  }

  // =====================================
  // EXPORT USERS TO CSV
  // =====================================

  const handleExport = () => {
    if (filteredUsers.length === 0) {
      setMessage('There are no users to export.')
      return
    }

    const headers = [
      'User ID',
      'Full Name',
      'Email',
      'Phone',
      'Role',
      'Status',
      'Joined Date',
    ]

    const escapeCSV = (value: string) =>
      `"${value.replace(/"/g, '""')}"`

    const rows = filteredUsers.map((user) => [
      user.id,
      user.name,
      user.email,
      user.phone || '',
      user.role,
      user.status,
      user.joinedAt,
    ])

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) =>
        row.map((value) => escapeCSV(String(value))).join(',')
      ),
    ].join('\n')

    const blob = new Blob(
      [`\uFEFF${csvContent}`],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'furniture-studio-users.csv'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    setMessage(
      `${filteredUsers.length} user records exported successfully.`
    )
  }

  // =====================================
  // STATUS ACTION LABEL
  // =====================================

  const getStatusActionLabel = (status: AccountStatus) => {
    if (status === 'Pending') return 'Approve'
    if (status === 'Active') return 'Suspend'
    return 'Reactivate'
  }

  // =====================================
  // AUTHORIZATION CHECK
  // =====================================

  if (authLoading || loadingUsers) {
    return (
      <div className="admin-section-page">
        <div className="admin-panel">
          <p>Loading marketplace users...</p>
        </div>
      </div>
    )
  }

  if (!isSuperAdmin) {
    return (
      <div className="admin-section-page">
        <div className="admin-panel">
          <h3>Access Restricted</h3>
          <p>
            Only an active Super Admin can access this user management section.
          </p>
        </div>
      </div>
    )
  }

  // =====================================
  // PAGE UI
  // =====================================

  return (
    <div className="admin-section-page">

      {/* PAGE INTRO */}
      <div className="admin-page-intro">
        <div>
          <h2>User Management</h2>
          <p>
            Manage registered users and assign Seller, Employee, and Delivery roles.
          </p>
        </div>

        <button
          className="admin-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Assign Staff Role
        </button>
      </div>

      {/* SUCCESS / FEEDBACK MESSAGE */}
      {message && (
        <div className="admin-success-message">
          {message}

          <button
            onClick={() => setMessage('')}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="admin-stats-grid admin-user-stats">

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Users />
          </div>
          <div className="admin-stat-information">
            <p>Total Users</p>
            <h2>{counts.total}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Store />
          </div>
          <div className="admin-stat-information">
            <p>Sellers</p>
            <h2>{counts.sellers}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <UserCog />
          </div>
          <div className="admin-stat-information">
            <p>Employees</p>
            <h2>{counts.employees}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Truck />
          </div>
          <div className="admin-stat-information">
            <p>Delivery Staff</p>
            <h2>{counts.delivery}</h2>
          </div>
        </div>

      </div>

      {/* USER MANAGEMENT PANEL */}
      <div className="admin-panel">

        <div className="admin-panel-heading">
          <div>
            <h3>Marketplace Users</h3>
            <p>
              Manage accounts, permissions, and assigned platform roles.
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-toolbar">

          <div className="admin-search-input">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search name, email, or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filter by role"
          >
            <option value="All">All Roles</option>
            <option value="Customer">Customer</option>
            <option value="Seller">Seller</option>
            <option value="Employee">Employee</option>
            <option value="Delivery">Delivery</option>
            <option value="Admin">Admin</option>
            <option value="Super Admin">Super Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
          </select>

          <button
            type="button"
            className="admin-primary-button"
            onClick={handleExport}
          >
            <Download size={17} />
            Export CSV
          </button>

        </div>

        {/* USERS TABLE */}
        <div className="admin-table-wrapper">
          <table className="admin-table">

            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>

                  <td>
                    <div className="admin-user-cell">
                      <div className="admin-user-avatar">
                        {user.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`admin-role-badge ${user.role.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td>{user.phone || 'Not provided'}</td>

                  <td>{user.joinedAt}</td>

                  <td>
                    <span
                      className={`admin-status-badge ${user.status.toLowerCase()}`}
                    >
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className="admin-action-buttons">

                      <button
                        type="button"
                        title="View details"
                        aria-label={`View ${user.name}`}
                        onClick={() => setSelectedUser(user)}
                      >
                        <MoreVertical size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit user"
                        aria-label={`Edit ${user.name}`}
                        onClick={() => openEditModal(user)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        title={getStatusActionLabel(user.status)}
                        aria-label={`${getStatusActionLabel(user.status)} ${user.name}`}
                        onClick={() => handleStatusChange(user)}
                      >
                        {user.status === 'Active'
                          ? <Ban size={17} />
                          : <ShieldCheck size={17} />}
                      </button>

                      <button
                        type="button"
                        title="Secure deletion not yet enabled"
                        aria-label={`Delete ${user.name}`}
                        onClick={() => handleDelete(user)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-table-empty">
                    No users match your search or selected filters.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="admin-panel-heading">
          <p>
            Showing {filteredUsers.length} of {users.length} users
            {counts.pending > 0 &&
              ` • ${counts.pending} pending approval`}
          </p>
        </div>

      </div>

      {/* CREATE / EDIT USER MODAL */}
      {showModal && (
        <div className="admin-dialog-overlay">

          <div className="admin-form-modal">

            <div className="admin-modal-heading">
              <div>
                <h3>
                  {editingUser
                    ? 'Edit User Account'
                    : 'Assign Staff Role'}
                </h3>

                <p>
                  {editingUser
                    ? 'Update the account information and assigned role.'
                    : 'Enter the email address of an already registered customer.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              {formError && (
                <div className="admin-success-message">
                  {formError}
                </div>
              )}

              <label>Full Name</label>
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
                placeholder="Enter full name"
              />

              <label>Email Address</label>
              <input
                required
                type="email"
                readOnly={!!editingUser}
                value={form.email}
                onChange={(event) =>
                  setForm({
                    ...form,
                    email: event.target.value,
                  })
                }
                placeholder="Enter registered email address"
              />

              <label>Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm({
                    ...form,
                    phone: event.target.value,
                  })
                }
                placeholder="+251..."
              />

              <label>Account Role</label>

              <select
                value={form.role}
                onChange={(event) =>
                  setForm({
                    ...form,
                    role: event.target.value as AccountRole,
                  })
                }
              >
                <option value="Customer">Customer</option>
                <option value="Seller">Seller</option>
                <option value="Employee">Employee</option>
                <option value="Delivery">Delivery</option>
              </select>

              <div className="admin-form-note">
                <ShieldCheck size={17} />
                Admin and Super Admin roles cannot be assigned here.
              </div>

              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-dialog-cancel"
                  disabled={submitting}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Please wait...'
                    : editingUser
                      ? 'Save Changes'
                      : 'Assign Role'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div className="admin-dialog-overlay">

          <div className="admin-form-modal">

            <div className="admin-modal-heading">
              <div>
                <h3>User Details</h3>
                <p>Account information and role details.</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            <div className="admin-user-details">

              <div className="admin-user-avatar large">
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>

              <h3>{selectedUser.name}</h3>

              <span
                className={`admin-role-badge ${selectedUser.role.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {selectedUser.role}
              </span>

              <p>
                <Mail size={16} />
                {selectedUser.email}
              </p>

              <p>
                <Phone size={16} />
                {selectedUser.phone || 'Not provided'}
              </p>

              <p>
                <CalendarDays size={16} />
                Joined {selectedUser.joinedAt}
              </p>

              <span
                className={`admin-status-badge ${selectedUser.status.toLowerCase()}`}
              >
                {selectedUser.status}
              </span>

              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-dialog-cancel"
                  onClick={() => {
                    openEditModal(selectedUser)
                    setSelectedUser(null)
                  }}
                >
                  <Pencil size={16} />
                  Edit User
                </button>

                <button
                  type="button"
                  className="admin-primary-button"
                  onClick={() => handleStatusChange(selectedUser)}
                >
                  {getStatusActionLabel(selectedUser.status)}
                </button>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}
