
import { useMemo, useState } from 'react'
import {
  Search,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  X,
  Users,
  UserCheck,
  UserX,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'

import './CustomersManagement.css'

type CustomerStatus = 'Active' | 'Inactive' | 'Blocked'

interface Customer {
  id: number
  name: string
  email: string
  phone: string
  location: string
  joinedDate: string
  orders: number
  totalSpent: number
  status: CustomerStatus
}

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: 'Abebe Kebede',
    email: 'abebe@example.com',
    phone: '+251 911 234 567',
    location: 'Addis Ababa',
    joinedDate: '2026-01-12',
    orders: 12,
    totalSpent: 145000,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Meron Tesfaye',
    email: 'meron@example.com',
    phone: '+251 912 345 678',
    location: 'Hawassa',
    joinedDate: '2026-02-18',
    orders: 8,
    totalSpent: 87500,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Dawit Alemu',
    email: 'dawit@example.com',
    phone: '+251 913 456 789',
    location: 'Jimma',
    joinedDate: '2026-03-05',
    orders: 3,
    totalSpent: 28500,
    status: 'Inactive',
  },
  {
    id: 4,
    name: 'Hana Getachew',
    email: 'hana@example.com',
    phone: '+251 914 567 890',
    location: 'Bahir Dar',
    joinedDate: '2026-04-21',
    orders: 15,
    totalSpent: 192000,
    status: 'Active',
  },
  {
    id: 5,
    name: 'Samuel Bekele',
    email: 'samuel@example.com',
    phone: '+251 915 678 901',
    location: 'Adama',
    joinedDate: '2026-05-10',
    orders: 0,
    totalSpent: 0,
    status: 'Blocked',
  },
  {
    id: 6,
    name: 'Selamawit Tadesse',
    email: 'selam@example.com',
    phone: '+251 916 789 012',
    location: 'Dire Dawa',
    joinedDate: '2026-06-14',
    orders: 6,
    totalSpent: 64000,
    status: 'Active',
  },
]

type CustomerFilter = 'All' | CustomerStatus

function CustomersManagement() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<CustomerFilter>('All')
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null)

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
        activeFilter === 'All' || customer.status === activeFilter

      return matchesSearch && matchesStatus
    })
  }, [customers, searchTerm, activeFilter])

  const totalCustomers = customers.length
  const activeCustomers = customers.filter(
    (customer) => customer.status === 'Active',
  ).length
  const inactiveCustomers = customers.filter(
    (customer) => customer.status === 'Inactive',
  ).length
  const blockedCustomers = customers.filter(
    (customer) => customer.status === 'Blocked',
  ).length

  const updateCustomerStatus = (
    customerId: number,
    status: CustomerStatus,
  ) => {
    setCustomers((previous) =>
      previous.map((customer) =>
        customer.id === customerId ? { ...customer, status } : customer,
      ),
    )

    setSelectedCustomer((previous) =>
      previous?.id === customerId ? { ...previous, status } : previous,
    )
  }

  const deleteCustomer = (customerId: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this customer?',
    )

    if (!confirmed) return

    setCustomers((previous) =>
      previous.filter((customer) => customer.id !== customerId),
    )

    setSelectedCustomer((previous) =>
      previous?.id === customerId ? null : previous,
    )
  }

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  return (
    <div className="customers-management">
      <div className="customers-heading">
        <div>
          <h2>Customer Management</h2>
          <p>Manage customer accounts and monitor their activity.</p>
        </div>
      </div>

      {/* Statistics */}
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

      {/* Customer table */}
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
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <div className="customer-filters">
          {(['All', 'Active', 'Inactive', 'Blocked'] as CustomerFilter[]).map(
            (filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
                type="button"
              >
                {filter}
                {filter === 'All' && ` (${totalCustomers})`}
              </button>
            ),
          )}
        </div>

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
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className="customer-name-cell">
                      <div className="customer-avatar">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <strong>{customer.name}</strong>
                        <span>Joined {customer.joinedDate}</span>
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
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <Eye size={17} />
                      </button>

                      {customer.status === 'Blocked' ? (
                        <button
                          type="button"
                          title="Activate customer"
                          onClick={() =>
                            updateCustomerStatus(customer.id, 'Active')
                          }
                        >
                          <CheckCircle size={17} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          title="Block customer"
                          onClick={() =>
                            updateCustomerStatus(customer.id, 'Blocked')
                          }
                        >
                          <Ban size={17} />
                        </button>
                      )}

                      <button
                        type="button"
                        title="Delete customer"
                        className="delete-customer"
                        onClick={() => deleteCustomer(customer.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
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

      {/* Customer details modal */}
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
                <p>Customer profile and account information</p>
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
                {selectedCustomer.name.charAt(0)}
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
                <span>{selectedCustomer.orders} total orders</span>
              </div>
            </div>

            <div className="customer-purchase-summary">
              <span>Total Customer Spending</span>
              <h2>{formatCurrency(selectedCustomer.totalSpent)}</h2>
              <small>Member since {selectedCustomer.joinedDate}</small>
            </div>

            <div className="customer-modal-actions">
              {selectedCustomer.status === 'Blocked' ? (
                <button
                  type="button"
                  className="activate-customer-btn"
                  onClick={() =>
                    updateCustomerStatus(selectedCustomer.id, 'Active')
                  }
                >
                  <CheckCircle size={17} />
                  Activate Customer
                </button>
              ) : (
                <button
                  type="button"
                  className="block-customer-btn"
                  onClick={() =>
                    updateCustomerStatus(selectedCustomer.id, 'Blocked')
                  }
                >
                  <Ban size={17} />
                  Block Customer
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
