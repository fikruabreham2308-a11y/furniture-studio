import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Users,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Package,
  Store,
  CalendarDays,
  Eye,
  X,
  MapPinned,
  Truck,
  ClipboardList,
  MessageSquare,
  Filter,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import './CustomerInformation.css'

type CustomerDeliveryStatus =
  | 'Assigned'
  | 'Accepted'
  | 'Picked Up'
  | 'In Transit'
  | 'Arrived'
  | 'Delivered'
  | 'Failed'
  | 'Cancelled'

const statusOptions = [
  'All',
  'Assigned',
  'Accepted',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
  'Cancelled',
] as const

interface CustomerDelivery {
  id: string
  orderId: string
  customerName: string
  phone: string
  email: string
  region: string
  city: string
  subCity: string
  street: string
  landmark: string
  fullAddress: string
  deliveryInstructions: string
  sellerName: string
  sellerType: 'External Seller' | 'Furniture Studio'
  productName: string
  quantity: number
  deliveryDate: string
  deliveryTime: string
  status: CustomerDeliveryStatus
  deliveryFee: number | null
}

function getStatusClass(status: CustomerDeliveryStatus) {
  switch (status) {
    case 'Assigned':
      return 'assigned'
    case 'Accepted':
      return 'accepted'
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
    case 'Cancelled':
      return 'cancelled'
    default:
      return 'assigned'
  }
}

