
import { useMemo, useState } from 'react'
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

import './PickupManagement.css'
type PickupStatus =
  | 'Pending'
  | 'Ready for Pickup'
  | 'Picked Up'
  | 'Delayed'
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

const initialPickupRequests: PickupRequest[] = [
  {
    id: 'PICK-001',
    orderId: '#FS-2051',
    sellerName: 'Modern Living Furniture',
    sellerType: 'External Seller',
    sellerPhone: '+251 911 234 567',
    pickupAddress: 'Bole, Addis Ababa',
    customerName: 'Abebe Kebede',
    customerPhone: '+251 912 345 678',
    destination: 'CMC, Addis Ababa',
    productName: 'Modern Luxury Sofa',
    quantity: 1,
    requestDate: 'Nov 28, 2026',
    pickupTime: '10:30 AM',
    packageNote: 'Large package. Handle carefully.',
    status: 'Ready for Pickup',
  },
  {
    id: 'PICK-002',
    orderId: '#FS-2052',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    sellerPhone: '+251 911 000 111',
    pickupAddress: 'Furniture Studio Warehouse, Addis Ababa',
    customerName: 'Mekdes Tadesse',
    customerPhone: '+251 913 456 789',
    destination: 'Hawassa, Sidama',
    productName: 'Luxury Dining Table',
    quantity: 1,
    requestDate: 'Nov 28, 2026',
    pickupTime: '11:00 AM',
    packageNote: 'Fragile glass surface.',
    status: 'Pending',
  },
  {
    id: 'PICK-003',
    orderId: '#FS-2053',
    sellerName: 'Royal Home Decor',
    sellerType: 'External Seller',
    sellerPhone: '+251 914 222 333',
    pickupAddress: 'Piassa, Addis Ababa',
    customerName: 'Hana Girma',
    customerPhone: '+251 915 222 444',
    destination: 'Bole, Addis Ababa',
    productName: 'Bedroom Furniture Set',
    quantity: 2,
    requestDate: 'Nov 27, 2026',
    pickupTime: '02:00 PM',
    packageNote: 'Two packages. Confirm both items.',
    status: 'Picked Up',
  },
  {
    id: 'PICK-004',
    orderId: '#FS-2054',
    sellerName: 'Classic Furniture House',
    sellerType: 'External Seller',
    sellerPhone: '+251 916 333 444',
    pickupAddress: 'Megenagna, Addis Ababa',
    customerName: 'Dawit Alemu',
    customerPhone: '+251 917 333 555',
    destination: 'Adama, Oromia',
    productName: 'Office Desk and Chair',
    quantity: 2,
    requestDate: 'Nov 27, 2026',
    pickupTime: '09:00 AM',
    packageNote: 'Seller has not confirmed readiness.',
    status: 'Delayed',
  },
  {
    id: 'PICK-005',
    orderId: '#FS-2055',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    sellerPhone: '+251 911 000 111',
    pickupAddress: 'Furniture Studio Warehouse, Addis Ababa',
    customerName: 'Samuel Bekele',
    customerPhone: '+251 918 444 666',
    destination: 'Kazanchis, Addis Ababa',
    productName: 'Modern Office Chair',
    quantity: 1,
    requestDate: 'Nov 26, 2026',
    pickupTime: '04:00 PM',
    packageNote: 'Package is ready for collection.',
    status: 'Picked Up',
  },
]

const statusOptions: PickupStatus[] = [
  'Pending',
  'Ready for Pickup',
  'Picked Up',
  'Delayed',
  'Cancelled',
]

