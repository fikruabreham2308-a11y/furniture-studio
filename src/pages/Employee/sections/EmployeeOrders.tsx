
import { useEffect, useMemo, useState } from 'react'
import {
  ShoppingBag,
  Clock,
  CheckCircle,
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
  AlertCircle,
  FileText,
} from 'lucide-react'

import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import './EmployeeOrders.css'

type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

type ReportPriority = 'Low' | 'Medium' | 'High' | 'Critical'

interface OrderItem {
  id: string
  name: string
  image?: string
  category?: string
  price: number
  quantity: number
  itemTotal: number
}

interface Order {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  items: OrderItem[]
  quantity: number
  product: string
  total: number
  date: string
  status: OrderStatus
  address: string
  createdAt: number
}

const statusOptions: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const validStatuses: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

function EmployeeOrders() {
  const { firebaseUser, profile } = useAuth()

  const [orders, setOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // REPORT STATES
  const [reportOpen, setReportOpen] = useState(false)
  const [reportCategory, setReportCategory] = useState('Product Issue')
  const [reportPriority, setReportPriority] =
    useState<ReportPriority>('Medium')
  const [reportDescription, setReportDescription] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)
  const [reportError, setReportError] = useState('')
  const [reportSuccess, setReportSuccess] = useState('')

  // =====================================
  // LOAD INTERNAL ORDERS FROM FIRESTORE
  // =====================================

  useEffect(() => {
    if (!firebaseUser) {
      setOrders([])
      setIsLoading(false)
      setLoadError('Please log in again to view orders.')
      return
    }

    setIsLoading(true)
    setLoadError('')

    const ordersRef = collection(db, 'internalOrders')

    const unsubscribe = onSnapshot(
      ordersRef,
      (snapshot) => {
        const loadedOrders: Order[] = snapshot.docs.map((document) => {
          const data = document.data()

          const items: OrderItem[] = Array.isArray(data.items)
            ? data.items.map((item: Record<string, unknown>) => ({
                id: String(item.id ?? ''),
                name: String(item.name ?? 'Unnamed Product'),
                image: item.image ? String(item.image) : '',
                category: item.category ? String(item.category) : '',
                price: Number(item.price ?? 0),
                quantity: Number(item.quantity ?? 0),
                itemTotal: Number(item.itemTotal ?? 0),
              }))
            : []

          const totalQuantity = items.reduce(
            (sum, item) => sum + item.quantity,
            0
          )

          const productNames = items
            .map((item) => item.name)
            .filter(Boolean)
            .join(', ')

          const createdAtDate = data.createdAt?.toDate?.()

          const createdAt = createdAtDate
            ? createdAtDate.getTime()
            : 0

          const formattedDate =
            createdAtDate && !Number.isNaN(createdAt)
              ? createdAtDate.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : String(data.date ?? 'Date unavailable')

          const status = validStatuses.includes(data.status)
            ? data.status
            : 'Pending'

          return {
            // Prefer the stored order ID; fall back to Firestore document ID.
            id: String(data.id ?? document.id),

            customerName: String(
              data.customerName ?? 'Unknown Customer'
            ),

            customerEmail: String(data.customerEmail ?? ''),
            customerPhone: String(data.customerPhone ?? ''),

            items,
            quantity: totalQuantity,
            product: productNames || 'No products',

            total: Number(data.total ?? 0),

            date: formattedDate,

            status,

            address: String(
              data.address ?? 'Address unavailable'
            ),

            createdAt,
          }
        })

        // Sort using the real creation timestamp.
        loadedOrders.sort((a, b) => b.createdAt - a.createdAt)

        setOrders(loadedOrders)
        setIsLoading(false)
        setLoadError('')
      },
      (error) => {
        console.error('Loading employee orders failed:', error)

        setLoadError(
          'Unable to load orders. Please check your Firestore security rules.'
        )

        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser])

  // =====================================
  // SELECTED ORDER
  // =====================================

  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) ?? null

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.toLowerCase().trim()

      const matchesSearch =
        order.id.toLowerCase().includes(search) ||
        order.customerName.toLowerCase().includes(search) ||
        order.customerEmail.toLowerCase().includes(search) ||
        order.product.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, statusFilter])

  // =====================================
  // ORDER STATISTICS
  // =====================================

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

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  // =====================================
  // OPEN ORDER DETAILS
  // =====================================

  const openOrderDetails = (orderId: string) => {
    setSelectedOrderId(orderId)
    setReportOpen(false)
    setReportError('')
    setReportSuccess('')
    setReportDescription('')
    setReportCategory('Product Issue')
    setReportPriority('Medium')
  }

  // =====================================
  // SUBMIT EMPLOYEE ORDER REPORT
  // =====================================

  const handleSubmitReport = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!firebaseUser || !selectedOrder || isSubmittingReport) {
      return
    }

    if (!reportDescription.trim()) {
      setReportError('Please describe the issue before submitting.')
      return
    }

    setIsSubmittingReport(true)
    setReportError('')
    setReportSuccess('')

    try {
      const employeeName =
        profile?.fullName ||
        firebaseUser.email ||
        'Employee'

      await addDoc(collection(db, 'orderReports'), {
        orderId: selectedOrder.id,

        employeeId: firebaseUser.uid,
        employeeName,

        category: reportCategory,
        description: reportDescription.trim(),
        priority: reportPriority,

        status: 'Open',
        adminResponse: '',

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      setReportSuccess(
        'Your report has been submitted successfully to Admin.'
      )

      setReportDescription('')
      setReportOpen(false)
    } catch (error) {
      console.error('Submitting employee report failed:', error)

      setReportError(
        'Unable to submit your report. Please check your Firestore security rules.'
      )
    } finally {
      setIsSubmittingReport(false)
    }
  }

  // =====================================
  // CURRENT DATE
  // =====================================

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  // =====================================
  // RENDER
  // =====================================

  return (
    <section className="employee-orders-section">

      {/* HEADING */}
      <div className="employee-orders-heading">
        <div>
          <span className="employee-orders-eyebrow">
            WORKSPACE / ORDER MANAGEMENT
          </span>

          <h1>Order Management</h1>

          <p>
            Review internal customer orders and monitor their fulfillment progress.
          </p>
        </div>

        <div className="employee-orders-date">
          <CalendarDays size={17} />
          <span>{currentDate}</span>
        </div>
      </div>

      {/* STATISTICS */}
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

      {/* ORDERS PANEL */}
      <div className="employee-orders-panel">

        <div className="employee-orders-panel-heading">
          <div>
            <h2>Internal Customer Orders</h2>
            <p>
              View Furniture Studio orders and their current official status.
            </p>
          </div>

          <span className="employee-orders-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        {/* SEARCH AND FILTER */}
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

        {/* LOADING */}
        {isLoading && (
          <div className="employee-orders-empty">
            <Clock size={35} />
            <h3>Loading orders...</h3>
            <p>Connecting to your order records.</p>
          </div>
        )}

        {/* ERROR */}
        {!isLoading && loadError && (
          <div className="employee-orders-empty" role="alert">
            <AlertCircle size={35} />
            <h3>Unable to load orders</h3>
            <p>{loadError}</p>
          </div>
        )}

        {/* ORDERS TABLE */}
        {!isLoading && !loadError && (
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
                          {order.customerName.charAt(0)}
                        </div>

                        <div>
                          <strong>{order.customerName}</strong>
                          <span>{order.customerEmail}</span>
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
                        onClick={() => openOrderDetails(order.id)}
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
                <p>
                  {orders.length === 0
                    ? 'No internal orders have been received yet.'
                    : 'Try changing your search or status filter.'}
                </p>
              </div>
            )}

          </div>
        )}

      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="employee-order-modal-overlay"
          onClick={() => setSelectedOrderId(null)}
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
                onClick={() => setSelectedOrderId(null)}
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
                  <strong>{selectedOrder.customerName}</strong>
                </div>
              </div>

              <div className="employee-order-detail-row">
                <div className="employee-order-detail-icon">
                  <Phone size={18} />
                </div>

                <div>
                  <span>Phone</span>
                  <strong>{selectedOrder.customerPhone}</strong>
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
                  <span>Products and Quantities</span>

                  <div className="employee-order-products-list">
                    {selectedOrder.items.map((item, index) => (
                      <strong key={`${item.id}-${index}`}>
                        {item.name} × {item.quantity}
                      </strong>
                    ))}
                  </div>
                </div>
              </div>

              <div className="employee-order-total-row">
                <span>Order Total</span>
                <strong>
                  {formatCurrency(selectedOrder.total)}
                </strong>
              </div>

              {/* READ-ONLY OFFICIAL STATUS */}
              <div className="employee-order-status-control">
                <label>Official Order Status</label>

                <span
                  className={`employee-order-status ${selectedOrder.status.toLowerCase()}`}
                >
                  <span />
                  {selectedOrder.status}
                </span>

                <small>
                  Only Admin can change the official order status.
                </small>
              </div>

              {/* REPORT SUCCESS */}
              {reportSuccess && (
                <div className="employee-order-report-success" role="status">
                  <CheckCircle size={18} />
                  <span>{reportSuccess}</span>
                </div>
              )}

              {/* REPORT ERROR */}
              {reportError && (
                <div className="employee-order-report-error" role="alert">
                  <AlertCircle size={18} />
                  <span>{reportError}</span>
                </div>
              )}

              {/* REPORT ISSUE BUTTON */}
              {!reportOpen && (
                <button
                  type="button"
                  className="employee-order-report-button"
                  onClick={() => {
                    setReportOpen(true)
                    setReportError('')
                    setReportSuccess('')
                  }}
                >
                  <FileText size={18} />
                  Report an Issue
                </button>
              )}

              {/* REPORT FORM */}
              {reportOpen && (
                <form
                  className="employee-order-report-form"
                  onSubmit={handleSubmitReport}
                >
                  <h3>Report Order Issue</h3>

                  <div className="employee-order-report-field">
                    <label htmlFor="reportCategory">
                      Issue Category
                    </label>

                    <select
                      id="reportCategory"
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value)}
                    >
                      <option value="Product Issue">Product Issue</option>
                      <option value="Delivery Issue">Delivery Issue</option>
                      <option value="Customer Issue">Customer Issue</option>
                      <option value="Order Information">Order Information</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="employee-order-report-field">
                    <label htmlFor="reportPriority">
                      Priority
                    </label>

                    <select
                      id="reportPriority"
                      value={reportPriority}
                      onChange={(e) =>
                        setReportPriority(e.target.value as ReportPriority)
                      }
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div className="employee-order-report-field">
                    <label htmlFor="reportDescription">
                      Describe the Issue
                    </label>

                    <textarea
                      id="reportDescription"
                      value={reportDescription}
                      onChange={(e) => setReportDescription(e.target.value)}
                      placeholder="Explain the problem with this order..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="employee-order-report-actions">
                    <button
                      type="button"
                      className="employee-order-report-cancel"
                      onClick={() => {
                        setReportOpen(false)
                        setReportError('')
                      }}
                      disabled={isSubmittingReport}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="employee-order-report-submit"
                      disabled={isSubmittingReport}
                    >
                      {isSubmittingReport
                        ? 'Submitting...'
                        : 'Submit Report'}
                    </button>
                  </div>
                </form>
              )}

            </div>

            <div className="employee-order-modal-footer">
              <button
                onClick={() => setSelectedOrderId(null)}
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
