
import { useMemo, useState } from 'react'
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  Search,
  Eye,
  Package,
  X,
  CalendarDays,
  MapPin,
  User,
  Phone,
  ChevronDown,
  Filter,
} from 'lucide-react'
import './EmployeeOrders.css'

type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

interface Order {
  id: string
  customer: string
  email: string
  phone: string
  product: string
  quantity: number
  total: number
  date: string
  status: OrderStatus
  address: string
}

const initialOrders: Order[] = [
  {
    id: 'FS-2041',
    customer: 'Abebe Kebede',
    email: 'abebe@example.com',
    phone: '+251 911 234 567',
    product: 'Modern Luxury Sofa',
    quantity: 1,
    total: 28500,
    date: 'Nov 27, 2026',
    status: 'Pending',
    address: 'Hawassa, Ethiopia',
  },
  {
    id: 'FS-2040',
    customer: 'Martha Alemu',
    email: 'martha@example.com',
    phone: '+251 922 345 678',
    product: 'Wooden Dining Table',
    quantity: 1,
    total: 18500,
    date: 'Nov 27, 2026',
    status: 'Processing',
    address: 'Addis Ababa, Ethiopia',
  },
  {
    id: 'FS-2039',
    customer: 'Dawit Tesfaye',
    email: 'dawit@example.com',
    phone: '+251 933 456 789',
    product: 'Luxury Bedroom Set',
    quantity: 1,
    total: 45000,
    date: 'Nov 26, 2026',
    status: 'Shipped',
    address: 'Bahir Dar, Ethiopia',
  },
  {
    id: 'FS-2038',
    customer: 'Sara Bekele',
    email: 'sara@example.com',
    phone: '+251 944 567 890',
    product: 'Office Executive Chair',
    quantity: 2,
    total: 12000,
    date: 'Nov 26, 2026',
    status: 'Delivered',
    address: 'Hosaena, Ethiopia',
  },
  {
    id: 'FS-2037',
    customer: 'Yohannes Girma',
    email: 'yohannes@example.com',
    phone: '+251 955 678 901',
    product: 'Minimalist Coffee Table',
    quantity: 1,
    total: 8500,
    date: 'Nov 25, 2026',
    status: 'Cancelled',
    address: 'Jimma, Ethiopia',
  },
  {
    id: 'FS-2036',
    customer: 'Hana Worku',
    email: 'hana@example.com',
    phone: '+251 966 789 012',
    product: 'Premium Wardrobe',
    quantity: 1,
    total: 32000,
    date: 'Nov 25, 2026',
    status: 'Pending',
    address: 'Dire Dawa, Ethiopia',
  },
  {
    id: 'FS-2035',
    customer: 'Samuel Tadesse',
    email: 'samuel@example.com',
    phone: '+251 977 890 123',
    product: 'Living Room Sofa Set',
    quantity: 1,
    total: 38000,
    date: 'Nov 24, 2026',
    status: 'Processing',
    address: 'Adama, Ethiopia',
  },
]

const statusOptions: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

function EmployeeOrders() {
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.product.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, statusFilter])

  const stats = [
    {
      label: 'Total Orders',
      value: orders.length,
      icon: ShoppingBag,
      color: 'gold',
    },
    {
      label: 'Pending Orders',
      value: orders.filter((o) => o.status === 'Pending').length,
      icon: Clock,
      color: 'orange',
    },
    {
      label: 'Processing',
      value: orders.filter((o) => o.status === 'Processing').length,
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Delivered',
      value: orders.filter((o) => o.status === 'Delivered').length,
      icon: CheckCircle,
      color: 'green',
    },
  ]

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    )

    setSelectedOrder((current) =>
      current?.id === orderId ? { ...current, status: newStatus } : current
    )
  }

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  return (
    <section className="employee-orders-section">
      <div className="employee-orders-heading">
        <div>
          <span className="employee-orders-eyebrow">
            WORKSPACE / ORDER MANAGEMENT
          </span>
          <h1>Order Management</h1>
          <p>Review customer orders and manage their fulfillment progress.</p>
        </div>

        <div className="employee-orders-date">
          <CalendarDays size={17} />
          <span>November 27, 2026</span>
        </div>
      </div>

      <div className="employee-orders-stats">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article className="employee-order-stat" key={stat.label}>
              <div className={`employee-order-stat-icon ${stat.color}`}>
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

      <div className="employee-orders-panel">
        <div className="employee-orders-panel-heading">
          <div>
            <h2>Customer Orders</h2>
            <p>Manage and track all assigned customer orders.</p>
          </div>

          <span className="employee-orders-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        <div className="employee-orders-toolbar">
          <div className="employee-orders-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order ID, customer or product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="employee-orders-filter">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        <div className="employee-orders-table-wrapper">
          <table className="employee-orders-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>ORDER DATE</th>
                <th>TOTAL</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="employee-order-id">
                      #{order.id}
                    </strong>
                  </td>

                  <td>
                    <div className="employee-order-customer">
                      <div className="employee-order-avatar">
                        {order.customer.charAt(0)}
                      </div>
                      <div>
                        <strong>{order.customer}</strong>
                        <span>{order.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="employee-order-product">
                      <Package size={16} />
                      <span>{order.product}</span>
                    </div>
                  </td>

                  <td>{order.date}</td>

                  <td>
                    <strong className="employee-order-total">
                      {formatCurrency(order.total)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`employee-order-status ${order.status.toLowerCase()}`}
                    >
                      <span />
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="employee-order-view"
                      onClick={() => setSelectedOrder(order)}
                      title="View order details"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="employee-orders-empty">
              <ShoppingBag size={35} />
              <h3>No orders found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <div
          className="employee-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="employee-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="employee-order-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h2>#{selectedOrder.id}</h2>
              </div>

              <button
                className="employee-order-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="employee-order-modal-body">
              <div className="employee-order-detail-row">
                <div className="employee-order-detail-icon">
                  <User size={18} />
                </div>
                <div>
                  <span>Customer</span>
                  <strong>{selectedOrder.customer}</strong>
                </div>
              </div>

              <div className="employee-order-detail-row">
                <div className="employee-order-detail-icon">
                  <Phone size={18} />
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{selectedOrder.phone}</strong>
                </div>
              </div>

              <div className="employee-order-detail-row">
                <div className="employee-order-detail-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <span>Delivery Address</span>
                  <strong>{selectedOrder.address}</strong>
                </div>
              </div>

              <div className="employee-order-detail-row">
                <div className="employee-order-detail-icon">
                  <Package size={18} />
                </div>
                <div>
                  <span>Product and Quantity</span>
                  <strong>
                    {selectedOrder.product} × {selectedOrder.quantity}
                  </strong>
                </div>
              </div>

              <div className="employee-order-total-row">
                <span>Order Total</span>
                <strong>{formatCurrency(selectedOrder.total)}</strong>
              </div>

              <div className="employee-order-status-control">
                <label htmlFor="employee-order-status">
                  Update Order Status
                </label>
                <select
                  id="employee-order-status"
                  value={selectedOrder.status}
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      e.target.value as OrderStatus
                    )
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="employee-order-modal-footer">
              <button
                onClick={() => setSelectedOrder(null)}
                className="employee-order-done-button"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default EmployeeOrders
