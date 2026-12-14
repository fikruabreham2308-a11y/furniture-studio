
import { useEffect, useMemo, useState } from 'react'

import {
  Search,
  Filter,
  Package,
  Clock,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Phone,
  Eye,
  X,
  Truck,
  Store,
  ArrowRight,
  AlertCircle,
  ClipboardCheck,
  User,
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

import './PickupManagement.css'

type PickupStatus =
  | 'Assigned'
  | 'Accepted'
  | 'Picked Up'
  | 'Cancelled'

type SellerType = 'External Seller' | 'Furniture Studio'

interface PickupRequest {
  id: string
  orderId: string
  sellerName: string
  sellerType: SellerType
  sellerPhone: string
  pickupAddress: string
  customerName: string
  customerPhone: string
  destination: string
  productName: string
  quantity: number
  requestDate: string
  pickupTime: string
  packageNote: string
  status: PickupStatus
}

const validPickupStatuses: PickupStatus[] = [
  'Assigned',
  'Accepted',
  'Picked Up',
  'Cancelled',
]

const getPickupStatus = (value: unknown): PickupStatus => {
  if (
    typeof value === 'string' &&
    validPickupStatuses.includes(value as PickupStatus)
  ) {
    return value as PickupStatus
  }

  return 'Assigned'
}

const formatPickupDate = (value: unknown): string => {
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

function PickupManagement() {
  const { firebaseUser } = useAuth()

  const [requests, setRequests] = useState<PickupRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sellerFilter, setSellerFilter] = useState('All')

  const [selectedRequest, setSelectedRequest] =
    useState<PickupRequest | null>(null)

  // =====================================
  // LOAD ASSIGNED PICKUP TASKS
  // =====================================

  useEffect(() => {
    if (!firebaseUser) {
      setRequests([])
      setLoading(false)
      setErrorMessage('Please log in to view your pickup requests.')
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
        const firestoreRequests: PickupRequest[] = snapshot.docs
          .map((assignmentDoc) => {
            const data = assignmentDoc.data()

            return {
              id: assignmentDoc.id,

              orderId: String(data.orderId ?? 'Order'),

              sellerName: String(data.sellerName ?? 'Seller'),

              sellerType: (
              data.sellerType === 'Furniture Studio'
               ? 'Furniture Studio'
               : 'External Seller'
                ) as SellerType,

              sellerPhone: String(data.sellerPhone ?? ''),

              pickupAddress: String(
                data.pickupLocation ?? 'Not specified'
              ),

              customerName: String(
                data.customerName ?? data.customer ?? 'Customer'
              ),

              customerPhone: String(data.customerPhone ?? ''),

              destination: String(
                data.destination ?? 'Not specified'
              ),

              productName: String(
                data.productName ?? 'Furniture Product'
              ),

              quantity: Math.max(1, Number(data.quantity ?? 1)),

              requestDate: formatPickupDate(
                data.date ?? data.assignedAt
              ),

              pickupTime: String(
                data.pickupTime ?? 'Not scheduled'
              ),

              packageNote: String(
                data.packageNote ?? 'No package notes provided.'
              ),

              status: getPickupStatus(data.status),
            }
          })
          // Pickup Management only handles packages
          // that have not yet entered delivery progress.
          .filter((request) =>
            ['Assigned', 'Accepted', 'Picked Up', 'Cancelled'].includes(
              request.status
            )
          )

        setRequests(firestoreRequests)
        setLoading(false)
        setErrorMessage('')
      },
      (error) => {
        console.error('Failed to load pickup assignments:', error)

        setErrorMessage(
          'Unable to load pickup requests. Please refresh or contact the administrator.'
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
    if (!selectedRequest) return

    const updatedRequest = requests.find(
      (request) => request.id === selectedRequest.id
    )

    if (updatedRequest) {
      setSelectedRequest(updatedRequest)
    } else {
      setSelectedRequest(null)
    }
  }, [requests, selectedRequest?.id])

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        request.id.toLowerCase().includes(search) ||
        request.orderId.toLowerCase().includes(search) ||
        request.sellerName.toLowerCase().includes(search) ||
        request.customerName.toLowerCase().includes(search) ||
        request.productName.toLowerCase().includes(search) ||
        request.pickupAddress.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' || request.status === statusFilter

      const matchesSeller =
        sellerFilter === 'All' || request.sellerType === sellerFilter

      return matchesSearch && matchesStatus && matchesSeller
    })
  }, [requests, searchTerm, statusFilter, sellerFilter])

  // =====================================
  // PICKUP STATISTICS
  // =====================================

  const stats = useMemo(() => {
    return {
      total: requests.length,

      pending: requests.filter(
        (item) => item.status === 'Assigned'
      ).length,

      ready: requests.filter(
        (item) => item.status === 'Accepted'
      ).length,

      pickedUp: requests.filter(
        (item) => item.status === 'Picked Up'
      ).length,
    }
  }, [requests])

  // =====================================
  // UPDATE FIRESTORE PICKUP STATUS
  // =====================================

  const updatePickupStatus = async (
    request: PickupRequest,
    status: 'Accepted' | 'Picked Up'
  ) => {
    if (!firebaseUser) {
      setErrorMessage('Please log in to update pickup status.')
      return
    }

    if (updatingId) return

    if (
      status === 'Accepted' &&
      request.status !== 'Assigned'
    ) {
      return
    }

    if (
      status === 'Picked Up' &&
      request.status !== 'Accepted'
    ) {
      return
    }

    const confirmed = window.confirm(
      status === 'Picked Up'
        ? 'Confirm that you have collected this package from the seller?'
        : 'Accept this pickup assignment?'
    )

    if (!confirmed) return

    setUpdatingId(request.id)
    setErrorMessage('')

    try {
      const assignmentRef = doc(
        db,
        'deliveryAssignments',
        request.id
      )

      await updateDoc(assignmentRef, {
        status,
        updatedAt: serverTimestamp(),
      })

      // Firestore listener automatically refreshes the page.
    } catch (error) {
      console.error('Failed to update pickup status:', error)

      setErrorMessage(
        'Could not update pickup status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // =====================================
  // STATUS STYLING
  // =====================================

  const getStatusClass = (status: PickupStatus) => {
    switch (status) {
      case 'Accepted':
        return 'ready'

      case 'Picked Up':
        return 'picked-up'

      case 'Cancelled':
        return 'cancelled'

      default:
        return 'pending'
    }
  }

  const handlePickupAction = (request: PickupRequest) => {
    if (request.status === 'Assigned') {
      void updatePickupStatus(request, 'Accepted')
    } else if (request.status === 'Accepted') {
      void updatePickupStatus(request, 'Picked Up')
    } else {
      setSelectedRequest(request)
    }
  }

  return (
    <section className="pickup-management-section">
      {/* PAGE HEADER */}
      <div className="pickup-page-header">
        <div>
          <div className="pickup-title-row">
            <div className="pickup-title-icon">
              <Package size={23} />
            </div>
            <div>
              <h2>Pickup Management</h2>
              <p>
                Manage packages waiting to be collected from sellers and warehouses.
              </p>
            </div>
          </div>
        </div>

        <div className="pickup-header-label">
          <Truck size={16} />
          Delivery Operations
        </div>
      </div>

      {/* STATISTICS */}
      <div className="pickup-stats-grid">
        <div className="pickup-stat-card">
          <div className="pickup-stat-icon total">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <span>Total Pickup Requests</span>
            <h3>{stats.total}</h3>
            <small>Assigned pickup requests</small>
          </div>
        </div>

        <div className="pickup-stat-card">
          <div className="pickup-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Requests</span>
            <h3>{stats.pending}</h3>
            <small>Waiting for agent acceptance</small>
          </div>
        </div>

        <div className="pickup-stat-card">
          <div className="pickup-stat-icon ready">
            <Package size={21} />
          </div>
          <div>
            <span>Ready for Pickup</span>
            <h3>{stats.ready}</h3>
            <small>Accepted and awaiting collection</small>
          </div>
        </div>

        <div className="pickup-stat-card">
          <div className="pickup-stat-icon completed">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Picked Up</span>
            <h3>{stats.pickedUp}</h3>
            <small>Successfully collected</small>
          </div>
        </div>
      </div>

      {/* INFORMATION BANNER */}
      <div className="pickup-info-banner">
        <div className="pickup-info-icon">
          <AlertCircle size={20} />
        </div>
        <div>
          <strong>Important pickup instruction</strong>
          <p>
            Accept your assigned pickup first. Before confirming collection,
            check the product quantity and package condition.
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {errorMessage && (
        <div className="pickup-info-banner" role="alert">
          <div className="pickup-info-icon">
            <AlertCircle size={20} />
          </div>
          <div>
            <strong>Pickup operation message</strong>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* FILTERS */}
      <div className="pickup-toolbar">
        <div className="pickup-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search order, seller, customer or product..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="pickup-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="Accepted">Accepted</option>
            <option value="Picked Up">Picked Up</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="pickup-filter seller-filter">
          <Store size={17} />
          <select
            value={sellerFilter}
            onChange={(event) => setSellerFilter(event.target.value)}
          >
            <option value="All">All Sellers</option>
            <option value="External Seller">External Sellers</option>
            <option value="Furniture Studio">Furniture Studio</option>
          </select>
        </div>
      </div>

      {/* PICKUP REQUESTS */}
      <div className="pickup-list-header">
        <div>
          <h3>Pickup Requests</h3>
          <p>
            Review assigned pickup tasks and update collection status.
          </p>
        </div>
        <span>{filteredRequests.length} requests found</span>
      </div>

      <div className="pickup-requests-grid">
        {loading ? (
          <div className="pickup-empty-state">
            <div className="pickup-empty-icon">
              <Package size={30} />
            </div>
            <h3>Loading pickup requests...</h3>
            <p>Connecting to your Firestore assignments.</p>
          </div>
        ) : filteredRequests.length > 0 ? (
          filteredRequests.map((request) => (
            <article className="pickup-request-card" key={request.id}>
              <div className="pickup-card-top">
                <div>
                  <span className="pickup-request-id">
                    {request.id}
                  </span>
                  <h3>{request.orderId}</h3>
                </div>

                <span
                  className={`pickup-status-badge ${getStatusClass(
                    request.status
                  )}`}
                >
                  {request.status}
                </span>
              </div>

              <div className="pickup-seller-box">
                <div className="pickup-seller-avatar">
                  <Store size={19} />
                </div>
                <div className="pickup-seller-details">
                  <span>Pickup from seller</span>
                  <strong>{request.sellerName}</strong>
                  <small>{request.sellerType}</small>
                </div>
              </div>

              <div className="pickup-product-details">
                <div className="pickup-product-icon">
                  <Package size={18} />
                </div>
                <div>
                  <span>Product / Package</span>
                  <strong>{request.productName}</strong>
                  <small>Quantity: {request.quantity}</small>
                </div>
              </div>

              <div className="pickup-route-box">
                <div className="pickup-route-point">
                  <div className="pickup-route-marker seller-marker">
                    <MapPin size={15} />
                  </div>
                  <div>
                    <span>Pickup location</span>
                    <strong>{request.pickupAddress}</strong>
                  </div>
                </div>

                <div className="pickup-route-line">
                  <span />
                </div>

                <div className="pickup-route-point">
                  <div className="pickup-route-marker customer-marker">
                    <MapPin size={15} />
                  </div>
                  <div>
                    <span>Customer destination</span>
                    <strong>{request.destination}</strong>
                  </div>
                </div>
              </div>

              <div className="pickup-card-meta">
                <div>
                  <CalendarDays size={15} />
                  <span>{request.requestDate}</span>
                </div>
                <div>
                  <Clock size={15} />
                  <span>{request.pickupTime}</span>
                </div>
              </div>

              <div className="pickup-customer-row">
                <div className="pickup-customer-icon">
                  <User size={16} />
                </div>
                <div>
                  <span>Deliver to</span>
                  <strong>{request.customerName}</strong>
                </div>
                {request.customerPhone && (
                  <a
                    href={`tel:${request.customerPhone.replace(/\s/g, '')}`}
                    className="pickup-call-button"
                    title="Call customer"
                  >
                    <Phone size={15} />
                  </a>
                )}
              </div>

              <div className="pickup-card-actions">
                <button
                  type="button"
                  className="pickup-view-button"
                  onClick={() => setSelectedRequest(request)}
                >
                  <Eye size={15} />
                  Details
                </button>

                {request.status === 'Assigned' ? (
                  <button
                    type="button"
                    className="pickup-confirm-button"
                    disabled={updatingId === request.id}
                    onClick={() => handlePickupAction(request)}
                  >
                    <CheckCircle2 size={16} />
                    {updatingId === request.id
                      ? 'Updating...'
                      : 'Accept Assignment'}
                    <ArrowRight size={15} />
                  </button>
                ) : request.status === 'Accepted' ? (
                  <button
                    type="button"
                    className="pickup-confirm-button"
                    disabled={updatingId === request.id}
                    onClick={() => handlePickupAction(request)}
                  >
                    <CheckCircle2 size={16} />
                    {updatingId === request.id
                      ? 'Updating...'
                      : 'Confirm Pickup'}
                    <ArrowRight size={15} />
                  </button>
                ) : request.status === 'Picked Up' ? (
                  <span className="pickup-completed-label">
                    <CheckCircle2 size={16} />
                    Collected
                  </span>
                ) : (
                  <span className="pickup-completed-label">
                    Cancelled
                  </span>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="pickup-empty-state">
            <div className="pickup-empty-icon">
              <Package size={30} />
            </div>
            <h3>
              {requests.length === 0
                ? 'No pickup assignments yet'
                : 'No pickup requests found'}
            </h3>
            <p>
              {requests.length === 0
                ? 'New pickup tasks will appear here when the administrator assigns them to you.'
                : 'Try changing your search term or selected filters.'}
            </p>
          </div>
        )}
      </div>

      {/* DETAILS MODAL */}
      {selectedRequest && (
        <div
          className="pickup-modal-overlay"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="pickup-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pickup-modal-header">
              <div>
                <span>Pickup request details</span>
                <h3>{selectedRequest.id}</h3>
              </div>
              <button
                type="button"
                className="pickup-modal-close"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="pickup-modal-status-row">
              <span>Current status</span>
              <strong
                className={`pickup-status-badge ${getStatusClass(
                  selectedRequest.status
                )}`}
              >
                {selectedRequest.status}
              </strong>
            </div>

            <div className="pickup-modal-content">
              <div className="pickup-detail-group">
                <h4><Store size={16} /> Seller Information</h4>
                <div className="pickup-detail-row">
                  <span>Seller name</span>
                  <strong>{selectedRequest.sellerName}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Seller type</span>
                  <strong>{selectedRequest.sellerType}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Seller phone</span>
                  <strong>
                    {selectedRequest.sellerPhone || 'Not provided'}
                  </strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Pickup address</span>
                  <strong>{selectedRequest.pickupAddress}</strong>
                </div>
              </div>

              <div className="pickup-detail-group">
                <h4><Package size={16} /> Order Information</h4>
                <div className="pickup-detail-row">
                  <span>Order number</span>
                  <strong>{selectedRequest.orderId}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Product</span>
                  <strong>{selectedRequest.productName}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Quantity</span>
                  <strong>{selectedRequest.quantity}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Package note</span>
                  <strong>{selectedRequest.packageNote}</strong>
                </div>
              </div>

              <div className="pickup-detail-group">
                <h4><User size={16} /> Customer Information</h4>
                <div className="pickup-detail-row">
                  <span>Customer</span>
                  <strong>{selectedRequest.customerName}</strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Phone</span>
                  <strong>
                    {selectedRequest.customerPhone || 'Not provided'}
                  </strong>
                </div>
                <div className="pickup-detail-row">
                  <span>Destination</span>
                  <strong>{selectedRequest.destination}</strong>
                </div>
              </div>
            </div>

            <div className="pickup-modal-footer">
              <button
                type="button"
                className="pickup-modal-secondary"
                onClick={() => setSelectedRequest(null)}
              >
                Close
              </button>

              {selectedRequest.status === 'Assigned' && (
                <button
                  type="button"
                  className="pickup-confirm-button"
                  disabled={updatingId === selectedRequest.id}
                  onClick={() =>
                    updatePickupStatus(selectedRequest, 'Accepted')
                  }
                >
                  <CheckCircle2 size={16} />
                  Accept Assignment
                </button>
              )}

              {selectedRequest.status === 'Accepted' && (
                <button
                  type="button"
                  className="pickup-confirm-button"
                  disabled={updatingId === selectedRequest.id}
                  onClick={() =>
                    updatePickupStatus(selectedRequest, 'Picked Up')
                  }
                >
                  <CheckCircle2 size={16} />
                  Confirm Collection
                </button>
              )}

              {selectedRequest.status === 'Picked Up' && (
                <span className="pickup-completed-label">
                  <CheckCircle2 size={16} />
                  Package collected
                </span>
              )}

              {selectedRequest.status === 'Cancelled' && (
                <span className="pickup-modal-note">
                  This assignment was cancelled.
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default PickupManagement
