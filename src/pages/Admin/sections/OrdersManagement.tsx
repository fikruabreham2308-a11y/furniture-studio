
import { useMemo, useState } from 'react'
import {
  Search,
  Eye,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  X,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Package,
} from 'lucide-react'

import './OrdersManagement.css'

type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded'

interface OrderItem {
  name: string
  quantity: number
  price: number
}

interface Order {
  id: string
  customer: string
  email: string
  phone: string
  address: string
  date: string
  items: OrderItem[]
  total: number
  paymentMethod: string
  paymentStatus: PaymentStatus
  status: OrderStatus
}

const initialOrders: Order[] = [
  {
    id: 'ORD-1001',
    customer: 'Abebe Kebede',
    email: 'abebe@example.com',
    phone: '+251 911 234 567',
    address: 'Bole, Addis Ababa',
    date: '2026-11-20',
    items: [
      { name: 'Modern Luxury Sofa', quantity: 1, price: 45000 },
      { name: 'Wooden Coffee Table', quantity: 1, price: 12500 },
    ],
    total: 57500,
    paymentMethod: 'Telebirr',
    paymentStatus: 'Paid',
    status: 'Delivered',
  },
  {
    id: 'ORD-1002',
    customer: 'Meron Tesfaye',
    email: 'meron@example.com',
    phone: '+251 912 345 678',
    address: 'Hawassa, Ethiopia',
    date: '2026-11-21',
    items: [
      { name: 'King Size Bed', quantity: 1, price: 52000 },
    ],
    total: 52000,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    status: 'Pending',
  },
  {
    id: 'ORD-1003',
    customer: 'Dawit Alemu',
    email: 'dawit@example.com',
    phone: '+251 913 456 789',
    address: 'Jimma, Ethiopia',
    date: '2026-11-21',
    items: [
      { name: 'Classic Office Chair', quantity: 2, price: 12500 },
    ],
    total: 25000,
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'Paid',
    status: 'Processing',
  },
  {
    id: 'ORD-1004',
    customer: 'Hana Getachew',
    email: 'hana@example.com',
    phone: '+251 914 567 890',
    address: 'Bahir Dar, Ethiopia',
    date: '2026-11-22',
    items: [
      { name: 'Wooden Dining Table', quantity: 1, price: 28000 },
      { name: 'Dining Chair', quantity: 4, price: 3500 },
    ],
    total: 42000,
    paymentMethod: 'Telebirr',
    paymentStatus: 'Paid',
    status: 'Shipped',
  },
  {
    id: 'ORD-1005',
    customer: 'Samuel Bekele',
    email: 'samuel@example.com',
    phone: '+251 915 678 901',
    address: 'Adama, Ethiopia',
    date: '2026-11-22',
    items: [
      { name: 'Modern Bookshelf', quantity: 1, price: 18000 },
    ],
    total: 18000,
    paymentMethod: 'Card Payment',
    paymentStatus: 'Failed',
    status: 'Cancelled',
  },
  {
    id: 'ORD-1006',
    customer: 'Selamawit Tadesse',
    email: 'selam@example.com',
    phone: '+251 916 789 012',
    address: 'Dire Dawa, Ethiopia',
    date: '2026-11-23',
    items: [
      { name: 'Luxury Bedroom Set', quantity: 1, price: 85000 },
    ],
    total: 85000,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    status: 'Pending',
  },
]

const orderStatuses: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const paymentStatuses: PaymentStatus[] = [
  'Pending',
  'Paid',
  'Failed',
  'Refunded',
]

type OrderFilter = 'All' | OrderStatus

