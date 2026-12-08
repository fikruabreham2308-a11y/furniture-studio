
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  ShoppingBag,
  CalendarDays,
  MapPin,
  Eye,
  Search,
} from 'lucide-react'

import './Orders.css'

// ========================================
// ORDER TYPES
// ========================================

type OrderStatus =
  | 'Delivered'
  | 'Processing'
  | 'Shipped'
  | 'Pending'
  | 'Cancelled'

interface OrderItem {
  id: number
  name: string
  image?: string
  category?: string
  quantity: number
  price: number
  itemTotal?: number
}

interface Order {
  id: string
  date: string
  createdAt?: string
  status: OrderStatus
  subtotal?: number
  deliveryFee?: number
  total: number
  payment: string
  paymentStatus?: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  items: OrderItem[]
  address: string
  deliveryInstructions?: string
}

// ========================================
// LOCAL STORAGE
// ========================================

const ORDERS_STORAGE_KEY = 'furniture-studio-orders'

function readOrders(): Order[] {
  try {
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY)

    if (!savedOrders) {
      return []
    }

    const parsedOrders: unknown = JSON.parse(savedOrders)

    if (!Array.isArray(parsedOrders)) {
      return []
    }

    return parsedOrders.map((order: any): Order => {
      const validStatuses: OrderStatus[] = [
        'Delivered',
        'Processing',
        'Shipped',
        'Pending',
        'Cancelled',
      ]

      const status: OrderStatus = validStatuses.includes(order.status)
        ? order.status
        : 'Processing'

      const items: OrderItem[] = Array.isArray(order.items)
        ? order.items.map((item: any) => ({
            id: Number(item.id) || 0,
            name: item.name || 'Furniture Product',
            image: item.image || '',
            category: item.category || '',
            quantity: Number(item.quantity) || 1,
            price: Number(item.price) || 0,
            itemTotal:
              Number(item.itemTotal) ||
              Number(item.price) * Number(item.quantity),
          }))
        : []

      return {
        id: String(order.id || 'Unknown Order'),
        date: order.date || 'Date unavailable',
        createdAt: order.createdAt || '',
        status,
        subtotal: Number(order.subtotal) || 0,
        deliveryFee: Number(order.deliveryFee) || 0,
        total: Number(order.total) || 0,
        payment: order.payment || 'Not specified',
        paymentStatus: order.paymentStatus || 'Pending',
        customerName: order.customerName || '',
        customerEmail: order.customerEmail || '',
        customerPhone: order.customerPhone || '',
        address: order.address || 'Address not provided',
        deliveryInstructions: order.deliveryInstructions || '',
        items,
      }
    })
  } catch (error) {
    console.error('Unable to load customer orders:', error)
    return []
  }
}

// ========================================
// FILTERS
// ========================================

