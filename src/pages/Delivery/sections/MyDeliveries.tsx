
import { useEffect, useMemo, useState } from 'react'

import {
  Search,
  Package,
  Truck,
  Clock,
  CheckCircle2,
  CalendarDays,
  Eye,
  Phone,
  ArrowRight,
  Filter,
  X,
  ClipboardList,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import './MyDeliveries.css'
import DeliveryStatCard from '../components/DeliveryStatCard'

import type {
  DeliveryStatus,
  DeliveryTableRow,
} from '../components/DeliveryTable'

type DeliveryAssignment = DeliveryTableRow & {
  sellerName: string
  sellerType: 'External Seller' | 'Furniture Studio'
  itemSummary: string
}

const validStatuses: DeliveryStatus[] = [
  'Assigned',
  'Accepted',
  'Pending',
  'Ready for Pickup',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
  'Cancelled',
]

const getDeliveryStatus = (value: unknown): DeliveryStatus => {
  if (
    typeof value === 'string' &&
    validStatuses.includes(value as DeliveryStatus)
  ) {
    return value as DeliveryStatus
  }

  return 'Assigned'
}

const formatDeliveryDate = (value: unknown): string => {
  if (value instanceof Date) {
    return value.toLocaleDateString()
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().toLocaleDateString()
  }

  if (typeof value === 'string' && value.trim()) {
    return value
  }

  return 'Date not available'
}

function MyDeliveries() {
  const { firebaseUser } = useAuth()

  const [assignments, setAssignments] =
    useState<DeliveryAssignment[]>([])

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const [selectedDelivery, setSelectedDelivery] =
    useState<DeliveryAssignment | null>(null)

  const [showDetails, setShowDetails] = useState(false)

  // =====================================
  // LOAD ASSIGNMENTS FROM FIRESTORE
  // =====================================

  useEffect(() => {
    if (!firebaseUser) {
      setAssignments([])
      setLoading(false)
      return
    }

    setLoading(true)
    setErrorMessage('')

    const assignmentsQuery = query(
      collection(db, 'deliveryAssignments'),
      where('deliveryAgentId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const firestoreAssignments: DeliveryAssignment[] =
          snapshot.docs.map((assignmentDoc) => {
            const data = assignmentDoc.data()

            const amountValue = data.deliveryFee ?? data.amount

            return {
              id: assignmentDoc.id,

              orderId: String(data.orderId ?? 'Order'),

              customer: String(
                data.customer ?? data.customerName ?? 'Customer'
              ),

              customerPhone: String(data.customerPhone ?? ''),

              sellerName: String(
                data.sellerName ?? 'Seller'
              ),

              sellerType:
                data.sellerType === 'Furniture Studio'
                  ? 'Furniture Studio'
                  : 'External Seller',

              itemSummary: String(
                data.itemSummary ??
                  `${data.productName ?? 'Product'} × ${data.quantity ?? 1}`
              ),

              pickupLocation: String(
                data.pickupLocation ?? 'Not specified'
              ),

              destination: String(
                data.destination ?? 'Not specified'
              ),

              date: formatDeliveryDate(data.date),

              amount:
                typeof amountValue === 'number'
                  ? `ETB ${amountValue.toLocaleString()}`
                  : typeof amountValue === 'string'
                    ? amountValue
                    : 'Not specified',

              status: getDeliveryStatus(data.status),
            }
          })

        setAssignments(firestoreAssignments)
        setLoading(false)
        setErrorMessage('')
      },
      (error) => {
        console.error(
          'Failed to load delivery assignments:',
          error
        )

        setErrorMessage(
          'Unable to load your deliveries. Please refresh or contact the administrator.'
        )

        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser])

  // =====================================
  // KEEP OPEN DETAILS UPDATED
  // =====================================

  useEffect(() => {
    if (!selectedDelivery) return

    const updatedDelivery = assignments.find(
      (item) => item.id === selectedDelivery.id
    )

    if (updatedDelivery) {
      setSelectedDelivery(updatedDelivery)
    }
  }, [assignments, selectedDelivery?.id])

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredAssignments = useMemo(() => {
    return assignments.filter((delivery) => {
      const matchesSearch = [
        delivery.orderId,
        delivery.customer,
        delivery.sellerName,
        delivery.destination,
        delivery.pickupLocation,
        delivery.itemSummary,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesFilter =
        activeFilter === 'All' ||
        delivery.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [assignments, searchTerm, activeFilter])

  // =====================================
  // DELIVERY STATISTICS
  // =====================================

  const assignedCount = assignments.filter(
    (item) => item.status === 'Assigned'
  ).length

  const activeCount = assignments.filter((item) =>
    ['Accepted', 'Picked Up', 'In Transit', 'Arrived'].includes(
      item.status
    )
  ).length

  const completedCount = assignments.filter(
    (item) => item.status === 'Delivered'
  ).length

  const pendingCount = assignments.filter(
    (item) => item.status === 'Pending'
  ).length

  // =====================================
  // UPDATE STATUS IN FIRESTORE
  // =====================================

  const updateStatus = async (
    delivery: DeliveryAssignment,
    nextStatus: DeliveryStatus
  ) => {
    if (!firebaseUser) {
      setErrorMessage('Please log in to update delivery status.')
      return
    }

    if (updatingId) return

    setUpdatingId(delivery.id)
    setErrorMessage('')

    try {
      const assignmentRef = doc(
        db,
        'deliveryAssignments',
        delivery.id
      )

      await updateDoc(assignmentRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      })

      // The Firestore listener automatically updates the UI.
    } catch (error) {
      console.error('Failed to update delivery status:', error)

      setErrorMessage(
        'Could not update delivery status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // =====================================
  // ACCEPT ASSIGNMENT
  // =====================================

  const acceptAssignment = (delivery: DeliveryAssignment) => {
    if (delivery.status !== 'Assigned') return

    void updateStatus(delivery, 'Accepted')
  }

  // =====================================
  // ADVANCE DELIVERY STATUS
  // =====================================

  const advanceDelivery = (delivery: DeliveryAssignment) => {
    const nextStatus: Partial<
      Record<DeliveryStatus, DeliveryStatus>
    > = {
      Accepted: 'Picked Up',
      'Picked Up': 'In Transit',
      'In Transit': 'Arrived',
      Arrived: 'Delivered',
    }

    const next = nextStatus[delivery.status]

    if (next) {
      void updateStatus(delivery, next)
    }
  }

  // =====================================
  // DETAILS MODAL
  // =====================================

  const openDetails = (delivery: DeliveryAssignment) => {
    setSelectedDelivery(delivery)
    setShowDetails(true)
  }

  const closeDetails = () => {
    setShowDetails(false)
    setSelectedDelivery(null)
  }

  // =====================================
  // CALL CUSTOMER
  // =====================================

  const handleCallCustomer = (phone?: string) => {
    if (phone) {
      window.location.href = `tel:${phone}`
    }
  }

  // =====================================
  // STATUS STYLING
  // =====================================

  const getStatusClass = (status: DeliveryStatus) => {
    switch (status) {
      case 'Delivered':
        return 'delivered'

      case 'Picked Up':
      case 'In Transit':
        return 'in-transit'

      case 'Accepted':
      case 'Arrived':
        return 'accepted'

      case 'Failed':
        return 'failed'

      case 'Cancelled':
        return 'cancelled'

      default:
        return 'pending'
    }
  }

  // =====================================
  // NEXT ACTION LABEL
  // =====================================

  const getNextActionLabel = (status: DeliveryStatus) => {
    switch (status) {
      case 'Assigned':
        return 'Accept Assignment'

      case 'Accepted':
        return 'Confirm Pickup'

      case 'Picked Up':
        return 'Start Delivery'

      case 'In Transit':
        return 'Mark Arrived'

      case 'Arrived':
        return 'Confirm Delivered'

      default:
        return null
    }
  }

  // =====================================
  // PRIMARY ACTION
  // =====================================

  const handlePrimaryAction = (delivery: DeliveryAssignment) => {
    if (delivery.status === 'Assigned') {
      acceptAssignment(delivery)
    } else {
      advanceDelivery(delivery)
    }
  }

  // =====================================
  // PAGE UI
  // =====================================

  return (
    <div className="my-deliveries-page">
      {/* PAGE HEADER */}

      <div className="my-deliveries-header">
        <div>
          <span className="my-deliveries-eyebrow">
            DELIVERY WORKSPACE
          </span>

          <h2>My Deliveries</h2>

          <p>
            Manage your assigned orders, seller pickups, and customer deliveries.
          </p>
        </div>

        <div className="my-deliveries-header-icon">
          <Truck size={27} />
        </div>
      </div>

      {/* STATISTICS */}

      <div className="my-deliveries-stats">
        <DeliveryStatCard
          title="Assigned Deliveries"
          value={assignedCount}
          icon={Package}
          variant="green"
          description="Waiting for acceptance"
        />

        <DeliveryStatCard
          title="Active Deliveries"
          value={activeCount}
          icon={Truck}
          variant="blue"
          description="Currently being handled"
        />

        <DeliveryStatCard
          title="Pending Deliveries"
          value={pendingCount}
          icon={Clock}
          variant="gold"
          description="Awaiting assignment action"
        />

        <DeliveryStatCard
          title="Completed Deliveries"
          value={completedCount}
          icon={CheckCircle2}
          variant="purple"
          description="Successfully delivered"
        />
      </div>

      {/* DELIVERY LIST */}

      <section className="my-deliveries-container">
        <div className="my-deliveries-section-heading">
          <div>
            <h3>Delivery Assignments</h3>
            <p>Orders assigned to your delivery account.</p>
          </div>

          <span className="my-deliveries-total">
            {filteredAssignments.length} Records
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="my-deliveries-toolbar">
          <div className="my-deliveries-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search order, customer, seller or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="my-deliveries-filter">
            <Filter size={16} />

            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Assigned">Assigned</option>
              <option value="Accepted">Accepted</option>
              <option value="Pending">Pending</option>
              <option value="Picked Up">Picked Up</option>
              <option value="In Transit">In Transit</option>
              <option value="Arrived">Arrived</option>
              <option value="Delivered">Delivered</option>
              <option value="Failed">Failed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* FIRESTORE FEEDBACK */}

        {errorMessage && (
          <div className="my-deliveries-empty" role="alert">
            <p>{errorMessage}</p>
          </div>
        )}

        {/* DELIVERY CARDS */}

        <div className="my-deliveries-list">
          {loading ? (
            <div className="my-deliveries-empty">
              <Clock size={35} />
              <h3>Loading Deliveries...</h3>
              <p>Retrieving your assigned orders.</p>
            </div>
          ) : filteredAssignments.length > 0 ? (
            filteredAssignments.map((delivery) => {
              const actionLabel = getNextActionLabel(delivery.status)

              return (
                <article
                  className="my-delivery-card"
                  key={delivery.id}
                >
                  <div className="my-delivery-card-top">
                    <div className="my-delivery-order">
                      <div className="my-delivery-order-icon">
                        <Package size={19} />
                      </div>

                      <div>
                        <strong>{delivery.orderId}</strong>
                        <span>{delivery.id}</span>
                      </div>
                    </div>

                    <span
                      className={`my-delivery-status ${getStatusClass(
                        delivery.status
                      )}`}
                    >
                      <span />
                      {delivery.status}
                    </span>
                  </div>

                  <div className="my-delivery-seller">
                    <div>
                      <span>Pickup From</span>
                      <strong>{delivery.sellerName}</strong>
                    </div>

                    <span
                      className={`my-delivery-seller-type ${
                        delivery.sellerType === 'Furniture Studio'
                          ? 'platform'
                          : 'external'
                      }`}
                    >
                      {delivery.sellerType}
                    </span>
                  </div>

                  <div className="my-delivery-product">
                    <Package size={14} />
                    <span>{delivery.itemSummary}</span>
                  </div>

                  <div className="my-delivery-route">
                    <div className="my-delivery-route-point">
                      <span className="route-dot pickup-dot" />

                      <div>
                        <small>SELLER PICKUP</small>
                        <strong>{delivery.pickupLocation}</strong>
                      </div>
                    </div>

                    <div className="my-delivery-route-line">
                      <ArrowRight size={15} />
                    </div>

                    <div className="my-delivery-route-point">
                      <span className="route-dot destination-dot" />

                      <div>
                        <small>CUSTOMER DESTINATION</small>
                        <strong>{delivery.destination}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="my-delivery-card-footer">
                    <div className="my-delivery-customer">
                      <span>Customer</span>
                      <strong>{delivery.customer}</strong>
                    </div>

                    <div className="my-delivery-date">
                      <CalendarDays size={14} />
                      <span>{delivery.date}</span>
                    </div>

                    <div className="my-delivery-fee">
                      <span>Delivery Fee</span>
                      <strong>{delivery.amount}</strong>
                    </div>
                  </div>

                  <div className="my-delivery-card-actions">
                    <button
                      type="button"
                      className="my-delivery-view-btn"
                      onClick={() => openDetails(delivery)}
                    >
                      <Eye size={15} />
                      View Details
                    </button>

                    {delivery.customerPhone && (
                      <button
                        type="button"
                        className="my-delivery-call-btn"
                        onClick={() =>
                          handleCallCustomer(delivery.customerPhone)
                        }
                      >
                        <Phone size={15} />
                        Call Customer
                      </button>
                    )}

                    {actionLabel && (
                      <button
                        type="button"
                        className="my-delivery-primary-btn"
                        disabled={updatingId === delivery.id}
                        onClick={() => handlePrimaryAction(delivery)}
                      >
                        {updatingId === delivery.id
                          ? 'Updating...'
                          : actionLabel}

                        <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                </article>
              )
            })
          ) : (
            <div className="my-deliveries-empty">
              <ClipboardList size={40} />

              <h3>
                {assignments.length === 0
                  ? 'No Assigned Deliveries'
                  : 'No Deliveries Found'}
              </h3>

              <p>
                {assignments.length === 0
                  ? 'New orders will appear here when the administrator assigns them to your account.'
                  : 'Try changing your search or status filter.'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* DELIVERY DETAILS MODAL */}

      {showDetails && selectedDelivery && (
        <div
          className="my-delivery-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="my-delivery-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="my-delivery-modal-header">
              <div>
                <span>DELIVERY DETAILS</span>
                <h3>{selectedDelivery.orderId}</h3>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="my-delivery-modal-content">
              <div className="my-delivery-modal-status">
                <span>Current Status</span>

                <strong
                  className={`my-delivery-status ${getStatusClass(
                    selectedDelivery.status
                  )}`}
                >
                  <span />
                  {selectedDelivery.status}
                </strong>
              </div>

              <div className="my-delivery-detail-group">
                <h4>Seller Information</h4>

                <div className="my-delivery-detail-row">
                  <span>Seller Name</span>
                  <strong>{selectedDelivery.sellerName}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Seller Type</span>
                  <strong>{selectedDelivery.sellerType}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Pickup Location</span>
                  <strong>{selectedDelivery.pickupLocation}</strong>
                </div>
              </div>

              <div className="my-delivery-detail-group">
                <h4>Customer Information</h4>

                <div className="my-delivery-detail-row">
                  <span>Customer Name</span>
                  <strong>{selectedDelivery.customer}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Phone Number</span>
                  <strong>
                    {selectedDelivery.customerPhone || 'Not available'}
                  </strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Destination</span>
                  <strong>{selectedDelivery.destination}</strong>
                </div>
              </div>

              <div className="my-delivery-detail-group">
                <h4>Order Information</h4>

                <div className="my-delivery-detail-row">
                  <span>Delivery ID</span>
                  <strong>{selectedDelivery.id}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Products</span>
                  <strong>{selectedDelivery.itemSummary}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Delivery Date</span>
                  <strong>{selectedDelivery.date}</strong>
                </div>

                <div className="my-delivery-detail-row">
                  <span>Delivery Fee</span>
                  <strong>{selectedDelivery.amount}</strong>
                </div>
              </div>
            </div>

            <div className="my-delivery-modal-footer">
              <button
                type="button"
                className="my-delivery-modal-close"
                onClick={closeDetails}
              >
                Close
              </button>

              {getNextActionLabel(selectedDelivery.status) && (
                <button
                  type="button"
                  className="my-delivery-primary-btn"
                  disabled={updatingId === selectedDelivery.id}
                  onClick={() =>
                    handlePrimaryAction(selectedDelivery)
                  }
                >
                  {updatingId === selectedDelivery.id
                    ? 'Updating...'
                    : getNextActionLabel(selectedDelivery.status)}

                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyDeliveries
