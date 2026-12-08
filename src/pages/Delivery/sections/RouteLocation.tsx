
import { useMemo, useState } from 'react'
import {
  Search,
  MapPin,
  MapPinned,
  Navigation,
  Route,
  Truck,
  Package,
  Store,
  UserRound,
  Phone,
  CalendarDays,
  Clock,
  Eye,
  X,
  ExternalLink,
  LocateFixed,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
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

const initialRoutes: DeliveryRoute[] = [
  {
    id: 'ROUTE-001',
    orderId: '#FS-2041',
    customerName: 'Abebe Kebede',
    customerPhone: '+251 911 234 567',
    destination: 'Bole, Addis Ababa',
    destinationLandmark: 'Near Bole Medhanialem Church',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    subCity: 'Bole',
    deliveryInstructions: 'Please call before arriving. The building has a blue entrance.',
    pickups: [
      {
        sellerName: 'Modern Living Furniture',
        sellerType: 'External Seller',
        address: 'Bole Road, Addis Ababa',
        landmark: 'Near Edna Mall',
        contactName: 'Seller Representative',
        phone: '+251 911 111 222',
        products: 'Modern Luxury Sofa',
        status: 'Picked Up',
      },
      {
        sellerName: 'Furniture Studio',
        sellerType: 'Furniture Studio',
        address: 'Megenagna, Addis Ababa',
        landmark: 'Near Megenagna Bus Station',
        contactName: 'Warehouse Manager',
        phone: '+251 922 222 333',
        products: 'Wooden Coffee Table',
        status: 'Picked Up',
      },
    ],
    status: 'In Transit',
    deliveryDate: 'Nov 28, 2026',
    deliveryTime: '10:30 AM',
    distance: '12 km',
    estimatedTime: '35 minutes',
  },
  {
    id: 'ROUTE-002',
    orderId: '#FS-2042',
    customerName: 'Mekdes Tadesse',
    customerPhone: '+251 922 345 678',
    destination: 'Adama, Oromia',
    destinationLandmark: 'Near Adama University',
    region: 'Oromia',
    city: 'Adama',
    subCity: 'Bole Area',
    deliveryInstructions: 'Contact me when you reach the main road.',
    pickups: [
      {
        sellerName: 'Furniture Studio',
        sellerType: 'Furniture Studio',
        address: 'Furniture Studio Warehouse, Addis Ababa',
        landmark: 'Main warehouse entrance',
        contactName: 'Warehouse Manager',
        phone: '+251 922 222 333',
        products: 'Wooden Dining Table',
        status: 'Ready for Pickup',
      },
    ],
    status: 'Accepted',
    deliveryDate: 'Nov 28, 2026',
    deliveryTime: '12:00 PM',
    distance: '99 km',
    estimatedTime: '2 hours',
  },
  {
    id: 'ROUTE-003',
    orderId: '#FS-2043',
    customerName: 'Hana Girma',
    customerPhone: '+251 933 456 789',
    destination: 'Piassa, Addis Ababa',
    destinationLandmark: 'Near St. George Cathedral',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    subCity: 'Arada',
    deliveryInstructions: 'Please ask for the reception desk when you arrive.',
    pickups: [
      {
        sellerName: 'Royal Home Decor',
        sellerType: 'External Seller',
        address: 'Piassa Market Area, Addis Ababa',
        landmark: 'Near the main market entrance',
        contactName: 'Store Manager',
        phone: '+251 933 333 444',
        products: 'Luxury Bedroom Set',
        status: 'Picked Up',
      },
    ],
    status: 'Arrived',
    deliveryDate: 'Nov 28, 2026',
    deliveryTime: '1:30 PM',
    distance: '8 km',
    estimatedTime: '25 minutes',
  },
  {
    id: 'ROUTE-004',
    orderId: '#FS-2044',
    customerName: 'Dawit Alemu',
    customerPhone: '+251 944 567 890',
    destination: 'CMC, Addis Ababa',
    destinationLandmark: 'Near CMC Michael Church',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    subCity: 'Yeka',
    deliveryInstructions: 'Call my phone when you reach the gate.',
    pickups: [
      {
        sellerName: 'Furniture Studio',
        sellerType: 'Furniture Studio',
        address: 'Furniture Studio Warehouse, Addis Ababa',
        landmark: 'Main warehouse entrance',
        contactName: 'Warehouse Manager',
        phone: '+251 922 222 333',
        products: 'Executive Office Chair',
        status: 'Picked Up',
      },
    ],
    status: 'Delivered',
    deliveryDate: 'Nov 27, 2026',
    deliveryTime: '3:00 PM',
    distance: '15 km',
    estimatedTime: '40 minutes',
  },
  {
    id: 'ROUTE-005',
    orderId: '#FS-2045',
    customerName: 'Samuel Bekele',
    customerPhone: '+251 955 678 901',
    destination: 'Bahir Dar, Amhara',
    destinationLandmark: 'Near Bahir Dar Stadium',
    region: 'Amhara',
    city: 'Bahir Dar',
    subCity: 'Central Area',
    deliveryInstructions: 'Customer requested delivery after 2:00 PM.',
    pickups: [
      {
        sellerName: 'Classic Furniture House',
        sellerType: 'External Seller',
        address: 'Megenagna, Addis Ababa',
        landmark: 'Near Megenagna Bus Station',
        contactName: 'Store Manager',
        phone: '+251 955 555 666',
        products: 'Classic Wooden Wardrobe',
        status: 'Ready for Pickup',
      },
    ],
    status: 'Assigned',
    deliveryDate: 'Nov 28, 2026',
    deliveryTime: '2:30 PM',
    distance: '565 km',
    estimatedTime: '8 hours',
  },
]

const statusOptions = [
  'All',
  'Assigned',
  'Accepted',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
]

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
    default:
      return 'assigned'
  }
}