const filters = [
  'All Orders',
  'Processing',
  'Pending',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const

type Filter = (typeof filters)[number]

function formatPrice(price: number) {
  return `ETB ${price.toLocaleString('en-US')}`
}

// ========================================
// ORDERS PAGE
// ========================================

function Orders() {
  const [orders] = useState<Order[]>(readOrders)

  const [activeFilter, setActiveFilter] =
    useState<Filter>('All Orders')

  const [searchTerm, setSearchTerm] = useState('')

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null)

  // ========================================
  // FILTER ORDERS
  // ========================================

  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      activeFilter === 'All Orders' ||
      order.status === activeFilter

    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      order.id.toLowerCase().includes(search) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search)
      )

    return matchesFilter && matchesSearch
  })

  // ========================================
  // ORDER STATISTICS
  // ========================================

  const deliveredCount = orders.filter(
    (order) => order.status === 'Delivered'
  ).length

  const activeCount = orders.filter(
    (order) =>
      order.status === 'Processing' ||
      order.status === 'Shipped' ||
      order.status === 'Pending'
  ).length

  // ========================================
  // STATUS ICON
  // ========================================

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return <CheckCircle size={15} />

      case 'Shipped':
        return <Truck size={15} />

      case 'Processing':
        return <Package size={15} />

      case 'Pending':
        return <Clock size={15} />

      case 'Cancelled':
        return <XCircle size={15} />
    }
  }

  // ========================================
  // ORDER PRODUCT DISPLAY
  // ========================================

  const renderOrderProduct = (item: OrderItem, index: number) => (
    <div
      className="order-product"
      key={`${item.id}-${index}`}
    >
      {item.image ? (
        <img src={item.image} alt={item.name} />
      ) : (
        <div className="order-product-image-placeholder">
          <Package size={25} />
        </div>
      )}

      <div>
        <h3>{item.name}</h3>

        {item.category && (
          <span>{item.category}</span>
        )}

        <span>Quantity: {item.quantity}</span>

        <strong>
          {formatPrice(item.price)}
        </strong>

        {item.quantity > 1 && (
          <span>
            Item total: {formatPrice(
              item.itemTotal ?? item.price * item.quantity
            )}
          </span>
        )}
      </div>
    </div>
  )

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <main className="orders-page">

      {/* HERO SECTION */}

      <section className="orders-hero">
        <div className="orders-hero-content">
          <span className="orders-eyebrow">
            YOUR ACCOUNT
          </span>

          <h1>My Orders</h1>

          <p>
            Track your purchases, follow deliveries, and explore your
            shopping history.
          </p>

          <div className="orders-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/profile">My Profile</Link>
            <span>/</span>
            <span>Orders</span>
          </div>
        </div>
      </section>

      {/* ORDERS CONTENT */}

      <section className="orders-container">

        {/* HEADING */}

        <div className="orders-heading">
          <div>
            <span className="orders-eyebrow">
              ORDER OVERVIEW
            </span>

            <h2>Your Shopping Activity</h2>

            <p>
              Manage and track your recent purchases.
            </p>
          </div>

          <Link to="/shop" className="orders-shop-button">
            <ShoppingBag size={17} />
            Continue Shopping
          </Link>
        </div>

        {/* STATISTICS */}

        <div className="orders-stats">

          <div className="order-stat-card">
            <div className="order-stat-icon">
              <Package size={22} />
            </div>

            <div>
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>
          </div>

          <div className="order-stat-card">
            <div className="order-stat-icon">
              <Truck size={22} />
            </div>

            <div>
              <span>Active Orders</span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="order-stat-card">
            <div className="order-stat-icon">
              <CheckCircle size={22} />
            </div>

            <div>
              <span>Delivered</span>
              <strong>{deliveredCount}</strong>
            </div>
          </div>

        </div>

        {/* SEARCH AND FILTERS */}

        <div className="orders-toolbar">

          <div className="orders-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={
                  activeFilter === filter ? 'active' : ''
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="orders-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

        </div>

        {/* DYNAMIC ORDER LIST */}

        <div className="orders-list">

          {filteredOrders.length > 0 ? (

            filteredOrders.map((order) => (

              <article className="order-card" key={order.id}>

                {/* ORDER HEADER */}

                <div className="order-card-header">

                  <div>
                    <span className="order-label">
                      ORDER ID
                    </span>

                    <strong>{order.id}</strong>
                  </div>

                  <span
                    className={`order-status status-${order.status.toLowerCase()}`}
                  >
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>

                </div>

                {/* ORDER PRODUCTS */}

                <div className="order-card-body">

                  <div className="order-products">
                    {order.items.map((item, index) =>
                      renderOrderProduct(item, index)
                    )}
                  </div>

                  <div className="order-information">

                    <div>
                      <CalendarDays size={16} />
                      <span>{order.date}</span>
                    </div>

                    <div>
                      <MapPin size={16} />
                      <span>{order.address}</span>
                    </div>

                  </div>

                </div>

                {/* ORDER FOOTER */}

                <div className="order-card-footer">

                  <div>
                    <span>Total Amount</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>

                  <button
                    type="button"
                    className="order-details-button"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye size={17} />
                    View Details
                    <ArrowRight size={16} />
                  </button>

                </div>

              </article>

            ))

          ) : (

            <div className="orders-empty">

              <Package size={42} />

              <h3>
                {orders.length === 0
                  ? 'You have no orders yet'
                  : 'No orders found'}
              </h3>

              <p>
                {orders.length === 0
                  ? 'Your purchased furniture products will appear here after you complete checkout.'
                  : "We couldn't find any orders matching your search."}
              </p>

              {orders.length === 0 ? (

                <Link to="/shop" className="orders-shop-button">
                  <ShoppingBag size={17} />
                  Start Shopping
                </Link>

              ) : (

                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('All Orders')
                    setSearchTerm('')
                  }}
                >
                  Clear Filters
                </button>

              )}

            </div>

          )}

        </div>

      </section>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (

        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="order-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              type="button"
              className="order-modal-close"
              onClick={() => setSelectedOrder(null)}
              aria-label="Close order details"
            >
              ×
            </button>

            <span className="orders-eyebrow">
              ORDER INFORMATION
            </span>

            <h2>Order Details</h2>

            <div className="order-modal-id">
              <span>Order Number</span>
              <strong>{selectedOrder.id}</strong>
            </div>

            <div className="order-modal-status">
              <span>Status</span>

              <strong
                className={`order-status status-${selectedOrder.status.toLowerCase()}`}
              >
                {getStatusIcon(selectedOrder.status)}
                {selectedOrder.status}
              </strong>
            </div>

            {/* ALL PURCHASED PRODUCTS */}

            <div className="order-modal-items">
              {selectedOrder.items.map((item, index) =>
                renderOrderProduct(item, index)
              )}
            </div>

            {/* CUSTOMER AND DELIVERY INFORMATION */}

            <div className="order-modal-info">

              <p>
                <strong>Order Date:</strong>{' '}
                {selectedOrder.date}
              </p>

              {selectedOrder.customerName && (
                <p>
                  <strong>Customer:</strong>{' '}
                  {selectedOrder.customerName}
                </p>
              )}

              {selectedOrder.customerEmail && (
                <p>
                  <strong>Email:</strong>{' '}
                  {selectedOrder.customerEmail}
                </p>
              )}

              {selectedOrder.customerPhone && (
                <p>
                  <strong>Phone:</strong>{' '}
                  {selectedOrder.customerPhone}
                </p>
              )}

              <p>
                <strong>Payment:</strong>{' '}
                {selectedOrder.payment}
              </p>

              {selectedOrder.paymentStatus && (
                <p>
                  <strong>Payment Status:</strong>{' '}
                  {selectedOrder.paymentStatus}
                </p>
              )}

              <p>
                <strong>Delivery Address:</strong>{' '}
                {selectedOrder.address}
              </p>

              {selectedOrder.deliveryInstructions && (
                <p>
                  <strong>Delivery Instructions:</strong>{' '}
                  {selectedOrder.deliveryInstructions}
                </p>
              )}

            </div>

            {/* PRICE SUMMARY */}

            <div className="order-modal-total">

              <span>Total Amount</span>

              <strong>
                {formatPrice(selectedOrder.total)}
              </strong>

            </div>

            <button
              type="button"
              className="order-modal-done"
              onClick={() => setSelectedOrder(null)}
            >
              Close Details
            </button>

          </div>

        </div>

      )}

    </main>
  )
}

export default Orders
