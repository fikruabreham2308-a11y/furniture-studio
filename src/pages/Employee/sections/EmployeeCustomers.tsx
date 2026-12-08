
import { useMemo, useState } from 'react'
import {
  Users,
  UserCheck,
  UserPlus,
  ShoppingBag,
  Search,
  Eye,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  X,
  Filter,
  ChevronDown,
  Package,
  Wallet,
} from 'lucide-react'
import './EmployeeCustomers.css'

type CustomerStatus = 'Active' | 'Inactive'

interface Customer {
  id: number
  name: string
  email: string
  phone: string
  location: string
  joined: string
  orders: number
  spent: number
  status: CustomerStatus
}

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: 'Abebe Kebede',
    email: 'abebe@example.com',
    phone: '+251 911 234 567',
    location: 'Addis Ababa, Ethiopia',
    joined: 'Jan 15, 2026',
    orders: 8,
    spent: 124500,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Martha Alemu',
    email: 'martha@example.com',
    phone: '+251 922 345 678',
    location: 'Hawassa, Ethiopia',
    joined: 'Feb 20, 2026',
    orders: 5,
    spent: 78500,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Dawit Tesfaye',
    email: 'dawit@example.com',
    phone: '+251 933 456 789',
    location: 'Bahir Dar, Ethiopia',
    joined: 'Mar 10, 2026',
    orders: 3,
    spent: 45200,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Sara Bekele',
    email: 'sara@example.com',
    phone: '+251 944 567 890',
    location: 'Hosaena, Ethiopia',
    joined: 'Apr 05, 2026',
    orders: 2,
    spent: 28500,
    status: 'Inactive',
  },
  {
    id: 5,
    name: 'Yohannes Girma',
    email: 'yohannes@example.com',
    phone: '+251 955 678 901',
    location: 'Jimma, Ethiopia',
    joined: 'May 12, 2026',
    orders: 6,
    spent: 96500,
    status: 'Active',
  },
  {
    id: 6,
    name: 'Hana Worku',
    email: 'hana@example.com',
    phone: '+251 966 789 012',
    location: 'Dire Dawa, Ethiopia',
    joined: 'Jun 18, 2026',
    orders: 1,
    spent: 12000,
    status: 'Inactive',
  },
  {
    id: 7,
    name: 'Samuel Tadesse',
    email: 'samuel@example.com',
    phone: '+251 977 890 123',
    location: 'Adama, Ethiopia',
    joined: 'Jul 22, 2026',
    orders: 4,
    spent: 61200,
    status: 'Active',
  },
]

