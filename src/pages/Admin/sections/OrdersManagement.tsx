
import { useEffect, useMemo, useState } from 'react'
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

import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import './OrdersManagement.css'

type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

type PaymentStatus =
  | 'Paid'
  | 'Pending'
  | 'Failed'
  | 'Refunded'
  | 'Not Processed'

interface OrderItem {
  name: string
  quantity: number
  price: number
}

interface Order {
  id: string
  firestoreId: string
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

interface DeliveryAssignment {
  id: string
  orderId: string
  deliveryAgentName: string
  deliveryAgentPhone: string
  status: string
  productName: string
  sourceType: string
}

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
  'Not Processed',
]

type OrderFilter = 'All' | OrderStatus

const validOrderStatuses: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const validPaymentStatuses: PaymentStatus[] = [
  'Paid',
  'Pending',
  'Failed',
  'Refunded',
  'Not Processed',
]

function mapFirestoreOrder(
  documentId: string,
  data: Record<string, any>,
): Order {
  const rawItems = Array.isArray(data.items) ? data.items : []

  const items: OrderItem[] = rawItems.map((item: any) => ({
    name: String(item.name ?? 'Furniture Product'),
    quantity: Math.max(1, Number(item.quantity) || 1),
    price: Number(item.price) || 0,
  }))

  return {
    id: String(data.id ?? documentId),
    firestoreId: documentId,
    customer: String(data.customerName ?? 'Customer'),
    email: String(data.customerEmail ?? ''),
    phone: String(data.customerPhone ?? ''),
    address: String(data.address ?? 'Address not provided'),
    date: String(data.date ?? 'Date unavailable'),
    items,
    total: Number(data.total) || 0,
    paymentMethod: String(data.payment ?? 'Not specified'),
    paymentStatus: validPaymentStatuses.includes(data.paymentStatus)
      ? data.paymentStatus
      : 'Not Processed',
    status: validOrderStatuses.includes(data.status)
      ? data.status
      : 'Processing',
  }
}

function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([])
  const [deliveryAssignments, setDeliveryAssignments] = useState<
    DeliveryAssignment[]
  >([])

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<OrderFilter>('All')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  // Load all customer orders from Firestore in real time.
  useEffect(() => {
    const ordersRef = collection(db, 'orders')

    const unsubscribe = onSnapshot(
      ordersRef,
      (snapshot) => {
        const loadedOrders = snapshot.docs.map((orderDocument) =>
          mapFirestoreOrder(
            orderDocument.id,
            orderDocument.data() as Record<string, any>,
          ),
        )

        // Show the newest orders first.
        loadedOrders.sort((a, b) => {
          const aDate = snapshot.docs.find(
            (document) => document.id === a.firestoreId,
          )?.data().createdAt

          const bDate = snapshot.docs.find(
            (document) => document.id === b.firestoreId,
          )?.data().createdAt

          const aTime =
            typeof aDate?.toMillis === 'function'
              ? aDate.toMillis()
              : 0

          const bTime =
            typeof bDate?.toMillis === 'function'
              ? bDate.toMillis()
              : 0

          return bTime - aTime
        })

        setOrders(loadedOrders)

        // Keep the open order modal synchronized with Firestore.
        setSelectedOrder((current) => {
          if (!current) return null

          return (
            loadedOrders.find(
              (order) => order.firestoreId === current.firestoreId,
            ) ?? null
          )
        })

        setLoading(false)
        setLoadError('')
      },
      (error) => {
        console.error('Error loading customer orders:', error)
        setLoadError(
          'Unable to load orders. Please check your connection and permissions.',
        )
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  // Listen to delivery assignments in real time.
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'deliveryAssignments'),
      (snapshot) => {
        const assignments: DeliveryAssignment[] = snapshot.docs.map(
          (assignmentDocument) => {
            const data = assignmentDocument.data()

            return {
              id: assignmentDocument.id,
              orderId: String(data.orderId ?? ''),
              deliveryAgentName: String(
                data.deliveryAgentName ?? 'Not assigned',
              ),
              deliveryAgentPhone: String(
                data.deliveryAgentPhone ?? '',
              ),
              status: String(data.status ?? 'Assigned'),
              productName: String(
                data.productName ?? 'Furniture Product',
              ),
              sourceType: String(data.sourceType ?? ''),
            }
          },
        )

        setDeliveryAssignments(assignments)
      },
      (error) => {
        console.error('Error loading delivery assignments:', error)
        setLoadError('Unable to load delivery progress.')
      },
    )

    return () => unsubscribe()
  }, [])

  // Get assignments belonging to a particular customer order.
  const getOrderAssignments = (orderId: string) => {
    return deliveryAssignments.filter(
      (assignment) => assignment.orderId === orderId,
    )
  }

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

      const matchesSearch = searchContent.includes(
        searchTerm.toLowerCase(),
      )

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

  // Save order changes and synchronize internal and seller orders.