function PickupManagement() {
  const [requests, setRequests] = useState<PickupRequest[]>(initialPickupRequests)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sellerFilter, setSellerFilter] = useState('All')
  const [selectedRequest, setSelectedRequest] = useState<PickupRequest | null>(null)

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

  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((item) => item.status === 'Pending').length,
      ready: requests.filter((item) => item.status === 'Ready for Pickup').length,
      pickedUp: requests.filter((item) => item.status === 'Picked Up').length,
    }
  }, [requests])

  const updatePickupStatus = (id: string, status: PickupStatus) => {
    const confirmed = window.confirm(
      status === 'Picked Up'
        ? 'Confirm that you have collected this package from the seller?'
        : `Change pickup status to "${status}"?`
    )

    if (!confirmed) return

    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    )

    setSelectedRequest((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    )
  }

  const getStatusClass = (status: PickupStatus) => {
    switch (status) {
      case 'Ready for Pickup':
        return 'ready'
      case 'Picked Up':
        return 'picked-up'
      case 'Delayed':
        return 'delayed'
      case 'Cancelled':
        return 'cancelled'
      default:
        return 'pending'
    }
  }

  const getNextAction = (status: PickupStatus) => {
    if (status === 'Ready for Pickup') return 'Confirm Pickup'
    if (status === 'Pending') return 'View Details'
    if (status === 'Delayed') return 'View Details'
    return 'View Details'
  }

  const handlePickupAction = (request: PickupRequest) => {
    if (request.status === 'Ready for Pickup') {
      updatePickupStatus(request.id, 'Picked Up')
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
              <p>Manage packages waiting to be collected from sellers and warehouses.</p>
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
            <small>All assigned pickup requests</small>
          </div>
        </div>

        <div className="pickup-stat-card">
          <div className="pickup-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Requests</span>
            <h3>{stats.pending}</h3>
            <small>Waiting for seller readiness</small>
          </div>
        </div>

        <div className="pickup-stat-card">
          <div className="pickup-stat-icon ready">
            <Package size={21} />
          </div>
          <div>
            <span>Ready for Pickup</span>
            <h3>{stats.ready}</h3>
            <small>Available for collection</small>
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
            Only collect packages marked Ready for Pickup. Check the product
            quantity and package condition before confirming collection.
          </p>
        </div>
      </div>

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
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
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
          <p>Review seller pickup requests and update collection status.</p>
        </div>
        <span>{filteredRequests.length} requests found</span>
      </div>

      <div className="pickup-requests-grid">
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => (
            <article className="pickup-request-card" key={request.id}>
              <div className="pickup-card-top">
                <div>
                  <span className="pickup-request-id">{request.id}</span>
                  <h3>{request.orderId}</h3>
                </div>

                <span className={`pickup-status-badge ${getStatusClass(request.status)}`}>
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
                <a
                  href={`tel:${request.customerPhone.replace(/\s/g, '')}`}
                  className="pickup-call-button"
                  title="Call customer"
                >
                  <Phone size={15} />
                </a>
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

                {request.status === 'Ready for Pickup' ? (
                  <button
                    type="button"
                    className="pickup-confirm-button"
                    onClick={() => handlePickupAction(request)}
                  >
                    <CheckCircle2 size={16} />
                    Confirm Pickup
                    <ArrowRight size={15} />
                  </button>
                ) : request.status === 'Picked Up' ? (
                  <span className="pickup-completed-label">
                    <CheckCircle2 size={16} />
                    Collected
                  </span>
                ) : (
                  <button
                    type="button"
                    className="pickup-waiting-button"
                    onClick={() => setSelectedRequest(request)}
                  >
                    View Status
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="pickup-empty-state">
            <div className="pickup-empty-icon">
              <Package size={30} />
            </div>
            <h3>No pickup requests found</h3>
            <p>Try changing your search term or selected filters.</p>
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
              <strong className={`pickup-status-badge ${getStatusClass(selectedRequest.status)}`}>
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
                  <strong>{selectedRequest.sellerPhone}</strong>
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
                  <strong>{selectedRequest.customerPhone}</strong>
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

              {selectedRequest.status === 'Ready for Pickup' && (
                <button
                  type="button"
                  className="pickup-confirm-button"
                  onClick={() => updatePickupStatus(selectedRequest.id, 'Picked Up')}
                >
                  <CheckCircle2 size={16} />
                  Confirm Collection
                </button>
              )}

              {selectedRequest.status === 'Pending' && (
                <span className="pickup-modal-note">
                  Waiting for seller readiness
                </span>
              )}

              {selectedRequest.status === 'Delayed' && (
                <span className="pickup-modal-note">
                  Contact the seller for an update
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
