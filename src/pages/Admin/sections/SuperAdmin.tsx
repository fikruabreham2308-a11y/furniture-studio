
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { httpsCallable } from 'firebase/functions'

import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'

import { db, functions } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import {
  ShieldCheck,
  Users,
  UserPlus,
  Search,
  Activity,
  Lock,
  Settings,
  ClipboardList,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Plus,
  X,
  Save,
  Eye,
} from 'lucide-react'

import './SuperAdmin.css'

type SuperAdminTab =
  | 'Overview'
  | 'Admin Accounts'
  | 'Roles & Permissions'
  | 'Audit Logs'
  | 'Security'
  | 'Platform Settings'

type AdminStatus = 'Active' | 'Inactive' | 'Suspended'

type AdminRole =
  | 'Super Admin'
  | 'Admin'
  | 'Finance Admin'
  | 'Support Admin'
  | 'Content Admin'

interface AdminAccount {
  id: string
  name: string
  email: string
  role: AdminRole
  status: AdminStatus
  lastLogin: string
  joinedAt: string
}

interface AuditLog {
  id: string
  actor: string
  action: string
  target: string
  date: string
  status: 'Success' | 'Warning' | 'Failed'
}

interface CreateAdminRequest {
  name: string
  email: string
  password: string
  role: string
}

interface CreateAdminResponse {
  success: boolean
  uid: string
  email: string
  message: string
}

const permissionGroups = [
  {
    title: 'Dashboard & Analytics',
    permissions: [
      'View dashboard',
      'View analytics',
      'Export reports',
    ],
  },
  {
    title: 'Marketplace Management',
    permissions: [
      'Manage products',
      'Manage sellers',
      'Manage customers',
      'Manage orders',
    ],
  },
  {
    title: 'Financial Management',
    permissions: [
      'View payments',
      'Manage commissions',
      'Approve payouts',
      'Process refunds',
    ],
  },
  {
    title: 'Administration',
    permissions: [
      'Manage employees',
      'Manage admin accounts',
      'Manage roles and permissions',
      'View audit logs',
    ],
  },
]

const permissionRoles: AdminRole[] = [
  'Admin',
  'Finance Admin',
  'Support Admin',
  'Content Admin',
]

const initialPermissions: Record<string, string[]> = {
  Admin: [
    'View dashboard',
    'View analytics',
    'Manage products',
    'Manage sellers',
    'Manage customers',
    'Manage orders',
    'View payments',
    'View audit logs',
  ],
  'Finance Admin': [
    'View dashboard',
    'View payments',
    'Manage commissions',
    'Approve payouts',
    'Process refunds',
    'Export reports',
  ],
  'Support Admin': [
    'View dashboard',
    'Manage customers',
    'Manage orders',
  ],
  'Content Admin': [
    'View dashboard',
    'Manage products',
  ],
}

const initialSettings = {
  maintenanceMode: false,
  newSellerRegistration: true,
  newCustomerRegistration: true,
  emailNotifications: true,
  twoFactorRequired: true,
}

const formatDate = (value: unknown): string => {
  if (!value) return 'Not available'

  let date: Date

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    date = value.toDate()
  } else {
    date = new Date(value as string | number)
  }

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleDateString()
}

const getAdminStatus = (status: string): AdminStatus => {
  const normalized = status.toLowerCase()

  if (normalized === 'suspended') return 'Suspended'

  if (
    normalized === 'pending' ||
    normalized === 'rejected' ||
    normalized === 'inactive'
  ) {
    return 'Inactive'
  }

  return 'Active'
}

const getAdminRole = (
  data: Record<string, unknown>
): AdminRole => {
  if (data.role === 'superAdmin') return 'Super Admin'

  const adminRole = data.adminRole

  if (
    adminRole === 'Finance Admin' ||
    adminRole === 'Support Admin' ||
    adminRole === 'Content Admin'
  ) {
    return adminRole
  }

  return 'Admin'
}

