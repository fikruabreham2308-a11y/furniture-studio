
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Filter,
  Truck,
  Package,
  Clock,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Phone,
  Eye,
  X,
  ArrowRight,
  User,
  AlertCircle,
  Navigation,
  ClipboardCheck,
  Store,
  XCircle,
} from 'lucide-react'

import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'
import './DeliveryManagement.css'

type DeliveryStatus =
  | 'Picked Up'
  | 'In Transit'
  | 'Arrived'
  | 'Delivered'
  | 'Failed'

type SellerType = 'External Seller' | 'Furniture Studio'

interface ActiveDelivery {
  id: string
  orderId: string
  sellerName: string
  sellerType: SellerType
  productName: string
  quantity: number
  customerName: string
  customerPhone: string
  pickupLocation: string
  destination: string
  deliveryDate: string
  estimatedTime: string
  deliveryFee: number | null
  status: DeliveryStatus
  packageNote: string
  failureReason?: string
}

const allowedStatuses: DeliveryStatus[] = [
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
]

const getString = (value: unknown, fallback: string): string => {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : fallback
}

const getNumber = (value: unknown, fallback: number): number => {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : fallback
}

const formatDeliveryDate = (value: unknown): string => {
  if (!value) return 'Not specified'

  let date: Date | null = null

  if (value instanceof Date) {
    date = value
  } else if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    date = value.toDate()
  } else if (typeof value === 'string') {
    date = new Date(value)
  }

  if (!date || Number.isNaN(date.getTime())) {
    return 'Not specified'
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function DeliveryManagement() {
  const { firebaseUser } = useAuth()

  const [deliveries, setDeliveries] = useState<ActiveDelivery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sellerFilter, setSellerFilter] = useState('All')

  const [selectedDelivery, setSelectedDelivery] =
    useState<ActiveDelivery | null>(null)

  const [failureDelivery, setFailureDelivery] =
    useState<ActiveDelivery | null>(null)

  const [failureReason, setFailureReason] = useState('')

  // REAL-TIME FIRESTORE DELIVERY LISTENER
  useEffect(() => {
    if (!firebaseUser?.uid) {
      setDeliveries([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const assignmentsQuery = query(
      collection(db, 'deliveryAssignments'),
      where('deliveryAgentId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const firebaseDeliveries: ActiveDelivery[] = snapshot.docs
          .map((document) => {
            const data = document.data()

            const status = data.status as DeliveryStatus

            if (!allowedStatuses.includes(status)) {
              return null
            }

            const sellerType: SellerType =
              data.sellerType === 'Furniture Studio'
                ? 'Furniture Studio'
                : 'External Seller'

            const delivery: ActiveDelivery = {
              id: document.id,
              orderId: getString(
                data.orderId,
                `Order ${document.id.slice(0, 8)}`
              ),
              sellerName: getString(data.sellerName, 'Unknown Seller'),
              sellerType,
              productName: getString(
                data.productName,
                getString(data.itemSummary, 'Furniture Product')
              ),
              quantity: getNumber(data.quantity, 1),
              customerName: getString(
                data.customerName,
                getString(data.customer, 'Customer')
              ),
              customerPhone: getString(data.customerPhone, ''),
              pickupLocation: getString(
                data.pickupLocation,
                'Not specified'
              ),
              destination: getString(data.destination, 'Not specified'),
              deliveryDate: formatDeliveryDate(data.date),
              estimatedTime: getString(
                data.estimatedTime,
                'Not scheduled'
              ),
              deliveryFee:
                typeof data.deliveryFee === 'number'
                  ? data.deliveryFee
                  : null,
              status,
              packageNote: getString(
                data.packageNote,
                'No package notes provided.'
              ),
              failureReason:
                typeof data.failureReason === 'string'
                  ? data.failureReason
                  : undefined,
            }

            return delivery
          })
          .filter(
            (delivery): delivery is ActiveDelivery =>
              delivery !== null
          )

        setDeliveries(firebaseDeliveries)

        setSelectedDelivery((previous) =>
          previous
            ? firebaseDeliveries.find(
                (item) => item.id === previous.id
              ) ?? null
            : null
        )

        setFailureDelivery((previous) =>
          previous
            ? firebaseDeliveries.find(
                (item) => item.id === previous.id
              ) ?? null
            : null
        )

        setLoading(false)
        setError('')
      },
      (firebaseError) => {
        console.error(
          'Error loading delivery assignments:',
          firebaseError
        )

        setError(
          'Unable to load delivery assignments. Check your connection and Firestore permissions.'
        )
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  // SEARCH AND FILTER
  const filteredDeliveries = useMemo(() => {
    return deliveries.filter((delivery) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        delivery.id.toLowerCase().includes(search) ||
        delivery.orderId.toLowerCase().includes(search) ||
        delivery.customerName.toLowerCase().includes(search) ||
        delivery.sellerName.toLowerCase().includes(search) ||
        delivery.productName.toLowerCase().includes(search) ||
        delivery.destination.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' || delivery.status === statusFilter

      const matchesSeller =
        sellerFilter === 'All' || delivery.sellerType === sellerFilter

      return matchesSearch && matchesStatus && matchesSeller
    })
  }, [deliveries, searchTerm, statusFilter, sellerFilter])

  // FIRESTORE-BASED STATISTICS
  const stats = useMemo(() => ({
    total: deliveries.length,
    active: deliveries.filter((item) =>
      ['Picked Up', 'In Transit', 'Arrived'].includes(item.status)
    ).length,
    delivered: deliveries.filter(
      (item) => item.status === 'Delivered'
    ).length,
    failed: deliveries.filter(
      (item) => item.status === 'Failed'
    ).length,
  }), [deliveries])

  const getStatusClass = (status: DeliveryStatus) => {
    switch (status) {
      case 'Picked Up':
        return 'picked-up'
      case 'In Transit':
        return 'in-transit'
      case 'Arrived':
        return 'arrived'
      case 'Delivered':
        return 'delivered'
      case 'Failed':
        return 'failed'
      default:
        return 'picked-up'
    }
  }

  const getNextStatus = (
    status: DeliveryStatus
  ): DeliveryStatus | null => {
    switch (status) {
      case 'Picked Up':
        return 'In Transit'
      case 'In Transit':
        return 'Arrived'
      case 'Arrived':
        return 'Delivered'
      default:
        return null
    }
  }

  const getNextAction = (status: DeliveryStatus) => {
    switch (status) {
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

  // UPDATE STATUS DIRECTLY IN FIRESTORE
  const updateDeliveryStatus = async (
    id: string,
    status: DeliveryStatus,
    reason?: string
  ) => {
    const delivery = deliveries.find((item) => item.id === id)

    if (!delivery || updatingId) return

    if (status === 'Failed' && !reason?.trim()) {
      window.alert('Please provide a reason for the failed delivery.')
      return
    }

    const confirmed = window.confirm(
      status === 'Delivered'
        ? 'Confirm that the customer has received the package?'
        : status === 'Failed'
          ? 'Confirm that this delivery attempt failed?'
          : `Update delivery status to "${status}"?`
    )

    if (!confirmed) return

    setUpdatingId(id)

    try {
      const assignmentRef = doc(db, 'deliveryAssignments', id)

      const updateData: {
        status: DeliveryStatus
        updatedAt: ReturnType<typeof serverTimestamp>
        failureReason?: string
      } = {
        status,
        updatedAt: serverTimestamp(),
      }

      if (status === 'Failed') {
        updateData.failureReason = reason!.trim()
      }

      await updateDoc(assignmentRef, updateData)

      setFailureDelivery(null)
      setFailureReason('')
    } catch (updateError) {
      console.error('Delivery status update failed:', updateError)

      window.alert(
        'Unable to update delivery status. Check your Firestore security rules and internet connection.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const handleNextAction = (delivery: ActiveDelivery) => {
    const nextStatus = getNextStatus(delivery.status)

    if (!nextStatus) return

    void updateDeliveryStatus(delivery.id, nextStatus)
  }

  const handleFailureSubmit = () => {
    if (!failureDelivery) return

    if (!failureReason.trim()) {
      window.alert('Please enter the reason for the failed delivery.')
      return
    }

    void updateDeliveryStatus(
      failureDelivery.id,
      'Failed',
      failureReason
    )
  }

  const openFailureDialog = (delivery: ActiveDelivery) => {
    setFailureDelivery(delivery)
    setFailureReason('')
  }

  return (
    <section className="delivery-management-section">

      {/* PAGE HEADER */}
      <div className="delivery-management-header">
        <div className="delivery-management-heading">
          <div className="delivery-management-icon">
            <Truck size={23} />
          </div>
          <div>
            <h2>Delivery Management</h2>
            <p>Track active deliveries and update customer delivery progress.</p>
          </div>
        </div>

        <div className="delivery-management-label">
          <Navigation size={16} />
          Delivery Operations
        </div>
      </div>

      {/* STATISTICS */}
      <div className="delivery-management-stats">

        <div className="delivery-management-stat">
          <div className="delivery-management-stat-icon total">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <span>Total Deliveries</span>
            <h3>{stats.total}</h3>
            <small>All assigned deliveries</small>
          </div>
        </div>

        <div className="delivery-management-stat">
          <div className="delivery-management-stat-icon active">
            <Truck size={21} />
          </div>
          <div>
            <span>Active Deliveries</span>
            <h3>{stats.active}</h3>
            <small>Currently being processed</small>
          </div>
        </div>

        <div className="delivery-management-stat">
          <div className="delivery-management-stat-icon completed">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Delivered</span>
            <h3>{stats.delivered}</h3>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className="delivery-management-stat">
          <div className="delivery-management-stat-icon failed">
            <XCircle size={21} />
          </div>
          <div>
            <span>Failed Deliveries</span>
            <h3>{stats.failed}</h3>
            <small>Require follow-up</small>
          </div>
        </div>

      </div>

      {/* INSTRUCTION BANNER */}
      <div className="delivery-management-alert">
        <div className="delivery-management-alert-icon">
          <AlertCircle size={20} />
        </div>
        <div>
          <strong>Delivery confirmation required</strong>
          <p>
            Update delivery progress as it happens. Only mark a package as
            Delivered after the customer has received it. Failed attempts
            require a recorded reason.
          </p>
        </div>
      </div>

      {/* FILTER TOOLBAR */}
      <div className="delivery-management-toolbar">

        <div className="delivery-management-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search order, customer, seller or destination..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="delivery-management-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Picked Up">Picked Up</option>
            <option value="In Transit">In Transit</option>
            <option value="Arrived">Arrived</option>
            <option value="Delivered">Delivered</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="delivery-management-filter seller-filter">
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

      {/* DELIVERY LIST HEADER */}
      <div className="delivery-management-list-header">
        <div>
          <h3>Assigned Deliveries</h3>
          <p>Manage packages assigned to your delivery account.</p>
        </div>
        <span>
          {loading
            ? 'Loading deliveries...'
            : `${filteredDeliveries.length} deliveries found`}
        </span>
      </div>

      {/* DELIVERY CARDS */}
      <div className="delivery-management-grid">

        {loading ? (
          <div className="delivery-management-empty">
            <div>
              <Clock size={30} />
            </div>
            <h3>Loading deliveries</h3>
            <p>Connecting to your Firebase assignments...</p>
          </div>
        ) : error ? (
          <div className="delivery-management-empty">
            <div>
              <AlertCircle size={30} />
            </div>
            <h3>Unable to load deliveries</h3>
            <p>{error}</p>
          </div>
        ) : filteredDeliveries.length > 0 ? (
          filteredDeliveries.map((delivery) => {
            const nextAction = getNextAction(delivery.status)

            return (
              <article
                className="delivery-management-card"
                key={delivery.id}
              >

                <div className="delivery-management-card-top">
                  <div>
                    <span>{delivery.id}</span>
                    <h3>{delivery.orderId}</h3>
                  </div>

                  <span
                    className={`delivery-management-status ${getStatusClass(delivery.status)}`}
                  >
                    {delivery.status}
                  </span>
                </div>

                {/* SELLER */}
                <div className="delivery-management-seller">
                  <div className="delivery-management-seller-icon">
                    <Store size={19} />
                  </div>
                  <div>
                    <span>Order from</span>
                    <strong>{delivery.sellerName}</strong>
                    <small>{delivery.sellerType}</small>
                  </div>
                </div>

                {/* PRODUCT */}
                <div className="delivery-management-product">
                  <div className="delivery-management-product-icon">
                    <Package size={18} />
                  </div>
                  <div>
                    <span>Package information</span>
                    <strong>{delivery.productName}</strong>
                    <small>Quantity: {delivery.quantity}</small>
                  </div>
                </div>

                {/* ROUTE */}
                <div className="delivery-management-route">
                  <div className="delivery-management-route-point">
                    <div className="delivery-management-route-marker pickup">
                      <MapPin size={15} />
                    </div>
                    <div>
                      <span>Pickup location</span>
                      <strong>{delivery.pickupLocation}</strong>
                    </div>
                  </div>

                  <div className="delivery-management-route-line" />

                  <div className="delivery-management-route-point">
                    <div className="delivery-management-route-marker destination">
                      <MapPin size={15} />
                    </div>
                    <div>
                      <span>Customer destination</span>
                      <strong>{delivery.destination}</strong>
                    </div>
                  </div>
                </div>

                {/* CUSTOMER */}
                <div className="delivery-management-customer">
                  <div className="delivery-management-customer-icon">
                    <User size={16} />
                  </div>
                  <div>
                    <span>Customer</span>
                    <strong>{delivery.customerName}</strong>
                  </div>

                  {delivery.customerPhone && (
                    <a
                      href={`tel:${delivery.customerPhone.replace(/\s/g, '')}`}
                      className="delivery-management-call"
                      title="Call customer"
                    >
                      <Phone size={15} />
                    </a>
                  )}
                </div>

                {/* DELIVERY META */}
                <div className="delivery-management-meta">
                  <div>
                    <CalendarDays size={15} />
                    <span>{delivery.deliveryDate}</span>
                  </div>
                  <div>
                    <Clock size={15} />
                    <span>{delivery.estimatedTime}</span>
                  </div>
                  <div>
                    <span>Fee:</span>
                    <strong>
                      {delivery.deliveryFee === null
                        ? 'Not specified'
                        : `ETB ${delivery.deliveryFee.toLocaleString()}`}
                    </strong>
                  </div>
                </div>

                {/* FAILURE REASON */}
                {delivery.status === 'Failed' && delivery.failureReason && (
                  <div className="delivery-management-failure-note">
                    <AlertCircle size={15} />
                    <div>
                      <strong>Failure reason</strong>
                      <p>{delivery.failureReason}</p>
                    </div>
                  </div>
                )}

                {/* ACTIONS */}
                <div className="delivery-management-actions">

                  <button
                    type="button"
                    className="delivery-management-view"
                    onClick={() => setSelectedDelivery(delivery)}
                  >
                    <Eye size={15} />
                    Details
                  </button>

                  {nextAction ? (
                    <button
                      type="button"
                      className="delivery-management-primary"
                      onClick={() => handleNextAction(delivery)}
                      disabled={updatingId === delivery.id || updatingId !== null}
                    >
                      {delivery.status === 'Picked Up' && <Truck size={15} />}
                      {delivery.status === 'In Transit' && <MapPin size={15} />}
                      {delivery.status === 'Arrived' && <CheckCircle2 size={15} />}
                      {updatingId === delivery.id ? 'Updating...' : nextAction}
                      {updatingId !== delivery.id && <ArrowRight size={15} />}
                    </button>
                  ) : delivery.status === 'Delivered' ? (
                    <span className="delivery-management-completed">
                      <CheckCircle2 size={16} />
                      Completed
                    </span>
                  ) : (
                    <span className="delivery-management-failed-label">
                      <XCircle size={16} />
                      Failed
                    </span>
                  )}

                  {!['Delivered', 'Failed'].includes(delivery.status) && (
                    <button
                      type="button"
                      className="delivery-management-fail-button"
                      onClick={() => openFailureDialog(delivery)}
                      title="Report failed delivery"
                      disabled={updatingId !== null}
                    >
                      <XCircle size={15} />
                    </button>
                  )}

                </div>

              </article>
            )
          })
        ) : (
          <div className="delivery-management-empty">
            <div>
              <Truck size={30} />
            </div>
            <h3>No deliveries found</h3>
            <p>
              No matching Firebase deliveries were found. Check your
              assignments or change your search filters.
            </p>
          </div>
        )}

      </div>

      {/* DELIVERY DETAILS MODAL */}
      {selectedDelivery && (
        <div
          className="delivery-management-modal-overlay"
          onClick={() => setSelectedDelivery(null)}
        >
          <div
            className="delivery-management-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="delivery-management-modal-header">
              <div>
                <span>Delivery details</span>
                <h3>{selectedDelivery.orderId}</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDelivery(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="delivery-management-modal-status">
              <span>Current status</span>
              <strong
                className={`delivery-management-status ${getStatusClass(selectedDelivery.status)}`}
              >
                {selectedDelivery.status}
              </strong>
            </div>

            <div className="delivery-management-modal-body">

              <div className="delivery-management-detail-group">
                <h4><Store size={16} /> Seller Information</h4>
                <div>
                  <span>Seller name</span>
                  <strong>{selectedDelivery.sellerName}</strong>
                </div>
                <div>
                  <span>Seller type</span>
                  <strong>{selectedDelivery.sellerType}</strong>
                </div>
                <div>
                  <span>Pickup location</span>
                  <strong>{selectedDelivery.pickupLocation}</strong>
                </div>
              </div>

              <div className="delivery-management-detail-group">
                <h4><Package size={16} /> Package Information</h4>
                <div>
                  <span>Product</span>
                  <strong>{selectedDelivery.productName}</strong>
                </div>
                <div>
                  <span>Quantity</span>
                  <strong>{selectedDelivery.quantity}</strong>
                </div>
                <div>
                  <span>Package note</span>
                  <strong>{selectedDelivery.packageNote}</strong>
                </div>
              </div>

              <div className="delivery-management-detail-group">
                <h4><User size={16} /> Customer Information</h4>
                <div>
                  <span>Customer name</span>
                  <strong>{selectedDelivery.customerName}</strong>
                </div>
                <div>
                  <span>Customer phone</span>
                  <strong>
                    {selectedDelivery.customerPhone || 'Not specified'}
                  </strong>
                </div>
                <div>
                  <span>Destination</span>
                  <strong>{selectedDelivery.destination}</strong>
                </div>
              </div>

              <div className="delivery-management-detail-group">
                <h4><Truck size={16} /> Delivery Information</h4>
                <div>
                  <span>Delivery ID</span>
                  <strong>{selectedDelivery.id}</strong>
                </div>
                <div>
                  <span>Delivery date</span>
                  <strong>{selectedDelivery.deliveryDate}</strong>
                </div>
                <div>
                  <span>Estimated time</span>
                  <strong>{selectedDelivery.estimatedTime}</strong>
                </div>
                <div>
                  <span>Delivery fee</span>
                  <strong>
                    {selectedDelivery.deliveryFee === null
                      ? 'Not specified'
                      : `ETB ${selectedDelivery.deliveryFee.toLocaleString()}`}
                  </strong>
                </div>
              </div>

              {selectedDelivery.failureReason && (
                <div className="delivery-management-modal-failure">
                  <AlertCircle size={16} />
                  <div>
                    <strong>Failed delivery reason</strong>
                    <p>{selectedDelivery.failureReason}</p>
                  </div>
                </div>
              )}

            </div>

            <div className="delivery-management-modal-footer">
              <button
                type="button"
                className="delivery-management-modal-close"
                onClick={() => setSelectedDelivery(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FAILED DELIVERY DIALOG */}
      {failureDelivery && (
        <div
          className="delivery-management-modal-overlay"
          onClick={() => {
            if (!updatingId) setFailureDelivery(null)
          }}
        >
          <div
            className="delivery-failure-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="delivery-failure-header">
              <div className="delivery-failure-icon">
                <AlertCircle size={23} />
              </div>
              <div>
                <h3>Report Failed Delivery</h3>
                <p>Order {failureDelivery.orderId}</p>
              </div>
              <button
                type="button"
                onClick={() => setFailureDelivery(null)}
                aria-label="Close failure form"
                disabled={updatingId !== null}
              >
                <X size={19} />
              </button>
            </div>

            <div className="delivery-failure-customer">
              <span>Customer</span>
              <strong>{failureDelivery.customerName}</strong>
              <small>{failureDelivery.destination}</small>
            </div>

            <label htmlFor="delivery-failure-reason">
              Reason for failed delivery
            </label>

            <textarea
              id="delivery-failure-reason"
              rows={4}
              placeholder="Explain why the delivery could not be completed..."
              value={failureReason}
              onChange={(event) => setFailureReason(event.target.value)}
              disabled={updatingId !== null}
            />

            <div className="delivery-failure-actions">
              <button
                type="button"
                className="delivery-failure-cancel"
                onClick={() => setFailureDelivery(null)}
                disabled={updatingId !== null}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delivery-failure-submit"
                onClick={handleFailureSubmit}
                disabled={!failureReason.trim() || updatingId !== null}
              >
                <XCircle size={16} />
                {updatingId === failureDelivery.id
                  ? 'Saving...'
                  : 'Submit Failed Delivery'}
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  )
}

export default DeliveryManagement