function EmployeeCustomers() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null)

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.toLowerCase().includes(search) ||
        customer.location.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' || customer.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [customers, searchTerm, statusFilter])

  const totalCustomers = customers.length
  const activeCustomers = customers.filter(
    (customer) => customer.status === 'Active'
  ).length
  const inactiveCustomers = customers.filter(
    (customer) => customer.status === 'Inactive'
  ).length
  const totalOrders = customers.reduce(
    (total, customer) => total + customer.orders,
    0
  )

  const totalRevenue = customers.reduce(
    (total, customer) => total + customer.spent,
    0
  )

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  const toggleCustomerStatus = (customerId: number) => {
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
              status:
                customer.status === 'Active' ? 'Inactive' : 'Active',
            }
          : customer
      )
    )

    setSelectedCustomer((current) =>
      current?.id === customerId
        ? {
            ...current,
            status:
              current.status === 'Active' ? 'Inactive' : 'Active',
          }
        : current
    )
  }

  const stats = [
    {
      label: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      color: 'gold',
    },
    {
      label: 'Active Customers',
      value: activeCustomers,
      icon: UserCheck,
      color: 'green',
    },
    {
      label: 'Inactive Customers',
      value: inactiveCustomers,
      icon: UserPlus,
      color: 'orange',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      icon: ShoppingBag,
      color: 'blue',
    },
  ]

  return (
    <section className="employee-customers-section">
      {/* Page Heading */}
      <div className="employee-customers-heading">
        <div>
          <span className="employee-customers-eyebrow">
            WORKSPACE / CUSTOMER MANAGEMENT
          </span>
          <h1>Customer Management</h1>
          <p>
            View customer information, monitor activity, and manage
            customer relationships.
          </p>
        </div>

        <div className="employee-customers-date">
          <CalendarDays size={17} />
          <span>November 27, 2026</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="employee-customers-stats">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article className="employee-customer-stat" key={stat.label}>
              <div className={`employee-customer-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
              </div>
            </article>
          )
        })}
      </div>

      {/* Revenue Summary */}
      <div className="employee-customer-revenue">
        <div className="employee-customer-revenue-icon">
          <Wallet size={22} />
        </div>

        <div>
          <span>Total Customer Spending</span>
          <h2>{formatCurrency(totalRevenue)}</h2>
          <p>Combined spending across the demonstration customer records</p>
        </div>
      </div>

      {/* Customer Table */}
      <div className="employee-customers-panel">
        <div className="employee-customers-panel-heading">
          <div>
            <h2>Customer Directory</h2>
            <p>View and manage registered customers.</p>
          </div>

          <span className="employee-customers-count">
            {filteredCustomers.length} Customers
          </span>
        </div>

        {/* Search and Filter */}
        <div className="employee-customers-toolbar">
          <div className="employee-customers-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email, phone or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="employee-customers-filter">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Customers</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {/* Table */}
        <div className="employee-customers-table-wrapper">
          <table className="employee-customers-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>CONTACT</th>
                <th>LOCATION</th>
                <th>ORDERS</th>
                <th>TOTAL SPENT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className="employee-customer-identity">
                      <div className="employee-customer-avatar">
                        {customer.name.charAt(0)}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>
                        <span>Customer #{customer.id}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="employee-customer-contact">
                      <span>{customer.email}</span>
                      <span>{customer.phone}</span>
                    </div>
                  </td>

                  <td>
                    <div className="employee-customer-location">
                      <MapPin size={14} />
                      <span>{customer.location}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="employee-customer-orders-number">
                      {customer.orders}
                    </strong>
                  </td>

                  <td>
                    <strong className="employee-customer-spent">
                      {formatCurrency(customer.spent)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`employee-customer-status ${customer.status.toLowerCase()}`}
                    >
                      <span />
                      {customer.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="employee-customer-view"
                      onClick={() => setSelectedCustomer(customer)}
                      title="View customer details"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredCustomers.length === 0 && (
            <div className="employee-customers-empty">
              <Users size={35} />
              <h3>No customers found</h3>
              <p>Try another search term or change the status filter.</p>
            </div>
          )}
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="employee-customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="employee-customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="employee-customer-modal-header">
              <div>
                <span>CUSTOMER PROFILE</span>
                <h2>Customer Details</h2>
              </div>

              <button
                className="employee-customer-modal-close"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="employee-customer-profile">
              <div className="employee-customer-profile-avatar">
                {selectedCustomer.name.charAt(0)}
              </div>

              <h3>{selectedCustomer.name}</h3>
              <span>Customer #{selectedCustomer.id}</span>

              <span
                className={`employee-customer-status ${selectedCustomer.status.toLowerCase()}`}
              >
                <span />
                {selectedCustomer.status}
              </span>
            </div>

            <div className="employee-customer-modal-body">
              <div className="employee-customer-detail-row">
                <div className="employee-customer-detail-icon">
                  <Mail size={18} />
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>
              </div>

              <div className="employee-customer-detail-row">
                <div className="employee-customer-detail-icon">
                  <Phone size={18} />
                </div>
                <div>
                  <span>Phone Number</span>
                  <strong>{selectedCustomer.phone}</strong>
                </div>
              </div>

              <div className="employee-customer-detail-row">
                <div className="employee-customer-detail-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <span>Location</span>
                  <strong>{selectedCustomer.location}</strong>
                </div>
              </div>

              <div className="employee-customer-detail-row">
                <div className="employee-customer-detail-icon">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <span>Registration Date</span>
                  <strong>{selectedCustomer.joined}</strong>
                </div>
              </div>

              <div className="employee-customer-summary">
                <div>
                  <Package size={18} />
                  <span>Total Orders</span>
                  <strong>{selectedCustomer.orders}</strong>
                </div>

                <div>
                  <Wallet size={18} />
                  <span>Total Spent</span>
                  <strong>{formatCurrency(selectedCustomer.spent)}</strong>
                </div>
              </div>

              <button
                className="employee-customer-toggle-status"
                onClick={() => toggleCustomerStatus(selectedCustomer.id)}
              >
                {selectedCustomer.status === 'Active'
                  ? 'Mark as Inactive'
                  : 'Activate Customer'}
              </button>
            </div>

            <div className="employee-customer-modal-footer">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="employee-customer-done-button"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default EmployeeCustomers