function SuperAdmin() {
  const {
    firebaseUser,
    profile,
    loading: authLoading,
  } = useAuth()

  const [activeTab, setActiveTab] =
    useState<SuperAdminTab>('Overview')

  const [admins, setAdmins] = useState<AdminAccount[]>([])
  const [logs, setLogs] = useState<AuditLog[]>([])

  const [dataLoading, setDataLoading] = useState(true)
  const [firebaseError, setFirebaseError] = useState('')

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showModal, setShowModal] = useState(false)

  const [selectedAdmin, setSelectedAdmin] =
    useState<AdminAccount | null>(null)

  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Admin' as AdminRole,
  })

  const [adminPassword, setAdminPassword] = useState('')
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false)

  const [permissions, setPermissions] =
    useState<Record<string, string[]>>(initialPermissions)

  const [settings, setSettings] = useState(initialSettings)

  const isSuperAdmin =
    !authLoading &&
    !!firebaseUser &&
    profile?.role === 'superAdmin' &&
    profile?.status?.toLowerCase() === 'active'

  // =====================================
  // LOAD ADMINISTRATOR ACCOUNTS
  // =====================================

  useEffect(() => {
    if (authLoading) return

    if (!isSuperAdmin) {
      setDataLoading(false)
      setAdmins([])
      return
    }

    setDataLoading(true)

    const unsubscribe = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const administratorAccounts: AdminAccount[] =
          snapshot.docs
            .filter((userDoc) => {
              const role = userDoc.data().role

              return role === 'admin' || role === 'superAdmin'
            })
            .map((userDoc) => {
              const data = userDoc.data()

              return {
                id: userDoc.id,
                name: data.fullName || 'Unnamed Administrator',
                email: data.email || '',
                role: getAdminRole(data),
                status: getAdminStatus(data.status || 'active'),
                lastLogin: 'Not available',
                joinedAt: formatDate(data.createdAt),
              }
            })

        setAdmins(administratorAccounts)
        setDataLoading(false)
        setFirebaseError('')
      },
      (error) => {
        console.error(
          'Failed to load administrator accounts:',
          error
        )

        setFirebaseError(
          'Unable to load administrator accounts. Check Firestore permissions.'
        )

        setDataLoading(false)
      }
    )

    return () => unsubscribe()
  }, [authLoading, isSuperAdmin])

  // =====================================
  // LOAD AUDIT LOGS
  // =====================================

  useEffect(() => {
    if (!isSuperAdmin) {
      setLogs([])
      return
    }

    const logsQuery = query(
      collection(db, 'auditLogs'),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      logsQuery,
      (snapshot) => {
        const firestoreLogs: AuditLog[] =
          snapshot.docs.map((logDoc) => {
            const data = logDoc.data()

            const status: AuditLog['status'] =
              data.status === 'Warning' ||
              data.status === 'Failed'
                ? data.status
                : 'Success'

            return {
              id: logDoc.id,
              actor: data.actor || 'Unknown',
              action: data.action || 'Unknown action',
              target: data.target || 'Not specified',
              date: formatDate(data.createdAt),
              status,
            }
          })

        setLogs(firestoreLogs)
      },
      (error) => {
        console.error('Failed to load audit logs:', error)

        setFirebaseError(
          'Unable to load audit logs. Check Firestore rules.'
        )
      }
    )

    return () => unsubscribe()
  }, [isSuperAdmin])

  // =====================================
  // LOAD ROLE PERMISSIONS
  // =====================================

  useEffect(() => {
    if (!isSuperAdmin) return

    const unsubscribe = onSnapshot(
      collection(db, 'rolePermissions'),
      (snapshot) => {
        setPermissions((previous) => {
          const updated = { ...previous }

          snapshot.docs.forEach((permissionDoc) => {
            const data = permissionDoc.data()

            if (Array.isArray(data.permissions)) {
              updated[permissionDoc.id] = data.permissions
            }
          })

          return updated
        })
      },
      (error) => {
        console.error(
          'Failed to load role permissions:',
          error
        )

        setFirebaseError(
          'Unable to load role permissions. Check Firestore rules.'
        )
      }
    )

    return () => unsubscribe()
  }, [isSuperAdmin])

  // =====================================
  // LOAD PLATFORM SETTINGS
  // =====================================

  useEffect(() => {
    if (!isSuperAdmin) return

    const unsubscribe = onSnapshot(
      doc(db, 'platformSettings', 'general'),
      (snapshot) => {
        if (!snapshot.exists()) return

        const data = snapshot.data()

        setSettings((previous) => ({
          ...previous,
          maintenanceMode:
            data.maintenanceMode ?? previous.maintenanceMode,
          newSellerRegistration:
            data.newSellerRegistration ??
            previous.newSellerRegistration,
          newCustomerRegistration:
            data.newCustomerRegistration ??
            previous.newCustomerRegistration,
          emailNotifications:
            data.emailNotifications ??
            previous.emailNotifications,
          twoFactorRequired:
            data.twoFactorRequired ??
            previous.twoFactorRequired,
        }))
      },
      (error) => {
        console.error(
          'Failed to load platform settings:',
          error
        )

        setFirebaseError(
          'Unable to load platform settings. Check Firestore rules.'
        )
      }
    )

    return () => unsubscribe()
  }, [isSuperAdmin])

  // =====================================
  // FILTER ADMINISTRATORS
  // =====================================

  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const matchesSearch =
        admin.name.toLowerCase().includes(search.toLowerCase()) ||
        admin.email.toLowerCase().includes(search.toLowerCase()) ||
        admin.id.toLowerCase().includes(search.toLowerCase())

      const matchesRole =
        roleFilter === 'All' || admin.role === roleFilter

      const matchesStatus =
        statusFilter === 'All' ||
        admin.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [admins, search, roleFilter, statusFilter])

  const activeCount = admins.filter(
    (admin) => admin.status === 'Active'
  ).length

  const inactiveCount = admins.filter(
    (admin) => admin.status === 'Inactive'
  ).length

  const suspendedCount = admins.filter(
    (admin) => admin.status === 'Suspended'
  ).length

  // =====================================
  // SAVE AUDIT LOG
  // =====================================

  const addLog = async (
    action: string,
    target: string,
    status: AuditLog['status'] = 'Success'
  ) => {
    if (!firebaseUser || !profile) return

    try {
      await addDoc(collection(db, 'auditLogs'), {
        actorId: firebaseUser.uid,
        actor: profile.fullName || profile.email,
        action,
        target,
        status,
        createdAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Failed to save audit log:', error)

      setFirebaseError(
        'The action was performed, but its audit log could not be saved.'
      )
    }
  }

  // =====================================
  // CREATE ADMINISTRATOR
  // =====================================

  const handleCreateAdmin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (isCreatingAdmin) return

    if (!isSuperAdmin) {
      setMessage(
        'Only an active Super Admin can create administrators.'
      )
      return
    }

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()

    if (!name || !email || !adminPassword) {
      setMessage('Please complete all required fields.')
      return
    }

    if (adminPassword.length < 8) {
      setMessage(
        'Password must contain at least 8 characters.'
      )
      return
    }

    const emailExists = admins.some(
      (admin) => admin.email.toLowerCase() === email
    )

    if (emailExists) {
      setMessage(
        'An administrator with this email already exists.'
      )
      return
    }

    setIsCreatingAdmin(true)
    setMessage('')
    setFirebaseError('')

    try {
      const createAdmin = httpsCallable<
        CreateAdminRequest,
        CreateAdminResponse
      >(functions, 'createAdminAccount')

      const result = await createAdmin({
        name,
        email,
        password: adminPassword,
        role: form.role,
      })

      if (!result.data.success) {
        throw new Error(
          'Administrator account creation failed.'
        )
      }

      setForm({
        name: '',
        email: '',
        role: 'Admin',
      })

      setAdminPassword('')
      setShowModal(false)

      setMessage(
        result.data.message ||
        'Administrator account created successfully.'
      )

    } catch (error) {
      console.error(
        'Failed to create administrator:',
        error
      )

      const errorCode =
        typeof error === 'object' &&
        error !== null &&
        'code' in error
          ? String(error.code)
          : ''

      let errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to create administrator. Please try again.'

      if (errorCode === 'functions/unauthenticated') {
        errorMessage =
          'Your session is not authenticated. Please sign in again.'
      } else if (errorCode === 'functions/permission-denied') {
        errorMessage =
          'Only an active Super Admin can create administrators.'
      } else if (errorCode === 'functions/already-exists') {
        errorMessage =
          'An account with this email address already exists.'
      } else if (errorCode === 'functions/not-found') {
        errorMessage =
          'The Cloud Function was not found. Check whether it has been deployed.'
      } else if (
        errorCode === 'functions/unavailable' ||
        errorCode === 'functions/internal'
      ) {
        errorMessage =
          'The server could not create the administrator. Check Cloud Function logs and try again.'
      }

      setMessage(errorMessage)

    } finally {
      setIsCreatingAdmin(false)
    }
  }

  // =====================================
  // CHANGE ADMINISTRATOR STATUS
  // =====================================

  const handleStatusChange = async (
    admin: AdminAccount
  ) => {
    if (admin.role === 'Super Admin') {
      setMessage(
        'The primary Super Admin account is protected.'
      )
      return
    }

    if (!isSuperAdmin) {
      setMessage(
        'Only an active Super Admin can change administrator status.'
      )
      return
    }

    const nextStatus: AdminStatus =
      admin.status === 'Active' ? 'Suspended' : 'Active'

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus === 'Suspended' ? 'suspend' : 'activate'
      } ${admin.name}?`
    )

    if (!confirmed) return

    try {
      await updateDoc(doc(db, 'users', admin.id), {
        status: nextStatus.toLowerCase(),
        updatedAt: serverTimestamp(),
      })

      await addLog(
        `${
          nextStatus === 'Suspended'
            ? 'Suspended'
            : 'Activated'
        } administrator`,
        admin.email
      )

      setMessage(
        `${admin.name}'s account is now ${nextStatus}.`
      )
    } catch (error) {
      console.error(
        'Failed to update administrator status:',
        error
      )

      setMessage(
        'Unable to update administrator status. Check Firestore permissions.'
      )
    }
  }

  // =====================================
  // TOGGLE ROLE PERMISSION
  // =====================================

  const togglePermission = (
    role: string,
    permission: string
  ) => {
    if (role === 'Super Admin') return

    setPermissions((previous) => {
      const current = previous[role] || []

      const updated = current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission]

      return {
        ...previous,
        [role]: updated,
      }
    })
  }

  // =====================================
  // SAVE ROLE PERMISSIONS
  // =====================================

  const handleSavePermissions = async () => {
    if (!isSuperAdmin) {
      setMessage(
        'Only an active Super Admin can save permissions.'
      )
      return
    }

    try {
      await Promise.all(
        permissionRoles.map((role) =>
          setDoc(
            doc(db, 'rolePermissions', role),
            {
              role,
              permissions: permissions[role] || [],
              updatedBy: firebaseUser?.uid,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          )
        )
      )

      await addLog(
        'Updated role permissions',
        'Role configuration'
      )

      setMessage('Role permissions saved successfully.')
    } catch (error) {
      console.error(
        'Failed to save role permissions:',
        error
      )

      setMessage(
        'Unable to save role permissions. Check Firestore permissions.'
      )
    }
  }

  // =====================================
  // UPDATE PLATFORM SETTINGS
  // =====================================

  const updateSetting = async (
    key: keyof typeof settings
  ) => {
    if (!isSuperAdmin) {
      setMessage(
        'Only an active Super Admin can update platform settings.'
      )
      return
    }

    const nextValue = !settings[key]

    try {
      await setDoc(
        doc(db, 'platformSettings', 'general'),
        {
          [key]: nextValue,
          updatedBy: firebaseUser?.uid,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )

      await addLog('Updated platform setting', key)

      setMessage('Platform setting saved successfully.')
    } catch (error) {
      console.error(
        'Failed to update platform setting:',
        error
      )

      setMessage(
        'Unable to save platform setting. Check Firestore permissions.'
      )
    }
  }

  const tabs: SuperAdminTab[] = [
    'Overview',
    'Admin Accounts',
    'Roles & Permissions',
    'Audit Logs',
    'Security',
    'Platform Settings',
  ]

  // =====================================
  // AUTHENTICATION CHECK
  // =====================================

  if (authLoading) {
    return (
      <div className="admin-section-page super-admin-page">
        <div className="super-admin-message">
          Verifying Super Admin access...
        </div>
      </div>
    )
  }

  if (!isSuperAdmin) {
    return (
      <div className="admin-section-page super-admin-page">
        <div className="super-admin-message">
          <ShieldAlert size={17} />
          Access denied. This page requires an active Super Admin account.
        </div>
      </div>
    )
  }

  return (
    <div className="admin-section-page super-admin-page">
      <div className="admin-page-intro">
        <div>
          <span className="super-admin-eyebrow">
            <ShieldCheck size={15} /> PRIVILEGED ACCESS
          </span>
          <h2>Super Admin Control Center</h2>
          <p>
            Manage administrator access, platform security, permissions,
            and global marketplace configuration.
          </p>
        </div>

        <button
          className="super-admin-primary-button"
          onClick={() => {
            setMessage('')
            setShowModal(true)
          }}
        >
          <UserPlus size={17} />
          Add Administrator
        </button>
      </div>

      {message && (
        <div className="super-admin-message">
          <CheckCircle size={17} />
          {message}
          <button
            onClick={() => setMessage('')}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {firebaseError && (
        <div className="super-admin-message">
          <ShieldAlert size={17} />
          {firebaseError}
          <button
            onClick={() => setFirebaseError('')}
            aria-label="Close error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {dataLoading && (
        <div className="super-admin-message">
          Loading administrator accounts from Firebase...
        </div>
      )}

      <div className="super-admin-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'Overview' && <Activity size={16} />}
            {tab === 'Admin Accounts' && <Users size={16} />}
            {tab === 'Roles & Permissions' && <Lock size={16} />}
            {tab === 'Audit Logs' && <ClipboardList size={16} />}
            {tab === 'Security' && <ShieldAlert size={16} />}
            {tab === 'Platform Settings' && <Settings size={16} />}
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <div className="super-admin-content">
          <div className="super-admin-stats">
            <div className="super-admin-stat-card">
              <span className="super-admin-stat-icon purple">
                <Users size={21} />
              </span>
              <div>
                <p>Total Administrators</p>
                <h3>{admins.length}</h3>
                <small>Registered admin accounts</small>
              </div>
            </div>

            <div className="super-admin-stat-card">
              <span className="super-admin-stat-icon green">
                <CheckCircle size={21} />
              </span>
              <div>
                <p>Active Accounts</p>
                <h3>{activeCount}</h3>
                <small>Currently active</small>
              </div>
            </div>

            <div className="super-admin-stat-card">
              <span className="super-admin-stat-icon orange">
                <Clock size={21} />
              </span>
              <div>
                <p>Inactive Accounts</p>
                <h3>{inactiveCount}</h3>
                <small>Not currently active</small>
              </div>
            </div>

            <div className="super-admin-stat-card">
              <span className="super-admin-stat-icon red">
                <ShieldAlert size={21} />
              </span>
              <div>
                <p>Suspended Accounts</p>
                <h3>{suspendedCount}</h3>
                <small>Access restricted</small>
              </div>
            </div>
          </div>

          <div className="super-admin-overview-grid">
            <div className="super-admin-panel">
              <div className="super-admin-panel-heading">
                <div>
                  <h3>Administrator Accounts</h3>
                  <p>Recent administrator accounts</p>
                </div>
                <button
                  className="super-admin-text-button"
                  onClick={() => setActiveTab('Admin Accounts')}
                >
                  View all
                </button>
              </div>

              <div className="super-admin-admin-list">
                {admins.slice(0, 4).map((admin) => (
                  <div
                    className="super-admin-admin-item"
                    key={admin.id}
                  >
                    <div className="super-admin-avatar">
                      {admin.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="super-admin-admin-info">
                      <strong>{admin.name}</strong>
                      <span>{admin.role}</span>
                    </div>

                    <span
                      className={`super-admin-status ${admin.status.toLowerCase()}`}
                    >
                      {admin.status}
                    </span>
                  </div>
                ))}

                {admins.length === 0 && (
                  <p className="super-admin-empty">
                    No administrator accounts found.
                  </p>
                )}
              </div>
            </div>

            <div className="super-admin-panel">
              <div className="super-admin-panel-heading">
                <div>
                  <h3>Security Overview</h3>
                  <p>Current access protection settings</p>
                </div>
                <ShieldCheck size={21} />
              </div>

              <div className="super-admin-security-item">
                <span>Two-factor authentication</span>
                <strong
                  className={
                    settings.twoFactorRequired
                      ? 'enabled'
                      : 'disabled'
                  }
                >
                  {settings.twoFactorRequired ? 'Enabled' : 'Disabled'}
                </strong>
              </div>

              <div className="super-admin-security-item">
                <span>Maintenance mode</span>
                <strong
                  className={
                    settings.maintenanceMode
                      ? 'enabled'
                      : 'disabled'
                  }
                >
                  {settings.maintenanceMode ? 'Active' : 'Inactive'}
                </strong>
              </div>

              <div className="super-admin-security-item">
                <span>Suspended accounts</span>
                <strong>{suspendedCount}</strong>
              </div>

              <button
                className="super-admin-outline-button"
                onClick={() => setActiveTab('Security')}
              >
                Review Security
              </button>
            </div>
          </div>

          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Recent Administrative Activity</h3>
                <p>Latest recorded actions from Firestore</p>
              </div>
              <button
                className="super-admin-text-button"
                onClick={() => setActiveTab('Audit Logs')}
              >
                View audit logs
              </button>
            </div>

            <AuditTable logs={logs.slice(0, 5)} />
          </div>
        </div>
      )}

      {activeTab === 'Admin Accounts' && (
        <div className="super-admin-content">
          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Administrator Management</h3>
                <p>
                  Manage accounts with privileged platform access.
                </p>
              </div>

              <button
                className="super-admin-primary-button"
                onClick={() => {
                  setMessage('')
                  setShowModal(true)
                }}
              >
                <Plus size={17} /> Add Admin
              </button>
            </div>

            <div className="super-admin-toolbar">
              <div className="super-admin-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email or ID..."
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="Super Admin">Super Admin</option>
                <option value="Admin">Admin</option>
                <option value="Finance Admin">Finance Admin</option>
                <option value="Support Admin">Support Admin</option>
                <option value="Content Admin">Content Admin</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead>
                  <tr>
                    <th>Administrator</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAdmins.map((admin) => (
                    <tr key={admin.id}>
                      <td>
                        <div className="super-admin-table-user">
                          <div className="super-admin-avatar">
                            {admin.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{admin.name}</strong>
                            <span>{admin.email}</span>
                            <small>{admin.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>{admin.role}</td>

                      <td>
                        <span
                          className={`super-admin-status ${admin.status.toLowerCase()}`}
                        >
                          {admin.status}
                        </span>
                      </td>

                      <td>{admin.lastLogin}</td>
                      <td>{admin.joinedAt}</td>

                      <td>
                        <div className="super-admin-row-actions">
                          <button
                            title="View details"
                            onClick={() => setSelectedAdmin(admin)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            title={
                              admin.status === 'Active'
                                ? 'Suspend account'
                                : 'Activate account'
                            }
                            disabled={admin.role === 'Super Admin'}
                            onClick={() => handleStatusChange(admin)}
                          >
                            <MoreVertical size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredAdmins.length === 0 && (
                    <tr>
                      <td colSpan={6} className="super-admin-empty">
                        No administrator accounts found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Roles & Permissions' && (
        <div className="super-admin-content">
          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Role-Based Permissions</h3>
                <p>
                  Choose a role and control the permissions assigned to it.
                </p>
              </div>
            </div>

            <div className="super-admin-permission-note">
              <ShieldCheck size={19} />
              The Super Admin role has full platform permissions and cannot be
              modified from this screen.
            </div>

            <div className="super-admin-role-block">
              <h4>Super Admin</h4>
              <p>
                Full access to all platform modules and administrative controls.
              </p>
              <span className="super-admin-full-access">
                Full access
              </span>
            </div>

            {permissionRoles.map((role) => (
              <div className="super-admin-role-block" key={role}>
                <h4>{role}</h4>
                <p>Configure permissions available to this role.</p>

                {permissionGroups.map((group) => (
                  <div
                    className="super-admin-permission-group"
                    key={group.title}
                  >
                    <strong>{group.title}</strong>

                    <div className="super-admin-permission-list">
                      {group.permissions.map((permission) => (
                        <label key={permission}>
                          <input
                            type="checkbox"
                            checked={(permissions[role] || []).includes(
                              permission
                            )}
                            onChange={() =>
                              togglePermission(role, permission)
                            }
                          />
                          {permission}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            <button
              className="super-admin-primary-button"
              onClick={handleSavePermissions}
            >
              <Save size={17} /> Save Permissions
            </button>
          </div>
        </div>
      )}

      {activeTab === 'Audit Logs' && (
        <div className="super-admin-content">
          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Audit Logs</h3>
                <p>
                  Review administrative actions and security-related events.
                </p>
              </div>

              <span className="super-admin-log-count">
                {logs.length} recorded events
              </span>
            </div>

            <AuditTable logs={logs} />
          </div>
        </div>
      )}

      {activeTab === 'Security' && (
        <div className="super-admin-content">
          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Security Center</h3>
                <p>
                  Review account protection and security controls.
                </p>
              </div>
              <ShieldCheck size={23} />
            </div>

            <div className="super-admin-security-card">
              <div>
                <h4>Two-Factor Authentication</h4>
                <p>
                  Require an additional verification step for administrator accounts.
                </p>
              </div>

              <button
                className={`super-admin-toggle ${
                  settings.twoFactorRequired ? 'on' : ''
                }`}
                onClick={() => updateSetting('twoFactorRequired')}
                aria-label="Toggle two-factor authentication policy"
              >
                <span />
              </button>
            </div>

            <div className="super-admin-security-card">
              <div>
                <h4>Administrator Account Monitoring</h4>
                <p>
                  Administrative account list is synchronized with Firestore.
                </p>
              </div>

              <span className="super-admin-status active">
                Firestore connected
              </span>
            </div>

            <div className="super-admin-security-card">
              <div>
                <h4>Failed Login Attempts</h4>
                <p>
                  Failed login events require a separate secure authentication
                  logging implementation.
                </p>
              </div>

              <button
                className="super-admin-outline-button"
                onClick={() => setActiveTab('Audit Logs')}
              >
                View events
              </button>
            </div>

            <div className="super-admin-warning">
              <ShieldAlert size={20} />
              <div>
                <strong>Security implementation note</strong>
                <p>
                  The two-factor switch saves a policy setting only. Real
                  two-factor authentication, login tracking, session
                  management, and suspicious-login detection require
                  additional Firebase Authentication and backend integration.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Platform Settings' && (
        <div className="super-admin-content">
          <div className="super-admin-panel">
            <div className="super-admin-panel-heading">
              <div>
                <h3>Global Platform Configuration</h3>
                <p>
                  Control important marketplace-wide settings.
                </p>
              </div>
              <Settings size={22} />
            </div>

            <SettingRow
              title="Maintenance Mode"
              description="Temporarily restrict normal marketplace access during maintenance."
              checked={settings.maintenanceMode}
              onChange={() => updateSetting('maintenanceMode')}
              warning
            />

            <SettingRow
              title="Seller Registration"
              description="Allow new sellers to register on Furniture Studio."
              checked={settings.newSellerRegistration}
              onChange={() => updateSetting('newSellerRegistration')}
            />

            <SettingRow
              title="Customer Registration"
              description="Allow new customers to create marketplace accounts."
              checked={settings.newCustomerRegistration}
              onChange={() => updateSetting('newCustomerRegistration')}
            />

            <SettingRow
              title="Email Notifications"
              description="Enable platform-wide administrative email notifications."
              checked={settings.emailNotifications}
              onChange={() => updateSetting('emailNotifications')}
            />

            <div className="super-admin-warning">
              <ShieldAlert size={20} />
              <div>
                <strong>Important</strong>
                <p>
                  These settings are stored in Firestore. The corresponding
                  marketplace registration, maintenance, and notification
                  features must also read these settings before the changes
                  affect their behavior.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          CREATE ADMINISTRATOR MODAL
      ===================================== */}

      {showModal && (
        <div
          className="super-admin-modal-overlay"
          onClick={() => {
            if (!isCreatingAdmin) setShowModal(false)
          }}
        >
          <div
            className="super-admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="super-admin-modal-heading">
              <div>
                <h3>Create Administrator</h3>
                <p>
                  Add a new privileged account to the platform.
                </p>
              </div>

              <button
                type="button"
                disabled={isCreatingAdmin}
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin}>
              <label>
                Full Name
                <input
                  required
                  value={form.name}
                  disabled={isCreatingAdmin}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter full name"
                />
              </label>

              <label>
                Email Address
                <input
                  required
                  type="email"
                  value={form.email}
                  disabled={isCreatingAdmin}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      email: event.target.value,
                    })
                  }
                  placeholder="admin@example.com"
                />
              </label>

              <label>
                Temporary Password
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={adminPassword}
                  disabled={isCreatingAdmin}
                  onChange={(event) =>
                    setAdminPassword(event.target.value)
                  }
                  placeholder="Enter at least 8 characters"
                />
              </label>

              <label>
                Administrator Role
                <select
                  value={form.role}
                  disabled={isCreatingAdmin}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value as AdminRole,
                    })
                  }
                >
                  <option value="Admin">Admin</option>
                  <option value="Finance Admin">Finance Admin</option>
                  <option value="Support Admin">Support Admin</option>
                  <option value="Content Admin">Content Admin</option>
                </select>
              </label>

              <p className="super-admin-form-note">
                The administrator account will be created securely.
                Provide the temporary password to the new administrator
                through a secure channel.
              </p>

              <div className="super-admin-modal-actions">
                <button
                  type="button"
                  className="super-admin-cancel-button"
                  disabled={isCreatingAdmin}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="super-admin-primary-button"
                  disabled={isCreatingAdmin}
                >
                  <Plus size={16} />
                  {isCreatingAdmin
                    ? 'Creating Account...'
                    : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          ADMINISTRATOR DETAILS MODAL
      ===================================== */}

      {selectedAdmin && (
        <div
          className="super-admin-modal-overlay"
          onClick={() => setSelectedAdmin(null)}
        >
          <div
            className="super-admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="super-admin-modal-heading">
              <div>
                <h3>Administrator Details</h3>
                <p>
                  Account information and access status.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAdmin(null)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="super-admin-detail-list">
              <div>
                <span>Name</span>
                <strong>{selectedAdmin.name}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedAdmin.email}</strong>
              </div>

              <div>
                <span>Account ID</span>
                <strong>{selectedAdmin.id}</strong>
              </div>

              <div>
                <span>Role</span>
                <strong>{selectedAdmin.role}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedAdmin.status}</strong>
              </div>

              <div>
                <span>Last Login</span>
                <strong>{selectedAdmin.lastLogin}</strong>
              </div>

              <div>
                <span>Joined</span>
                <strong>{selectedAdmin.joinedAt}</strong>
              </div>
            </div>

            <div className="super-admin-modal-actions">
              <button
                className="super-admin-cancel-button"
                onClick={() => setSelectedAdmin(null)}
              >
                Close
              </button>

              {selectedAdmin.role !== 'Super Admin' && (
                <button
                  className="super-admin-primary-button"
                  onClick={() => {
                    void handleStatusChange(selectedAdmin)
                    setSelectedAdmin(null)
                  }}
                >
                  {selectedAdmin.status === 'Active' ? (
                    <>
                      <XCircle size={16} /> Suspend Account
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} /> Activate Account
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// =====================================
// AUDIT TABLE
// =====================================

function AuditTable({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="super-admin-table-wrapper">
      <table className="super-admin-table">
        <thead>
          <tr>
            <th>Event ID</th>
            <th>Performed By</th>
            <th>Action</th>
            <th>Target</th>
            <th>Date</th>
            <th>Result</th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.id}</td>
              <td>{log.actor}</td>
              <td>{log.action}</td>
              <td>{log.target}</td>
              <td>{log.date}</td>
              <td>
                <span
                  className={`super-admin-status ${log.status.toLowerCase()}`}
                >
                  {log.status}
                </span>
              </td>
            </tr>
          ))}

          {logs.length === 0 && (
            <tr>
              <td colSpan={6} className="super-admin-empty">
                No audit records available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

// =====================================
// PLATFORM SETTING ROW
// =====================================

function SettingRow({
  title,
  description,
  checked,
  onChange,
  warning = false,
}: {
  title: string
  description: string
  checked: boolean
  onChange: () => void
  warning?: boolean
}) {
  return (
    <div className="super-admin-setting-row">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`super-admin-toggle ${
          checked ? 'on' : ''
        } ${warning ? 'warning-toggle' : ''}`}
        onClick={onChange}
        aria-label={`Toggle ${title}`}
      >
        <span />
      </button>
    </div>
  )
}

export default SuperAdmin
