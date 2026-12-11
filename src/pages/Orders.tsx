
import { useEffect, useState } from 'react'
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

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore'

import { db } from '../config/firebase'
import { useAuth } from '../context/AuthContext'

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
  createdAt?: unknown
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
// ORDER STATUS VALIDATION
// ========================================

const validStatuses: OrderStatus[] = [
  'Delivered',
  'Processing',
  'Shipped',
  'Pending',
  'Cancelled',
]

function getValidStatus(status: unknown): OrderStatus {
  return validStatuses.includes(status as OrderStatus)
    ? (status as OrderStatus)
    : 'Processing'
}

// ========================================
// FIRESTORE ORDER CONVERSION
// ========================================

function convertFirestoreOrder(
  documentId: string,
  data: Record<string, any>
): Order {
  const items: OrderItem[] = Array.isArray(data.items)
    ? data.items.map((item: any, index: number) => ({
        id: Number(item.id) || index,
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
    id: String(data.id || documentId),
    date: data.date || 'Date unavailable',
    createdAt: data.createdAt,
    status: getValidStatus(data.status),
    subtotal: Number(data.subtotal) || 0,
    deliveryFee: Number(data.deliveryFee) || 0,
    total: Number(data.total) || 0,
    payment: data.payment || 'Not specified',
    paymentStatus: data.paymentStatus || 'Pending',
    customerName: data.customerName || '',
    customerEmail: data.customerEmail || '',
    customerPhone: data.customerPhone || '',
    address: data.address || 'Address not provided',
    deliveryInstructions: data.deliveryInstructions || '',
    items,
  }
}

// ========================================
// ORDER SORTING
// ========================================

function getOrderTime(createdAt: unknown): number {
  if (
    createdAt &&
    typeof createdAt === 'object' &&
    'toMillis' in createdAt &&
    typeof createdAt.toMillis === 'function'
  ) {
    return createdAt.toMillis()
  }

  if (typeof createdAt === 'string') {
    return Date.parse(createdAt) || 0
  }

  return 0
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
  const { firebaseUser } = useAuth()

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [activeFilter, setActiveFilter] =
    useState<Filter>('All Orders')

  const [searchTerm, setSearchTerm] = useState('')

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null)

  // ========================================
  // LOAD CUSTOMER ORDERS FROM FIRESTORE
  // ========================================

  useEffect(() => {
    let isMounted = true

    const loadOrders = async () => {
      if (!firebaseUser) {
        if (isMounted) {
          setOrders([])
          setLoading(false)
        }

        return
      }

      try {
        setLoading(true)
        setLoadError('')

        const ordersQuery = query(
          collection(db, 'orders'),
          where('customerId', '==', firebaseUser.uid)
        )

        const snapshot = await getDocs(ordersQuery)

        const customerOrders: Order[] = snapshot.docs.map(
          (orderDocument) =>
            convertFirestoreOrder(
              orderDocument.id,
              orderDocument.data()
            )
        )

        customerOrders.sort(
          (a, b) =>
            getOrderTime(b.createdAt) -
            getOrderTime(a.createdAt)
        )

        if (isMounted) {
          setOrders(customerOrders)
        }
      } catch (error) {
        console.error(
          'Unable to load customer orders from Firestore:',
          error
        )

        if (isMounted) {
          setLoadError(
            'Unable to load your orders. Please check your internet connection and try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      isMounted = false
    }
  }, [firebaseUser])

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

  const renderOrderProduct = (
    item: OrderItem,
    index: number
  ) => (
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

          {loading ? (

            <div className="orders-empty">
              <Package size={42} />
              <h3>Loading your orders...</h3>
              <p>Please wait while we retrieve your orders.</p>
            </div>

          ) : loadError ? (

            <div className="orders-empty">
              <XCircle size={42} />
              <h3>Unable to Load Orders</h3>
              <p>{loadError}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>

          ) : filteredOrders.length > 0 ? (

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