function CustomerInformation() {
  const { firebaseUser } = useAuth()

  const [customers, setCustomers] = useState<CustomerDelivery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerDelivery | null>(null)

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setCustomers([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const assignmentsQuery = query(
      collection(db, 'deliveryAssignments'),
      where('deliveryAgentId', '==', firebaseUser.uid),
    )

    const unsubscribe = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const realCustomers: CustomerDelivery[] =
          snapshot.docs.map((document) => {
            const data = document.data()

            return {
              id: document.id,
              orderId: data.orderId || 'Not provided',

              customerName:
                data.customerName ||
                data.customer ||
                'Not provided',

              phone: data.customerPhone || 'Not provided',

              email: data.customerEmail || 'Not provided',

              region: data.region || 'Not provided',
              city: data.city || 'Not provided',
              subCity: data.subCity || 'Not provided',
              street: data.street || 'Not provided',
              landmark: data.landmark || 'Not provided',

              fullAddress:
                data.destination ||
                data.address ||
                'Not provided',

              deliveryInstructions:
                data.deliveryInstructions ||
                data.packageNote ||
                'No special instructions',

              sellerName: data.sellerName || 'Not provided',

              sellerType:
                data.sellerType === 'Furniture Studio'
                  ? 'Furniture Studio'
                  : 'External Seller',

              productName:
                data.productName ||
                data.itemSummary ||
                'Not provided',

              quantity:
                typeof data.quantity === 'number'
                  ? data.quantity
                  : 0,

              deliveryDate:
                data.date || data.deliveryDate || 'Not provided',

              deliveryTime:
                data.deliveryTime ||
                data.estimatedTime ||
                'Not scheduled',

              status: (
                [
                  'Assigned',
                  'Accepted',
                  'Picked Up',
                  'In Transit',
                  'Arrived',
                  'Delivered',
                  'Failed',
                  'Cancelled',
                ].includes(data.status)
                  ? data.status
                  : 'Assigned'
              ) as CustomerDeliveryStatus,

              deliveryFee:
                typeof data.deliveryFee === 'number'
                  ? data.deliveryFee
                  : null,
            }
          })

        setCustomers(realCustomers)
        setLoading(false)
      },
      (firebaseError) => {
        console.error(
          'Customer information error:',
          firebaseError,
        )

        setError(firebaseError.message)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  const filteredCustomers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return customers.filter((customer) => {
      const matchesSearch =
        customer.customerName.toLowerCase().includes(search) ||
        customer.orderId.toLowerCase().includes(search) ||
        customer.phone.toLowerCase().includes(search) ||
        customer.city.toLowerCase().includes(search) ||
        customer.subCity.toLowerCase().includes(search) ||
        customer.sellerName.toLowerCase().includes(search) ||
        customer.productName.toLowerCase().includes(search)

      const matchesStatus =
        selectedStatus === 'All' || customer.status === selectedStatus

      return matchesSearch && matchesStatus
    })
  }, [customers, searchTerm, selectedStatus])

  const activeCustomers = customers.filter(
    (customer) =>
      !['Delivered', 'Failed', 'Cancelled'].includes(customer.status),
  ).length

  const deliveredCustomers = customers.filter(
    (customer) => customer.status === 'Delivered',
  ).length

  const failedCustomers = customers.filter(
    (customer) => customer.status === 'Failed',
  ).length

  const handleCall = (phone: string) => {
    if (!phone || phone === 'Not provided') return
    window.location.href = `tel:${phone.replace(/\s/g, '')}`
  }

  const handleEmail = (email: string) => {
    if (!email || email === 'Not provided') return
    window.location.href = `mailto:${email}`
  }

  return (
    <section className="customer-information-section">

      {/* PAGE HEADER */}
      <div className="customer-information-header">
        <div className="customer-information-heading">
          <div className="customer-information-icon">
            <Users size={23} />
          </div>

          <div>
            <h2>Customer Information</h2>
            <p>
              View customer contact details and delivery destinations
              for your assigned orders.
            </p>
          </div>
        </div>

        <div className="customer-information-label">
          <Truck size={15} />
          Assigned Customers Only
        </div>
      </div>

      {/* STATISTICS */}
      <div className="customer-information-stats">

        <div className="customer-information-stat">
          <div className="customer-information-stat-icon total">
            <Users size={21} />
          </div>

          <div>
            <span>Total Customers</span>
            <h3>{customers.length}</h3>
            <small>All assigned deliveries</small>
          </div>
        </div>

        <div className="customer-information-stat">
          <div className="customer-information-stat-icon active">
            <Truck size={21} />
          </div>

          <div>
            <span>Active Deliveries</span>
            <h3>{activeCustomers}</h3>
            <small>Currently in progress</small>
          </div>
        </div>

        <div className="customer-information-stat">
          <div className="customer-information-stat-icon completed">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Delivered</span>
            <h3>{deliveredCustomers}</h3>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className="customer-information-stat">
          <div className="customer-information-stat-icon failed">
            <AlertCircle size={21} />
          </div>

          <div>
            <span>Failed Deliveries</span>
            <h3>{failedCustomers}</h3>
            <small>Require attention</small>
          </div>
        </div>

      </div>

      {/* PRIVACY NOTICE */}
      <div className="customer-information-notice">
        <div className="customer-information-notice-icon">
          <AlertCircle size={19} />
        </div>

        <div>
          <strong>Customer Privacy & Data Protection</strong>
          <p>
            Customer information is confidential. Use these details
            only to complete your assigned deliveries. Do not share
            customer addresses or contact information with unauthorized people.
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="customer-information-toolbar">

        <div className="customer-information-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by customer, order, phone, seller or location..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="customer-information-filter">
          <Filter size={16} />

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Statuses' : status}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* CUSTOMER LIST HEADER */}
      <div className="customer-information-list-header">
        <div>
          <h3>Assigned Customers</h3>
          <p>
            Customer contact and destination information
          </p>
        </div>

        <span>
          {filteredCustomers.length} Customers
        </span>
      </div>

      {/* CUSTOMER CARDS */}
      <div className="customer-information-grid">

        {loading ? (
          <div className="customer-information-empty">
            <h3>Loading Customer Information...</h3>
            <p>Please wait while we retrieve your assigned customers.</p>
          </div>
        ) : error ? (
          <div className="customer-information-empty">
            <h3>Unable to Load Customers</h3>
            <p>{error}</p>
          </div>
        ) : filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <article
              className="customer-information-card"
              key={customer.id}
            >

              {/* CARD HEADER */}
              <div className="customer-information-card-top">

                <div className="customer-information-avatar">
                  <UserRound size={23} />
                </div>

                <div className="customer-information-card-name">
                  <h3>{customer.customerName}</h3>
                  <span>{customer.orderId}</span>
                </div>

                <span
                  className={`customer-information-status ${getStatusClass(customer.status)}`}
                >
                  {customer.status}
                </span>

              </div>

              {/* CONTACT DETAILS */}
              <div className="customer-information-contact">

                <div>
                  <Phone size={15} />
                  <span>{customer.phone}</span>
                </div>

                <div>
                  <Mail size={15} />
                  <span>{customer.email}</span>
                </div>

              </div>

              {/* ADDRESS */}
              <div className="customer-information-address">

                <div className="customer-information-address-heading">
                  <MapPinned size={17} />
                  <strong>Delivery Destination</strong>
                </div>

                <p>{customer.fullAddress}</p>

                <div className="customer-information-landmark">
                  <MapPin size={14} />
                  <span>{customer.landmark}</span>
                </div>

              </div>

              {/* ORDER DETAILS */}
              <div className="customer-information-order">

                <div>
                  <Store size={15} />
                  <span>{customer.sellerName}</span>
                </div>

                <div>
                  <Package size={15} />
                  <span>
                    {customer.productName} · Qty {customer.quantity}
                  </span>
                </div>

                <div>
                  <CalendarDays size={15} />
                  <span>{customer.deliveryDate}</span>
                </div>

              </div>

              {/* CUSTOMER INSTRUCTIONS */}
              <div className="customer-information-instructions">
                <MessageSquare size={15} />

                <p>
                  {customer.deliveryInstructions}
                </p>
              </div>

              {/* CARD ACTIONS */}
              <div className="customer-information-actions">

                <button
                  type="button"
                  className="customer-information-view"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <Eye size={15} />
                  View Details
                </button>

                <button
                  type="button"
                  className="customer-information-call"
                  onClick={() => handleCall(customer.phone)}
                >
                  <Phone size={15} />
                  Call Customer
                </button>

              </div>

            </article>
          ))
        ) : (
          <div className="customer-information-empty">
            <div>
              <Users size={30} />
            </div>

            <h3>No Customers Found</h3>

            <p>
              No assigned customers match your search or selected filter.
            </p>
          </div>
        )}

      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="customer-information-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-information-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="customer-information-modal-header">

              <div>
                <span>Customer Profile</span>
                <h3>{selectedCustomer.customerName}</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
              >
                <X size={19} />
              </button>

            </div>

            <div className="customer-information-modal-status">
              <span>Delivery Status</span>

              <span
                className={`customer-information-status ${getStatusClass(selectedCustomer.status)}`}
              >
                {selectedCustomer.status}
              </span>
            </div>

            <div className="customer-information-modal-body">

              {/* PERSONAL INFORMATION */}
              <div className="customer-information-detail-group">

                <h4>
                  <UserRound size={17} />
                  Personal Information
                </h4>

                <div>
                  <span>Full Name</span>
                  <strong>{selectedCustomer.customerName}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedCustomer.phone}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>

              </div>

              {/* ADDRESS INFORMATION */}
              <div className="customer-information-detail-group">

                <h4>
                  <MapPin size={17} />
                  Complete Delivery Address
                </h4>

                <div>
                  <span>Region</span>
                  <strong>{selectedCustomer.region}</strong>
                </div>

                <div>
                  <span>City</span>
                  <strong>{selectedCustomer.city}</strong>
                </div>

                <div>
                  <span>Sub-City</span>
                  <strong>{selectedCustomer.subCity}</strong>
                </div>

                <div>
                  <span>Street</span>
                  <strong>{selectedCustomer.street}</strong>
                </div>

                <div>
                  <span>Landmark</span>
                  <strong>{selectedCustomer.landmark}</strong>
                </div>

                <div>
                  <span>Full Address</span>
                  <strong>{selectedCustomer.fullAddress}</strong>
                </div>

              </div>

              {/* ORDER INFORMATION */}
              <div className="customer-information-detail-group">

                <h4>
                  <ClipboardList size={17} />
                  Order Information
                </h4>

                <div>
                  <span>Order Number</span>
                  <strong>{selectedCustomer.orderId}</strong>
                </div>

                <div>
                  <span>Seller</span>
                  <strong>{selectedCustomer.sellerName}</strong>
                </div>

                <div>
                  <span>Seller Type</span>
                  <strong>{selectedCustomer.sellerType}</strong>
                </div>

                <div>
                  <span>Product</span>
                  <strong>{selectedCustomer.productName}</strong>
                </div>

                <div>
                  <span>Quantity</span>
                  <strong>{selectedCustomer.quantity}</strong>
                </div>

                <div>
                  <span>Delivery Date</span>
                  <strong>{selectedCustomer.deliveryDate}</strong>
                </div>

                <div>
                  <span>Delivery Time</span>
                  <strong>{selectedCustomer.deliveryTime}</strong>
                </div>

                <div>
                  <span>Delivery Fee</span>
                  <strong>
                    {selectedCustomer.deliveryFee !== null
                      ? `ETB ${selectedCustomer.deliveryFee.toLocaleString()}`
                      : 'Not provided'}
                  </strong>
                </div>

              </div>

              {/* SPECIAL INSTRUCTIONS */}
              <div className="customer-information-detail-group">

                <h4>
                  <MessageSquare size={17} />
                  Special Delivery Instructions
                </h4>

                <p className="customer-information-modal-instructions">
                  {selectedCustomer.deliveryInstructions}
                </p>

              </div>

            </div>

            {/* MODAL ACTIONS */}
            <div className="customer-information-modal-footer">

              <button
                type="button"
                className="customer-information-modal-email"
                onClick={() => handleEmail(selectedCustomer.email)}
              >
                <Mail size={15} />
                Email Customer
              </button>

              <button
                type="button"
                className="customer-information-modal-call"
                onClick={() => handleCall(selectedCustomer.phone)}
              >
                <Phone size={15} />
                Call Customer
              </button>

              <button
                type="button"
                className="customer-information-modal-close"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </section>
  )
}

export default CustomerInformation