function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<OrderFilter>('All')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchContent = [
        order.id,
        order.customer,
        order.email,
        ...order.items.map((item) => item.name),
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchContent.includes(searchTerm.toLowerCase())

      const matchesStatus =
        activeFilter === 'All' || order.status === activeFilter

      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, activeFilter])

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === 'Paid')
    .reduce((sum, order) => sum + order.total, 0)

  const pendingCount = orders.filter(
    (order) => order.status === 'Pending',
  ).length

  const processingCount = orders.filter(
    (order) => order.status === 'Processing',
  ).length

  const deliveredCount = orders.filter(
    (order) => order.status === 'Delivered',
  ).length

  const updateOrder = (
    orderId: string,
    changes: Partial<Pick<Order, 'status' | 'paymentStatus'>>,
  ) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === orderId ? { ...order, ...changes } : order,
      ),
    )

    setSelectedOrder((previous) =>
      previous?.id === orderId ? { ...previous, ...changes } : previous,
    )
  }

  const cancelOrder = (order: Order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.id}?`,
    )

    if (!confirmed) return

    updateOrder(order.id, { status: 'Cancelled' })
  }

  const getNextStatus = (status: OrderStatus): OrderStatus | null => {
    const next: Record<OrderStatus, OrderStatus | null> = {
      Pending: 'Processing',
      Processing: 'Shipped',
      Shipped: 'Delivered',
      Delivered: null,
      Cancelled: null,
    }

    return next[status]
  }

  return (
    <div className="orders-management">
      {/* Page heading */}
      <div className="orders-heading">
        <div>
          <h2>Order Management</h2>
          <p>Monitor, process and manage customer orders.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="order-stats">
        <div className="order-stat-card">
          <div className="order-stat-icon total">
            <ShoppingBag size={21} />
          </div>
          <div>
            <span>Total Orders</span>
            <h3>{orders.length}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon revenue">
            <CreditCard size={21} />
          </div>
          <div>
            <span>Paid Revenue</span>
            <h3>{formatCurrency(totalRevenue)}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Orders</span>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon processing">
            <Truck size={21} />
          </div>
          <div>
            <span>Processing Orders</span>
            <h3>{processingCount}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon delivered">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Delivered Orders</span>
            <h3>{deliveredCount}</h3>
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="orders-table-container">
        <div className="orders-toolbar">
          <div>
            <h3>All Orders</h3>
            <p>View and manage all customer purchases.</p>
          </div>

          <div className="order-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order, customer, product..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="order-filters">
          {(['All', ...orderStatuses] as OrderFilter[]).map((filter) => (
            <button
              key={filter}
              type="button"
              className={activeFilter === filter ? 'active' : ''}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === 'All' && ` (${orders.length})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="orders-table-scroll">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Products</th>
                <th>Total Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="order-id">{order.id}</strong>
                  </td>

                  <td>
                    <div className="order-customer-cell">
                      <strong>{order.customer}</strong>
                      <span>{order.email}</span>
                    </div>
                  </td>

                  <td>{order.date}</td>

                  <td>
                    {order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0,
                    )}{' '}
                    items
                  </td>

                  <td className="order-total">
                    {formatCurrency(order.total)}
                  </td>

                  <td>
                    <span
                      className={`payment-status ${order.paymentStatus.toLowerCase()}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`order-status ${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <div className="order-actions">
                      <button
                        type="button"
                        title="View order details"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={17} />
                      </button>

                      {order.status !== 'Delivered' &&
                        order.status !== 'Cancelled' && (
                          <button
                            type="button"
                            title="Advance order status"
                            onClick={() => {
                              const nextStatus = getNextStatus(order.status)
                              if (nextStatus) {
                                updateOrder(order.id, {
                                  status: nextStatus,
                                })
                              }
                            }}
                          >
                            <Truck size={17} />
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="orders-empty">
                    No orders found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <h3>Order Details</h3>
                <p>{selectedOrder.id}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            {/* Customer information */}
            <div className="order-detail-section">
              <h4>Customer Information</h4>

              <div className="order-detail-line">
                <span><Package size={17} /> Customer</span>
                <strong>{selectedOrder.customer}</strong>
              </div>

              <div className="order-detail-line">
                <span><Mail size={17} /> Email</span>
                <strong>{selectedOrder.email}</strong>
              </div>

              <div className="order-detail-line">
                <span><Phone size={17} /> Phone</span>
                <strong>{selectedOrder.phone}</strong>
              </div>

              <div className="order-detail-line">
                <span><MapPin size={17} /> Address</span>
                <strong>{selectedOrder.address}</strong>
              </div>
            </div>

            {/* Products */}
            <div className="order-detail-section">
              <h4>Ordered Products</h4>

              <div className="order-products-list">
                {selectedOrder.items.map((item, index) => (
                  <div className="order-product-row" key={index}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>Quantity: {item.quantity}</span>
                    </div>

                    <strong>
                      {formatCurrency(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-grand-total">
                <span>Order Total</span>
                <strong>{formatCurrency(selectedOrder.total)}</strong>
              </div>
            </div>

            {/* Payment */}
            <div className="order-detail-section">
              <h4>Payment Information</h4>

              <div className="order-detail-line">
                <span>Payment Method</span>
                <strong>{selectedOrder.paymentMethod}</strong>
              </div>

              <div className="order-detail-line">
                <span>Payment Status</span>
                <select
                  value={selectedOrder.paymentStatus}
                  onChange={(event) =>
                    updateOrder(selectedOrder.id, {
                      paymentStatus: event.target.value as PaymentStatus,
                    })
                  }
                >
                  {paymentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="order-detail-line">
                <span>Order Date</span>
                <strong>{selectedOrder.date}</strong>
              </div>
            </div>

            {/* Order status */}
            <div className="order-detail-section">
              <h4>Order Progress</h4>

              <div className="order-status-control">
                <select
                  value={selectedOrder.status}
                  onChange={(event) =>
                    updateOrder(selectedOrder.id, {
                      status: event.target.value as OrderStatus,
                    })
                  }
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Modal buttons */}
            <div className="order-modal-actions">
              {selectedOrder.status !== 'Delivered' &&
                selectedOrder.status !== 'Cancelled' && (
                  <button
                    type="button"
                    className="cancel-order-btn"
                    onClick={() => cancelOrder(selectedOrder)}
                  >
                    <XCircle size={17} />
                    Cancel Order
                  </button>
                )}

              <button
                type="button"
                className="close-order-btn"
                onClick={() => setSelectedOrder(null)}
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

export default OrdersManagement
