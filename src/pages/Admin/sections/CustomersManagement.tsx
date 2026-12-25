
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Eye,
  Ban,
  CheckCircle,
  X,
  Users,
  UserCheck,
  UserX,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'

import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'

import './CustomersManagement.css'

type CustomerStatus = 'Active' | 'Inactive' | 'Blocked'

type CustomerFilter = 'All' | CustomerStatus

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  location: string
  joinedDate: string
  orders: number
  totalSpent: number
  status: CustomerStatus
}

interface FirestoreRecord {
  [key: string]: unknown
}

interface CustomerOrderSummary {
  customerId: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  address?: string
  total?: number
  createdAt?: unknown
}

function getString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function getDateMillis(value: unknown): number {
  if (!value) return 0

  let date: Date | null = null

  if (value instanceof Date) {
    date = value
  } else if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    date = new Date(value)
  } else if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    date = (
      value as { toDate: () => Date }
    ).toDate()
  }

  return date && !Number.isNaN(date.getTime())
    ? date.getTime()
    : 0
}

function formatDate(value: unknown): string {
  const milliseconds = getDateMillis(value)

  if (!milliseconds) return 'Not available'

  return new Date(milliseconds).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function getCustomerStatus(value: unknown): CustomerStatus {
  const status = getString(value).toLowerCase()

  if (status === 'active') return 'Active'

  if (status === 'suspended' || status === 'blocked') {
    return 'Blocked'
  }

  return 'Inactive'
}

function CustomersManagement() {
  const [userRecords, setUserRecords] = useState<
    FirestoreRecord[]
  >([])

  const [orderRecords, setOrderRecords] = useState<
    CustomerOrderSummary[]
  >([])

  const [searchTerm, setSearchTerm] = useState('')

  const [activeFilter, setActiveFilter] =
    useState<CustomerFilter>('All')

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null)

  const [usersLoading, setUsersLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(true)

  const [errorMessage, setErrorMessage] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const [updatingCustomerId, setUpdatingCustomerId] =
    useState<string | null>(null)

  // =========================================
  // 1. LOAD REAL CUSTOMERS AND ORDERS
  // =========================================

  useEffect(() => {
    let usersLoaded = false
    let ordersLoaded = false

    const unsubscribeUsers = onSnapshot(
      query(
        collection(db, 'users'),
        where('role', '==', 'customer')
      ),

      (snapshot) => {
        const records = snapshot.docs.map((document) => ({
          ...document.data(),
          uid: document.id,
        }))

        setUserRecords(records)
        setUsersLoading(false)
        usersLoaded = true

        if (usersLoaded && ordersLoaded) {
          setErrorMessage('')
        }
      },

      (error) => {
        console.error('Customer loading error:', error)

        setUsersLoading(false)

        setErrorMessage(
          'Unable to load customer accounts. Please check your Firebase permissions.'
        )
      }
    )

    const unsubscribeOrders = onSnapshot(
      collection(db, 'orders'),

      (snapshot) => {
        const records = snapshot.docs.map((document) => {
          const data = document.data()

          return {
            customerId: getString(data.customerId),
            customerName: getString(data.customerName),
            customerEmail: getString(data.customerEmail),
            customerPhone: getString(data.customerPhone),
            address: getString(data.address),
            total: Number(data.total) || 0,
            createdAt: data.createdAt,
          }
        })

        setOrderRecords(records)
        setOrdersLoading(false)
        ordersLoaded = true

        if (usersLoaded && ordersLoaded) {
          setErrorMessage('')
        }
      },

      (error) => {
        console.error('Customer orders loading error:', error)

        setOrdersLoading(false)

        setErrorMessage(
          'Customer profiles loaded, but order information could not be loaded. Check your Firestore orders permissions.'
        )
      }
    )

    return () => {
      unsubscribeUsers()
      unsubscribeOrders()
    }
  }, [])

  // =========================================
  // 2. COMBINE CUSTOMER PROFILES AND ORDERS
  // =========================================

  const customers = useMemo<Customer[]>(() => {
    const ordersByCustomer = new Map<
      string,
      CustomerOrderSummary[]
    >()

    orderRecords.forEach((order) => {
      if (!order.customerId) return

      const existing =
        ordersByCustomer.get(order.customerId) || []

      existing.push(order)

      ordersByCustomer.set(order.customerId, existing)
    })

    return userRecords.map((user) => {
      const customerId = getString(user.uid)

      const customerOrders =
        ordersByCustomer.get(customerId) || []

      const sortedOrders = [...customerOrders].sort(
        (a, b) =>
          getDateMillis(b.createdAt) -
          getDateMillis(a.createdAt)
      )

      const latestOrder = sortedOrders[0]

      const totalSpent = customerOrders.reduce(
        (sum, order) => {
          const amount = Number(order.total) || 0

          return sum + amount
        },
        0
      )

      const name =
        getString(user.fullName) ||
        getString(user.name) ||
        getString(latestOrder?.customerName) ||
        'Unnamed Customer'

      const email =
        getString(user.email) ||
        getString(latestOrder?.customerEmail) ||
        'No email available'

      const phone =
        getString(user.phone) ||
        getString(latestOrder?.customerPhone) ||
        'No phone available'

      const location =
        getString(user.city) ||
        getString(user.location) ||
        getString(user.address) ||
        getString(latestOrder?.address) ||
        'Not available'

      return {
        id: customerId,
        name,
        email,
        phone,
        location,
        joinedDate: formatDate(user.createdAt),
        orders: customerOrders.length,
        totalSpent,
        status: getCustomerStatus(user.status),
      }
    })
  }, [userRecords, orderRecords])

  // =========================================
  // 3. SEARCH AND FILTER CUSTOMERS
  // =========================================

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch = [
        customer.name,
        customer.email,
        customer.phone,
        customer.location,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesStatus =
        activeFilter === 'All' ||
        customer.status === activeFilter

      return matchesSearch && matchesStatus
    })
  }, [customers, searchTerm, activeFilter])

  // =========================================
  // 4. CUSTOMER STATISTICS
  // =========================================

  const totalCustomers = customers.length

  const activeCustomers = customers.filter(
    (customer) => customer.status === 'Active'
  ).length

  const inactiveCustomers = customers.filter(
    (customer) => customer.status === 'Inactive'
  ).length

  const blockedCustomers = customers.filter(
    (customer) => customer.status === 'Blocked'
  ).length

  const loading = usersLoading || ordersLoading

  // =========================================
  // 5. BLOCK OR ACTIVATE CUSTOMER
  // =========================================

  const updateCustomerStatus = async (
    customerId: string,
    status: CustomerStatus
  ) => {
    if (updatingCustomerId) return

    setUpdatingCustomerId(customerId)
    setActionMessage('')

    try {
      const firebaseStatus =
        status === 'Blocked' ? 'suspended' : 'active'

      await updateDoc(
        doc(db, 'users', customerId),
        {
          status: firebaseStatus,
          updatedAt: serverTimestamp(),
        }
      )

      setSelectedCustomer((previous) =>
        previous?.id === customerId
          ? { ...previous, status }
          : previous
      )

      setActionMessage(
        status === 'Blocked'
          ? 'Customer account blocked successfully.'
          : 'Customer account activated successfully.'
      )
    } catch (error) {
      console.error(
        'Customer status update failed:',
        error
      )

      setActionMessage(
        'Unable to update customer status. Check your administrator permissions and Firestore rules.'
      )
    } finally {
      setUpdatingCustomerId(null)
    }
  }

  // =========================================
  // 6. FORMAT CURRENCY
  // =========================================

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US', {
      maximumFractionDigits: 2,
    })}`

  // =========================================
  // 7. PAGE UI
  // =========================================

  return (
    <div className="customers-management">

      <div className="customers-heading">
        <div>
          <h2>Customer Management</h2>
          <p>
            Manage customer accounts and monitor their activity.
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="customer-stats">

        <div className="customer-stat-card">
          <div className="customer-stat-icon total">
            <Users size={21} />
          </div>

          <div>
            <span>Total Customers</span>
            <h3>{totalCustomers.toLocaleString()}</h3>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon active">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active Customers</span>
            <h3>{activeCustomers.toLocaleString()}</h3>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon inactive">
            <UserX size={21} />
          </div>

          <div>
            <span>Inactive Customers</span>
            <h3>{inactiveCustomers.toLocaleString()}</h3>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon blocked">
            <Ban size={21} />
          </div>

          <div>
            <span>Blocked Customers</span>
            <h3>{blockedCustomers.toLocaleString()}</h3>
          </div>
        </div>

      </div>

      {/* STATUS MESSAGES */}

      {errorMessage && (
        <p role="alert" className="customers-error">
          {errorMessage}
        </p>
      )}

      {actionMessage && (
        <p role="status" className="customers-message">
          {actionMessage}
        </p>
      )}

      {/* CUSTOMER TABLE */}

      <div className="customers-table-container">

        <div className="customers-toolbar">

          <div>
            <h3>All Customers</h3>
            <p>View and manage registered customers.</p>
          </div>

          <div className="customer-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, email, phone..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

        </div>

        {/* FILTERS */}

        <div className="customer-filters">

          {(
            ['All', 'Active', 'Inactive', 'Blocked'] as CustomerFilter[]
          ).map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter ? 'active' : ''
              }
              onClick={() => setActiveFilter(filter)}
              type="button"
            >
              {filter}

              {filter === 'All' &&
                ` (${totalCustomers})`}
            </button>
          ))}

        </div>

        {/* TABLE */}

        <div className="customers-table-scroll">

          <table className="customers-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan={6} className="customers-empty">
                    Loading registered customers...
                  </td>
                </tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer.id}>

                  <td>
                    <div className="customer-name-cell">

                      <div className="customer-avatar">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>
                        <span>
                          Joined {customer.joinedDate}
                        </span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <div className="customer-contact-cell">
                      <span>{customer.email}</span>
                      <small>{customer.phone}</small>
                    </div>
                  </td>

                  <td>{customer.orders}</td>

                  <td className="customer-spending">
                    {formatCurrency(customer.totalSpent)}
                  </td>

                  <td>
                    <span
                      className={`customer-status ${customer.status.toLowerCase()}`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  <td>
                    <div className="customer-actions">

                      <button
                        type="button"
                        title="View customer"
                        onClick={() =>
                          setSelectedCustomer(customer)
                        }
                      >
                        <Eye size={17} />
                      </button>

                      {customer.status === 'Blocked' ? (
                        <button
                          type="button"
                          title="Activate customer"
                          disabled={
                            updatingCustomerId === customer.id
                          }
                          onClick={() =>
                            updateCustomerStatus(
                              customer.id,
                              'Active'
                            )
                          }
                        >
                          <CheckCircle size={17} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          title="Block customer"
                          disabled={
                            updatingCustomerId === customer.id
                          }
                          onClick={() =>
                            updateCustomerStatus(
                              customer.id,
                              'Blocked'
                            )
                          }
                        >
                          <Ban size={17} />
                        </button>
                      )}

                    </div>
                  </td>

                </tr>
              ))}

              {!loading && filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} className="customers-empty">
                    No customers found. Try another search or filter.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* CUSTOMER DETAILS MODAL */}

      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >

          <div
            className="customer-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="customer-modal-header">

              <div>
                <h3>Customer Details</h3>
                <p>
                  Customer profile and account information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
              >
                <X size={21} />
              </button>

            </div>

            <div className="customer-profile">

              <div className="customer-profile-avatar">
                {selectedCustomer.name.charAt(0).toUpperCase()}
              </div>

              <h3>{selectedCustomer.name}</h3>

              <span
                className={`customer-status ${selectedCustomer.status.toLowerCase()}`}
              >
                {selectedCustomer.status}
              </span>

            </div>

            <div className="customer-details-list">

              <div>
                <Mail size={18} />
                <span>{selectedCustomer.email}</span>
              </div>

              <div>
                <Phone size={18} />
                <span>{selectedCustomer.phone}</span>
              </div>

              <div>
                <MapPin size={18} />
                <span>{selectedCustomer.location}</span>
              </div>

              <div>
                <ShoppingBag size={18} />
                <span>
                  {selectedCustomer.orders} total orders
                </span>
              </div>

            </div>

            <div className="customer-purchase-summary">
              <span>Total Customer Spending</span>

              <h2>
                {formatCurrency(selectedCustomer.totalSpent)}
              </h2>

              <small>
                Member since {selectedCustomer.joinedDate}
              </small>
            </div>

            <div className="customer-modal-actions">

              {selectedCustomer.status === 'Blocked' ? (
                <button
                  type="button"
                  className="activate-customer-btn"
                  disabled={
                    updatingCustomerId === selectedCustomer.id
                  }
                  onClick={() =>
                    updateCustomerStatus(
                      selectedCustomer.id,
                      'Active'
                    )
                  }
                >
                  <CheckCircle size={17} />

                  {updatingCustomerId === selectedCustomer.id
                    ? 'Activating...'
                    : 'Activate Customer'}
                </button>
              ) : (
                <button
                  type="button"
                  className="block-customer-btn"
                  disabled={
                    updatingCustomerId === selectedCustomer.id
                  }
                  onClick={() =>
                    updateCustomerStatus(
                      selectedCustomer.id,
                      'Blocked'
                    )
                  }
                >
                  <Ban size={17} />

                  {updatingCustomerId === selectedCustomer.id
                    ? 'Blocking...'
                    : 'Block Customer'}
                </button>
              )}

              <button
                type="button"
                className="close-customer-btn"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default CustomersManagement
