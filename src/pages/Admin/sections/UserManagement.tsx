import { useMemo, useState } from 'react'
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

import type {
  AdminUser,
  AccountRole,
  AccountStatus,
} from '../types/admin.types'
import './UserManagement.css'

const initialUsers: AdminUser[] = [
  {
    id: 'USR-001',
    name: 'Abebe Kebede',
    email: 'abebe@example.com',
    phone: '+251911000001',
    role: 'Seller',
    status: 'Active',
    joinedAt: 'Nov 10, 2026',
  },
  {
    id: 'USR-002',
    name: 'Sara Ahmed',
    email: 'sara@example.com',
    phone: '+251911000002',
    role: 'Employee',
    status: 'Active',
    joinedAt: 'Nov 12, 2026',
  },
  {
    id: 'USR-003',
    name: 'Daniel Bekele',
    email: 'daniel@example.com',
    phone: '+251911000003',
    role: 'Delivery',
    status: 'Pending',
    joinedAt: 'Nov 15, 2026',
  },
  {
    id: 'USR-004',
    name: 'Hana Girma',
    email: 'hana@example.com',
    phone: '+251911000004',
    role: 'Seller',
    status: 'Suspended',
    joinedAt: 'Nov 16, 2026',
  },
  {
    id: 'USR-005',
    name: 'Mekdes Tadesse',
    email: 'mekdes@example.com',
    phone: '+251911000005',
    role: 'Employee',
    status: 'Active',
    joinedAt: 'Nov 18, 2026',
  },
]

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

export default function UserManagement() {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)

  const [form, setForm] = useState<UserForm>(emptyForm)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')

  // Search and filter users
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

  // Dashboard statistics
  const counts = useMemo(() => ({
    total: users.length,
    sellers: users.filter((user) => user.role === 'Seller').length,
    employees: users.filter((user) => user.role === 'Employee').length,
    delivery: users.filter((user) => user.role === 'Delivery').length,
    pending: users.filter((user) => user.status === 'Pending').length,
  }), [users])

  // Open create modal
  const openCreateModal = () => {
    setEditingUser(null)
    setForm(emptyForm)
    setFormError('')
    setShowModal(true)
  }

  // Open edit modal
  const openEditModal = (user: AdminUser) => {
    setEditingUser(user)

    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role as AccountRole,
    })

    setFormError('')
    setShowModal(true)
  }

  // Create or update a user
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()

    if (!name || !email) {
      setFormError('Please complete all required fields.')
      return
    }

    // Prevent duplicate email addresses
    const duplicateEmail = users.some(
      (user) =>
        user.email.toLowerCase() === email &&
        user.id !== editingUser?.id
    )

    if (duplicateEmail) {
      setFormError('An account with this email address already exists.')
      return
    }

    if (editingUser) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingUser.id
            ? { ...user, name, email, phone, role: form.role }
            : user
        )
      )

      setMessage(`${name}'s account was updated successfully.`)
    } else {
      const newUser: AdminUser = {
        id: `USR-${Date.now()}`,
        name,
        email,
        phone,
        role: form.role,
        status: 'Pending',
        joinedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      }

      setUsers((previous) => [newUser, ...previous])
      setMessage('New account created successfully. It is awaiting approval.')
    }

    setForm(emptyForm)
    setEditingUser(null)
    setFormError('')
    setShowModal(false)
  }

  // Update account status with separate Pending/Active/Suspended actions
  const handleStatusChange = (user: AdminUser) => {
    let nextStatus: AccountStatus

    if (user.status === 'Pending') {
      nextStatus = 'Active'
    } else if (user.status === 'Active') {
      nextStatus = 'Suspended'
    } else {
      nextStatus = 'Active'
    }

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

    setUsers((previous) =>
      previous.map((item) =>
        item.id === user.id
          ? { ...item, status: nextStatus }
          : item
      )
    )

    if (selectedUser?.id === user.id) {
      setSelectedUser({ ...user, status: nextStatus })
    }

    setMessage(
      `${user.name}'s account is now ${nextStatus.toLowerCase()}.`
    )
  }

  // Delete account
  const handleDelete = (user: AdminUser) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently remove ${user.name} from this demonstration list?`
    )

    if (!confirmed) return

    setUsers((previous) =>
      previous.filter((item) => item.id !== user.id)
    )

    if (selectedUser?.id === user.id) {
      setSelectedUser(null)
    }

    setMessage(`${user.name}'s account was removed from the list.`)
  }

  // Export currently filtered users to CSV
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

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'furniture-studio-users.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    setMessage(`${filteredUsers.length} user records exported successfully.`)
  }

  const getStatusActionLabel = (status: AccountStatus) => {
    if (status === 'Pending') return 'Approve'
    if (status === 'Active') return 'Suspend'
    return 'Reactivate'
  }

  return (
    <div className="admin-section-page">

      {/* PAGE INTRO */}
      <div className="admin-page-intro">
        <div>
          <h2>User Management</h2>
          <p>
            Create and manage Seller, Employee, and Delivery accounts.
          </p>
        </div>

        <button
          className="admin-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Add New User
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
            <option value="Seller">Seller</option>
            <option value="Employee">Employee</option>
            <option value="Delivery">Delivery</option>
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
                        title="Delete account"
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
            {counts.pending > 0 && ` • ${counts.pending} pending approval`}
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
                  {editingUser ? 'Edit User Account' : 'Create User Account'}
                </h3>

                <p>
                  {editingUser
                    ? 'Update the account information and assigned role.'
                    : 'Add a Seller, Employee, or Delivery account.'}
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
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Enter full name"
              />

              <label>Email Address</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="Enter email address"
              />

              <label>Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
                placeholder="+251..."
              />

              <label>Account Role</label>

            <select
         value={form.role}
             disabled={
              editingUser?.role === 'Admin' ||
           editingUser?.role === 'Super Admin'
              }
              onChange={(event) =>
          setForm({
            ...form,
                role: event.target.value as AccountRole,
                })
               }
               >
           <option value="Seller">Seller</option>
           <option value="Employee">Employee</option>
           <option value="Delivery">Delivery</option>
             
              </select>

              <div className="admin-form-note">
                <ShieldCheck size={17} />

                Admin and Super Admin accounts cannot be created here.
              </div>

              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-dialog-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                >
                  {editingUser ? 'Save Changes' : 'Create Account'}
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