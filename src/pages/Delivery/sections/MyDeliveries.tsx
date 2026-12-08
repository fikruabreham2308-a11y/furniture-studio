
import { useMemo, useState } from 'react'
import {
  Search,
  Package,
  Truck,
  Clock,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Eye,
  Phone,
  ArrowRight,
  Filter,
  X,
  ClipboardList,
} from 'lucide-react'
import'./MyDeliveries.css'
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

const initialAssignments: DeliveryAssignment[] = [
  {
    id: 'DEL-1001',
    orderId: '#FS-2041',
    customer: 'Abebe Kebede',
    customerPhone: '+251 911 234 567',
    sellerName: 'Furniture Studio Warehouse',
    sellerType: 'Furniture Studio',
    itemSummary: 'Modern Luxury Sofa × 1',
    pickupLocation: 'Bole, Addis Ababa',
    destination: 'CMC, Addis Ababa',
    date: 'Nov 28, 2026',
    amount: 'ETB 350',
    status: 'Assigned',
  },
  {
    id: 'DEL-1002',
    orderId: '#FS-2042',
    customer: 'Mekdes Tadesse',
    customerPhone: '+251 922 345 678',
    sellerName: 'Modern Home Furniture',
    sellerType: 'External Seller',
    itemSummary: 'Wooden Dining Table × 1',
    pickupLocation: 'Piazza, Addis Ababa',
    destination: 'Hawassa, Ethiopia',
    date: 'Nov 28, 2026',
    amount: 'ETB 500',
    status: 'Accepted',
  },
  {
    id: 'DEL-1003',
    orderId: '#FS-2043',
    customer: 'Dawit Alemu',
    customerPhone: '+251 933 456 789',
    sellerName: 'Furniture Studio Warehouse',
    sellerType: 'Furniture Studio',
    itemSummary: 'Luxury Office Chair × 2',
    pickupLocation: 'Bole, Addis Ababa',
    destination: 'CMC, Addis Ababa',
    date: 'Nov 28, 2026',
    amount: 'ETB 300',
    status: 'Picked Up',
  },
  {
    id: 'DEL-1004',
    orderId: '#FS-2044',
    customer: 'Hana Girma',
    customerPhone: '+251 944 567 890',
    sellerName: 'Luxury Living Store',
    sellerType: 'External Seller',
    itemSummary: 'Bedroom Furniture Set × 1',
    pickupLocation: 'Mexico, Addis Ababa',
    destination: 'Piazza, Addis Ababa',
    date: 'Nov 29, 2026',
    amount: 'ETB 400',
    status: 'In Transit',
  },
  {
    id: 'DEL-1005',
    orderId: '#FS-2045',
    customer: 'Samuel Bekele',
    customerPhone: '+251 955 678 901',
    sellerName: 'Furniture Studio Warehouse',
    sellerType: 'Furniture Studio',
    itemSummary: 'Wooden Bookshelf × 1',
    pickupLocation: 'Bole, Addis Ababa',
    destination: 'Adama, Ethiopia',
    date: 'Nov 29, 2026',
    amount: 'ETB 450',
    status: 'Pending',
  },
  {
    id: 'DEL-1006',
    orderId: '#FS-2046',
    customer: 'Rahel Tesfaye',
    customerPhone: '+251 966 789 012',
    sellerName: 'Modern Home Furniture',
    sellerType: 'External Seller',
    itemSummary: 'Living Room Table × 1',
    pickupLocation: 'Piazza, Addis Ababa',
    destination: 'Bole, Addis Ababa',
    date: 'Nov 30, 2026',
    amount: 'ETB 320',
    status: 'Delivered',
  },
]

const statusOptions: DeliveryStatus[] = [
  'All' as DeliveryStatus,
  'Assigned',
  'Accepted',
  'Pending',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
]

function MyDeliveries() {
  const [assignments, setAssignments] =
    useState<DeliveryAssignment[]>(initialAssignments)

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selectedDelivery, setSelectedDelivery] =
    useState<DeliveryAssignment | null>(null)

  const [showDetails, setShowDetails] = useState(false)

  const filteredAssignments = useMemo(() => {
    return assignments.filter((delivery) => {
      const matchesSearch = [
        delivery.orderId,
        delivery.customer,
        delivery.sellerName,
        delivery.destination,
        delivery.pickupLocation,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesFilter =
        activeFilter === 'All' || delivery.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [assignments, searchTerm, activeFilter])

  const assignedCount = assignments.filter(
    (item) => item.status === 'Assigned'
  ).length

  const activeCount = assignments.filter((item) =>
    ['Accepted', 'Picked Up', 'In Transit', 'Arrived'].includes(item.status)
  ).length

  const completedCount = assignments.filter(
    (item) => item.status === 'Delivered'
  ).length

  const pendingCount = assignments.filter(
    (item) => item.status === 'Pending'
  ).length

  const updateStatus = (
    delivery: DeliveryAssignment,
    nextStatus: DeliveryStatus
  ) => {
    setAssignments((previous) =>
      previous.map((item) =>
        item.id === delivery.id
          ? { ...item, status: nextStatus }
          : item
      )
    )

    setSelectedDelivery((previous) =>
      previous?.id === delivery.id
        ? { ...previous, status: nextStatus }
        : previous
    )
  }

  const acceptAssignment = (delivery: DeliveryAssignment) => {
    if (delivery.status !== 'Assigned') return

    updateStatus(delivery, 'Accepted')
  }

  const advanceDelivery = (delivery: DeliveryAssignment) => {
    const nextStatus: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
      Accepted: 'Picked Up',
      'Picked Up': 'In Transit',
      'In Transit': 'Arrived',
      Arrived: 'Delivered',
    }

    const next = nextStatus[delivery.status]

    if (next) {
      updateStatus(delivery, next)
    }
  }

  const openDetails = (delivery: DeliveryAssignment) => {
    setSelectedDelivery(delivery)
    setShowDetails(true)
  }

  const closeDetails = () => {
    setShowDetails(false)
    setSelectedDelivery(null)
  }

  const handleCallCustomer = (phone?: string) => {
    if (phone) {
      window.location.href = `tel:${phone}`
    }
  }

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

  const handlePrimaryAction = (delivery: DeliveryAssignment) => {
    if (delivery.status === 'Assigned') {
      acceptAssignment(delivery)
    } else {
      advanceDelivery(delivery)
    }
  }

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
            </select>
          </div>
        </div>

        {/* DELIVERY CARDS */}

        <div className="my-deliveries-list">

          {filteredAssignments.length > 0 ? (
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
                        onClick={() => handlePrimaryAction(delivery)}
                      >
                        {actionLabel}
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

              <h3>No Deliveries Found</h3>

              <p>
                Try changing your search or status filter.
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
                  <strong>{selectedDelivery.customerPhone || 'Not available'}</strong>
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
                  onClick={() =>
                    handlePrimaryAction(selectedDelivery)
                  }
                >
                  {getNextActionLabel(selectedDelivery.status)}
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