function openGoogleMaps(address: string) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

function RouteLocation() {
  const [routes] = useState<DeliveryRoute[]>(initialRoutes)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedRoute, setSelectedRoute] =
    useState<DeliveryRoute | null>(null)

  const filteredRoutes = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return routes.filter((route) => {
      const matchesSearch =
        route.orderId.toLowerCase().includes(search) ||
        route.customerName.toLowerCase().includes(search) ||
        route.destination.toLowerCase().includes(search) ||
        route.id.toLowerCase().includes(search) ||
        route.pickups.some((pickup) =>
          pickup.sellerName.toLowerCase().includes(search) ||
          pickup.address.toLowerCase().includes(search),
        )

      const matchesStatus =
        selectedStatus === 'All' || route.status === selectedStatus

      return matchesSearch && matchesStatus
    })
  }, [routes, searchTerm, selectedStatus])

  const activeRoutes = routes.filter(
    (route) =>
      !['Delivered', 'Failed'].includes(route.status),
  ).length

  const completedRoutes = routes.filter(
    (route) => route.status === 'Delivered',
  ).length

  const totalPickupStops = routes.reduce(
    (total, route) => total + route.pickups.length,
    0,
  )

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

        {filteredRoutes.length > 0 ? (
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

                <a
                  href={`tel:${route.customerPhone.replace(/\s/g, '')}`}
                  className="route-location-call"
                  aria-label={`Call ${route.customerName}`}
                >
                  <Phone size={16} />
                </a>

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
                  onClick={() => {
                    const destination = encodeURIComponent(
                      route.destination,
                    )

                    const origin = encodeURIComponent(
                      route.pickups[0]?.address || route.destination,
                    )

                    const waypoints = route.pickups
                      .slice(1)
                      .map((pickup) => encodeURIComponent(pickup.address))
                      .join('|')

                    const waypointQuery = waypoints
                      ? `&waypoints=${waypoints}`
                      : ''

                    const url =
                      `https://www.google.com/maps/dir/?api=1&origin=${origin}` +
                      `&destination=${destination}${waypointQuery}&travelmode=driving`

                    window.open(
                      url,
                      '_blank',
                      'noopener,noreferrer',
                    )
                  }}
                >
                  <Navigation size={15} />
                  Open Directions
                  <ExternalLink size={13} />
                </button>

              </div>

            </article>
          ))
        ) : (
          <div className="route-location-empty">
            <div>
              <Route size={30} />
            </div>

            <h3>No Routes Found</h3>

            <p>
              No delivery routes match your search or selected filter.
            </p>
          </div>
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
                  onClick={() => openGoogleMaps(
                    `${selectedRoute.destination}, ${selectedRoute.city}, ${selectedRoute.region}, Ethiopia`,
                  )}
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
                onClick={() => {
                  const destination = encodeURIComponent(
                    `${selectedRoute.destination}, ${selectedRoute.city}, Ethiopia`,
                  )

                  const origin = encodeURIComponent(
                    selectedRoute.pickups[0]?.address || selectedRoute.destination,
                  )

                  const waypoints = selectedRoute.pickups
                    .slice(1)
                    .map((pickup) => encodeURIComponent(pickup.address))
                    .join('|')

                  const waypointQuery = waypoints
                    ? `&waypoints=${waypoints}`
                    : ''

                  const url =
                    `https://www.google.com/maps/dir/?api=1&origin=${origin}` +
                    `&destination=${destination}${waypointQuery}&travelmode=driving`

                  window.open(url, '_blank', 'noopener,noreferrer')
                }}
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