const updateOrder = async (
  orderId: string,
  changes: Partial<Pick<Order, 'status' | 'paymentStatus'>>,
  sellerOrderId?: string,
) => {
  try {
    const orderRef = doc(db, 'orders', orderId)

    // Payment status changes affect only the main customer order.
    if (!changes.status) {
      await updateDoc(orderRef, {
        ...changes,
        updatedAt: serverTimestamp(),
      })

      setLoadError('')
      return
    }

    // Find the corresponding internal order.
    const internalOrderRef = doc(db, 'internalOrders', orderId)
    const internalOrderSnapshot = await getDoc(internalOrderRef)

    // Find seller orders belonging to this customer order.
    let sellerOrdersSnapshot = null

    if (sellerOrderId) {
      const sellerOrdersQuery = query(
        collection(db, 'sellerOrders'),
        where('orderId', '==', sellerOrderId),
      )

      sellerOrdersSnapshot = await getDocs(sellerOrdersQuery)
    }

    // Update all related documents together.
    const batch = writeBatch(db)

    // Update the main customer order.
    batch.update(orderRef, {
      ...changes,
      updatedAt: serverTimestamp(),
    })

    // Update the internal order if one exists.
    if (internalOrderSnapshot.exists()) {
      batch.update(internalOrderRef, {
        status: changes.status,
        updatedAt: serverTimestamp(),
      })
    }

    // Update all associated seller orders.
    sellerOrdersSnapshot?.docs.forEach((sellerOrder) => {
      batch.update(sellerOrder.ref, {
        status: changes.status,
        updatedAt: serverTimestamp(),
      })
    })

    // Commit all changes together.
    await batch.commit()

    setLoadError('')
  } catch (error) {
    console.error('Error updating order:', error)

    setLoadError(
      'Unable to update this order. Please check your permissions and try again.',
    )
  }
}
  const cancelOrder = (order: Order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.id}?`,
    )

    if (!confirmed) return

    void updateOrder(
      order.firestoreId,
      { status: 'Cancelled' },
      order.id,
    )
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

        {loadError && (
          <p role="alert">{loadError}</p>
        )}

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
                <th>Delivery Progress</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="orders-empty">
                    Loading customer orders...
                  </td>
                </tr>
              )}

              {!loading && filteredOrders.map((order) => {
                const assignments = getOrderAssignments(order.id)

                return (
                  <tr key={order.firestoreId}>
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

                    {/* Delivery assignment status */}
                    <td>
                      {assignments.length === 0 ? (
                        <span className="admin-delivery-unassigned">
                          Not assigned
                        </span>
                      ) : (
                        <div className="admin-delivery-progress">
                          {assignments.map((assignment) => (
                            <div key={assignment.id}>
                              <strong>{assignment.status}</strong>
                              <small>
                                {assignment.deliveryAgentName}
                              </small>
                            </div>
                          ))}
                        </div>
                      )}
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
                                  void updateOrder(
                                    order.firestoreId,
                                    { status: nextStatus },
                                    order.id,
                                  )
                                }
                              }}
                            >
                              <Truck size={17} />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                )
              })}

              {!loading && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="orders-empty">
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
                    void updateOrder(selectedOrder.firestoreId, {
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
                    void updateOrder(
                      selectedOrder.firestoreId,
                      {
                        status: event.target.value as OrderStatus,
                      },
                      selectedOrder.id,
                    )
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

            {/* Delivery agent progress */}
            <div className="order-detail-section order-detail-delivery">
              <h4>Delivery Agent Progress</h4>

              {getOrderAssignments(selectedOrder.id).length === 0 ? (
                <p>No delivery agent has been assigned yet.</p>
              ) : (
                getOrderAssignments(selectedOrder.id).map((assignment) => (
                  <div
                    className="order-detail-line"
                    key={assignment.id}
                  >
                    <span>
                      <Truck size={17} />
                      {assignment.productName}
                    </span>

                    <div className="order-delivery-agent-info">
                      <strong>{assignment.deliveryAgentName}</strong>

                      {assignment.deliveryAgentPhone && (
                        <p>{assignment.deliveryAgentPhone}</p>
                      )}

                      <strong className="order-delivery-agent-status">
                        {assignment.status}
                      </strong>
                    </div>
                  </div>
                ))
              )}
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
