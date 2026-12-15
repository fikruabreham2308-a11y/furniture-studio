
import { useEffect, useMemo, useState } from 'react'

import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'
import {
  Search,
  MapPin,
  MapPinned,
  Navigation,
  Route,
  Truck,
  Store,
  UserRound,
  Phone,
  CalendarDays,
  Clock,
  Eye,
  X,
  ExternalLink,
  LocateFixed,
  CheckCircle2,
  Filter,
  Layers,
  Compass,
} from 'lucide-react'

import './RouteLocation.css'

type RouteStatus =
  | 'Assigned'
  | 'Accepted'
  | 'Picked Up'
  | 'In Transit'
  | 'Arrived'
  | 'Delivered'
  | 'Failed'
  | 'Cancelled'

interface PickupStop {
  sellerName: string
  sellerType: 'External Seller' | 'Furniture Studio'
  address: string
  landmark: string
  contactName: string
  phone: string
  products: string
  status: 'Pending' | 'Ready for Pickup' | 'Picked Up'
}

interface DeliveryRoute {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  destination: string
  destinationLandmark: string
  region: string
  city: string
  subCity: string
  deliveryInstructions: string
  pickups: PickupStop[]
  status: RouteStatus
  deliveryDate: string
  deliveryTime: string
  distance: string
  estimatedTime: string
}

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
]

const validStatuses: RouteStatus[] = [
  'Assigned',
  'Accepted',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
  'Cancelled',
]

function getText(value: unknown, fallback = 'Not available'): string {
  if (typeof value === 'string' && value.trim()) {
    return value.trim()
  }

  if (typeof value === 'number') {
    return String(value)
  }

  return fallback
}

function formatDate(value: unknown): string {
  if (!value) return 'Not scheduled'

  try {
    let date: Date

    if (
      typeof value === 'object' &&
      value !== null &&
      'toDate' in value &&
      typeof value.toDate === 'function'
    ) {
      date = value.toDate()
    } else {
      date = new Date(value as string | number)
    }

    if (Number.isNaN(date.getTime())) {
      return getText(value, 'Not scheduled')
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return 'Not scheduled'
  }
}

function getRouteStatus(value: unknown): RouteStatus {
  if (
    typeof value === 'string' &&
    validStatuses.includes(value as RouteStatus)
  ) {
    return value as RouteStatus
  }

  return 'Assigned'
}

function getPickupStatus(
  status: RouteStatus,
): PickupStop['status'] {
  if (
    ['Picked Up', 'In Transit', 'Arrived', 'Delivered'].includes(status)
  ) {
    return 'Picked Up'
  }

  if (status === 'Assigned' || status === 'Accepted') {
    return 'Ready for Pickup'
  }

  return 'Pending'
}

function getStatusClass(status: RouteStatus) {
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

function mapAssignmentToRoute(
  id: string,
  data: Record<string, unknown>,
): DeliveryRoute {
  const status = getRouteStatus(data.status)

  const sellerType =
    data.sellerType === 'External Seller'
      ? 'External Seller'
      : 'Furniture Studio'

  const rawOrderId = getText(data.orderId, 'Unknown Order')

  const orderId = rawOrderId.startsWith('#')
    ? rawOrderId
    : `#${rawOrderId}`

  const productName = getText(data.productName, 'Product not specified')
  const itemSummary = getText(data.itemSummary, productName)
  const quantity = data.quantity

  const products =
    quantity !== undefined && quantity !== null
      ? `${itemSummary} (Quantity: ${quantity})`
      : itemSummary

  const customerName = getText(
    data.customerName || data.customer,
    'Customer not provided',
  )

  const pickup: PickupStop = {
    sellerName: getText(data.sellerName, 'Seller not provided'),
    sellerType,
    address: getText(data.pickupLocation, 'Not provided'),
    landmark: getText(data.pickupLandmark || data.landmark),
    contactName: getText(data.sellerName, 'Not provided'),
    phone: getText(data.sellerPhone),
    products,
    status: getPickupStatus(status),
  }

  return {
    id: `ROUTE-${id.slice(0, 8).toUpperCase()}`,
    orderId,
    customerName,
    customerPhone: getText(data.customerPhone),
    destination: getText(data.destination, 'Destination not provided'),
    destinationLandmark: getText(data.destinationLandmark || data.landmark),
    region: getText(data.region),
    city: getText(data.city),
    subCity: getText(data.subCity),
    deliveryInstructions: getText(data.deliveryInstructions),
    pickups: [pickup],
    status,
    deliveryDate: formatDate(data.date),
    deliveryTime: getText(data.deliveryTime, 'Not scheduled'),
    distance: getText(data.distance),
    estimatedTime: getText(data.estimatedTime),
  }
}

function openGoogleMaps(address: string) {
  if (!address || address === 'Not provided' ||
      address === 'Not available' ||
      address === 'Destination not provided') {
    return
  }

  const params = new URLSearchParams({
    api: '1',
    query: address,
  })

  window.open(
    `https://www.google.com/maps/search/?${params.toString()}`,
    '_blank',
    'noopener,noreferrer',
  )
}

function openRouteDirections(route: DeliveryRoute) {
  const destination = route.destination

  if (
    !destination ||
    destination === 'Destination not provided'
  ) {
    return
  }

  const origin = route.pickups[0]?.address

  if (!origin || origin === 'Not provided') {
    openGoogleMaps(destination)
    return
  }

  const params = new URLSearchParams({
    api: '1',
    origin,
    destination,
    travelmode: 'driving',
  })

  window.open(
    `https://www.google.com/maps/dir/?${params.toString()}`,
    '_blank',
    'noopener,noreferrer',
  )
}

function RouteLocation() {
  const { firebaseUser } = useAuth()

  const [routes, setRoutes] = useState<DeliveryRoute[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedRoute, setSelectedRoute] =
    useState<DeliveryRoute | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // =====================================
  // FIRESTORE REAL-TIME ROUTE LISTENER
  // =====================================

  useEffect(() => {
    if (!firebaseUser) {
      setRoutes([])
      setLoading(false)
      setError('Please sign in to view your assigned routes.')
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
        const routeData = snapshot.docs.map((document) =>
          mapAssignmentToRoute(
            document.id,
            document.data() as Record<string, unknown>,
          ),
        )

        setRoutes(routeData)
        setLoading(false)
        setError('')
      },
      (firebaseError) => {
        console.error(
          'Route Location Firestore error:',
          firebaseError,
        )

        setError(
          'Unable to load your delivery routes. Please check your connection or permissions.',
        )

        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [firebaseUser])

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredRoutes = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return routes.filter((route) => {
      const matchesSearch =
        route.orderId.toLowerCase().includes(search) ||
        route.customerName.toLowerCase().includes(search) ||
        route.destination.toLowerCase().includes(search) ||
        route.id.toLowerCase().includes(search) ||
        route.pickups.some(
          (pickup) =>
            pickup.sellerName.toLowerCase().includes(search) ||
            pickup.address.toLowerCase().includes(search),
        )

      const matchesStatus =
        selectedStatus === 'All' ||
        route.status === selectedStatus

      return matchesSearch && matchesStatus
    })
  }, [routes, searchTerm, selectedStatus])

  // =====================================
  // STATISTICS
  // =====================================

  const activeRoutes = routes.filter(
    (route) =>
      !['Delivered', 'Failed', 'Cancelled'].includes(route.status),
  ).length

  const completedRoutes = routes.filter(
    (route) => route.status === 'Delivered',
  ).length

  const pendingPickupStops = routes.reduce(
    (total, route) =>
      total +
      route.pickups.filter(
        (pickup) =>
          pickup.status === 'Pending' ||
          pickup.status === 'Ready for Pickup',
      ).length,
    0,
  )

  return (
    <section className="route-location-section">

      {/* PAGE HEADER */}
      <div className="route-location-header">
        <div className="route-location-heading">
          <div className="route-location-icon">
            <Route size={23} />
          </div>

          <div>
            <h2>Route & Location</h2>
            <p>
              Manage pickup locations, customer destinations and
              assigned delivery routes.
            </p>
          </div>
        </div>

        <div className="route-location-label">
          <Navigation size={15} />
          Route Planning
        </div>
      </div>

      {/* STATISTICS */}
      <div className="route-location-stats">

        <div className="route-location-stat">
          <div className="route-location-stat-icon total">
            <Route size={21} />
          </div>

          <div>
            <span>Total Routes</span>
            <h3>{routes.length}</h3>
            <small>Assigned delivery routes</small>
          </div>
        </div>

        <div className="route-location-stat">
          <div className="route-location-stat-icon active">
            <Truck size={21} />
          </div>

          <div>
            <span>Active Routes</span>
            <h3>{activeRoutes}</h3>
            <small>Not yet completed</small>
          </div>
        </div>

        <div className="route-location-stat">
          <div className="route-location-stat-icon completed">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Completed Routes</span>
            <h3>{completedRoutes}</h3>
            <small>Successfully delivered</small>
          </div>
        </div>

        <div className="route-location-stat">
          <div className="route-location-stat-icon pickup">
            <Store size={21} />
          </div>

          <div>
            <span>Pending Pickups</span>
            <h3>{pendingPickupStops}</h3>
            <small>Pickup stops requiring action</small>
          </div>
        </div>

      </div>

      {/* ROUTE INFORMATION NOTICE */}
      <div className="route-location-notice">
        <div className="route-location-notice-icon">
          <Compass size={19} />
        </div>

        <div>
          <strong>Multi-Vendor Route Management</strong>
          <p>
            One customer order may contain products from multiple sellers.
            Check every pickup location before travelling to the
            customer's destination.
          </p>
        </div>
      </div>

      {/* MAP INFORMATION PANEL */}
      <div className="route-location-map-panel">

        <div className="route-location-map-top">
          <div>
            <span className="route-location-map-eyebrow">
              LOCATION SERVICES
            </span>
            <h3>Delivery Navigation</h3>
            <p>
              Open pickup and customer locations using Google Maps.
            </p>
          </div>

          <div className="route-location-map-icon">
            <MapPinned size={25} />
          </div>
        </div>

        <div className="route-location-map-placeholder">
          <div className="route-location-map-placeholder-icon">
            <MapPin size={31} />
          </div>

          <h4>Route Map Integration</h4>

          <p>
            Interactive maps and live GPS tracking will be connected
            in a future integration.
          </p>

          <span>
            <LocateFixed size={14} />
            Live location is not enabled yet
          </span>
        </div>

        <div className="route-location-map-footer">
          <div>
            <span className="route-location-map-dot pickup-dot" />
            Seller Pickup Location
          </div>

          <div>
            <span className="route-location-map-dot destination-dot" />
            Customer Destination
          </div>

          <div>
            <span className="route-location-map-dot route-dot" />
            Delivery Route
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="route-location-toolbar">

        <div className="route-location-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by order, customer, seller or destination..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="route-location-filter">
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

      {/* LOADING AND ERROR */}
      {loading && (
        <p role="status">
          Loading your assigned delivery routes...
        </p>
      )}

      {error && (
        <p role="alert">
          {error}
        </p>
      )}

      {/* ROUTE LIST HEADER */}
      <div className="route-location-list-header">
        <div>
          <h3>Assigned Delivery Routes</h3>
          <p>
            View pickup stops and customer destinations.
          </p>
        </div>

        <span>{filteredRoutes.length} Routes</span>
      </div>

      {/* ROUTE CARDS */}
      <div className="route-location-grid">

        {!loading && !error && filteredRoutes.length > 0 ? (
          filteredRoutes.map((route) => (
            <article
              className="route-location-card"
              key={route.id}
            >

              {/* CARD HEADER */}
              <div className="route-location-card-top">

                <div>
                  <span>{route.id}</span>
                  <h3>{route.orderId}</h3>
                </div>

                <span
                  className={`route-location-status ${getStatusClass(route.status)}`}
                >
                  {route.status}
                </span>

              </div>

              {/* CUSTOMER */}
              <div className="route-location-customer">

                <div className="route-location-customer-icon">
                  <UserRound size={19} />
                </div>

                <div>
                  <span>Delivery Customer</span>
                  <strong>{route.customerName}</strong>
                  <small>{route.customerPhone}</small>
                </div>

                {route.customerPhone !== 'Not available' && (
                  <a
                    href={`tel:${route.customerPhone.replace(/\s/g, '')}`}
                    className="route-location-call"
                    aria-label={`Call ${route.customerName}`}
                  >
                    <Phone size={16} />
                  </a>
                )}

              </div>

              {/* ROUTE STOPS */}
              <div className="route-location-stops">

                <div className="route-location-stops-heading">
                  <Layers size={15} />
                  <strong>Route Stops</strong>
                  <span>{route.pickups.length + 1} Locations</span>
                </div>

                {route.pickups.map((pickup, index) => (
                  <div
                    className="route-location-stop"
                    key={`${route.id}-${index}`}
                  >

                    <div className="route-location-stop-marker pickup">
                      <Store size={14} />
                    </div>

                    <div className="route-location-stop-content">

                      <span>
                        PICKUP {index + 1}
                      </span>

                      <strong>{pickup.sellerName}</strong>

                      <p>{pickup.address}</p>

                      <small>
                        {pickup.products}
                      </small>

                    </div>

                    <span
                      className={`route-location-pickup-status ${pickup.status === 'Picked Up' ? 'picked-up' : pickup.status === 'Ready for Pickup' ? 'ready' : 'pending'}`}
                    >
                      {pickup.status}
                    </span>

                  </div>
                ))}

                <div className="route-location-stop destination">

                  <div className="route-location-stop-marker destination">
                    <MapPin size={15} />
                  </div>

                  <div className="route-location-stop-content">

                    <span>FINAL DESTINATION</span>

                    <strong>{route.destination}</strong>

                    <p>{route.destinationLandmark}</p>

                    <small>
                      {route.customerName}
                    </small>

                  </div>

                </div>

              </div>

              {/* ROUTE META */}
              <div className="route-location-meta">

                <div>
                  <CalendarDays size={15} />
                  <span>{route.deliveryDate}</span>
                </div>

                <div>
                  <Clock size={15} />
                  <span>{route.deliveryTime}</span>
                </div>

                <div>
                  <Navigation size={15} />
                  <span>{route.distance}</span>
                </div>

                <div>
                  <Truck size={15} />
                  <span>{route.estimatedTime}</span>
                </div>

              </div>

              {/* ACTIONS */}
              <div className="route-location-actions">

                <button
                  type="button"
                  className="route-location-view"
                  onClick={() => setSelectedRoute(route)}
                >
                  <Eye size={15} />
                  Route Details
                </button>

                <button
                  type="button"
                  className="route-location-navigate"
                  onClick={() => openRouteDirections(route)}
                  disabled={
                    route.destination === 'Destination not provided'
                  }
                >
                  <Navigation size={15} />
                  Open Directions
                  <ExternalLink size={13} />
                </button>

              </div>

            </article>
          ))
        ) : (
          !loading &&
          !error && (
            <div className="route-location-empty">
              <div>
                <Route size={30} />
              </div>

              <h3>No Routes Found</h3>

              <p>
                No delivery routes match your search or selected filter.
              </p>
            </div>
          )
        )}

      </div>

      {/* ROUTE DETAILS MODAL */}
      {selectedRoute && (
        <div
          className="route-location-modal-overlay"
          onClick={() => setSelectedRoute(null)}
        >
          <div
            className="route-location-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="route-location-modal-header">

              <div>
                <span>Delivery Route Details</span>
                <h3>{selectedRoute.orderId}</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRoute(null)}
                aria-label="Close route details"
              >
                <X size={19} />
              </button>

            </div>

            <div className="route-location-modal-status">
              <span>Current Delivery Status</span>

              <span
                className={`route-location-status ${getStatusClass(selectedRoute.status)}`}
              >
                {selectedRoute.status}
              </span>
            </div>

            <div className="route-location-modal-body">

              {/* CUSTOMER DETAILS */}
              <div className="route-location-detail-group">

                <h4>
                  <UserRound size={17} />
                  Customer Information
                </h4>

                <div>
                  <span>Customer Name</span>
                  <strong>{selectedRoute.customerName}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedRoute.customerPhone}</strong>
                </div>

                <div>
                  <span>Region</span>
                  <strong>{selectedRoute.region}</strong>
                </div>

                <div>
                  <span>City</span>
                  <strong>{selectedRoute.city}</strong>
                </div>

                <div>
                  <span>Sub-City</span>
                  <strong>{selectedRoute.subCity}</strong>
                </div>

              </div>

              {/* PICKUP DETAILS */}
              <div className="route-location-detail-group">

                <h4>
                  <Store size={17} />
                  Seller Pickup Locations
                </h4>

                {selectedRoute.pickups.map((pickup, index) => (
                  <div
                    className="route-location-modal-pickup"
                    key={`${selectedRoute.id}-modal-${index}`}
                  >

                    <strong>
                      {index + 1}. {pickup.sellerName}
                    </strong>

                    <span>{pickup.sellerType}</span>

                    <span>{pickup.address}</span>

                    <span>Landmark: {pickup.landmark}</span>

                    <span>Contact: {pickup.contactName}</span>

                    <span>Phone: {pickup.phone}</span>

                    <span>Products: {pickup.products}</span>

                    <span>Pickup Status: {pickup.status}</span>

                    <button
                      type="button"
                      onClick={() => openGoogleMaps(pickup.address)}
                    >
                      <MapPin size={14} />
                      Open Pickup Location
                      <ExternalLink size={12} />
                    </button>

                  </div>
                ))}

              </div>

              {/* DESTINATION */}
              <div className="route-location-detail-group">

                <h4>
                  <MapPinned size={17} />
                  Customer Destination
                </h4>

                <div>
                  <span>Destination</span>
                  <strong>{selectedRoute.destination}</strong>
                </div>

                <div>
                  <span>Landmark</span>
                  <strong>{selectedRoute.destinationLandmark}</strong>
                </div>

                <div>
                  <span>Delivery Instructions</span>
                  <strong>{selectedRoute.deliveryInstructions}</strong>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openGoogleMaps(selectedRoute.destination)
                  }
                  disabled={
                    selectedRoute.destination === 'Destination not provided'
                  }
                >
                  <Navigation size={15} />
                  Open Customer Destination
                  <ExternalLink size={13} />
                </button>

              </div>

              {/* ROUTE INFORMATION */}
              <div className="route-location-detail-group">

                <h4>
                  <Truck size={17} />
                  Route Information
                </h4>

                <div>
                  <span>Delivery Date</span>
                  <strong>{selectedRoute.deliveryDate}</strong>
                </div>

                <div>
                  <span>Scheduled Time</span>
                  <strong>{selectedRoute.deliveryTime}</strong>
                </div>

                <div>
                  <span>Estimated Distance</span>
                  <strong>{selectedRoute.distance}</strong>
                </div>

                <div>
                  <span>Estimated Travel Time</span>
                  <strong>{selectedRoute.estimatedTime}</strong>
                </div>

              </div>

            </div>

            <div className="route-location-modal-footer">

              <button
                type="button"
                className="route-location-modal-directions"
                onClick={() => openRouteDirections(selectedRoute)}
                disabled={
                  selectedRoute.destination === 'Destination not provided'
                }
              >
                <Navigation size={15} />
                Open Full Route
              </button>

              <button
                type="button"
                className="route-location-modal-close"
                onClick={() => setSelectedRoute(null)}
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

export default RouteLocation
