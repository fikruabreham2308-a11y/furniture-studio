
import {
  Eye,
  MapPin,
  MoreHorizontal,
  Phone,
  Truck,
  PackageCheck,
} from 'lucide-react'
  

import './DeliveryTable.css'
export type DeliveryStatus =
  | 'Assigned'
  | 'Accepted'
  | 'Pending'
  | 'Ready for Pickup'
  | 'Picked Up'
  | 'In Transit'
  | 'Arrived'
  | 'Delivered'
  | 'Failed'
  | 'Cancelled'

export interface DeliveryTableRow {
  id: string
  orderId: string
  customer: string
  customerPhone?: string
  destination: string
  pickupLocation?: string
  date: string
  amount?: string
  status: DeliveryStatus
}

interface DeliveryTableProps {
  title: string
  subtitle?: string
  data: DeliveryTableRow[]
  onView?: (delivery: DeliveryTableRow) => void
  onStatusChange?: (
    delivery: DeliveryTableRow,
    status: DeliveryStatus
  ) => void
  onCall?: (delivery: DeliveryTableRow) => void
  showAmount?: boolean
  showPickup?: boolean
  emptyMessage?: string
}

function DeliveryTable({
  title,
  subtitle,
  data,
  onView,
  onStatusChange,
  onCall,
  showAmount = false,
  showPickup = false,
  emptyMessage = 'No delivery records found.',
}: DeliveryTableProps) {
  const getStatusClass = (status: DeliveryStatus) => {
    switch (status) {
      case 'Delivered':
        return 'delivered'

      case 'In Transit':
      case 'Picked Up':
        return 'in-transit'

      case 'Accepted':
      case 'Ready for Pickup':
      case 'Arrived':
        return 'accepted'

      case 'Assigned':
      case 'Pending':
        return 'pending'

      case 'Failed':
        return 'failed'

      case 'Cancelled':
        return 'cancelled'

      default:
        return 'pending'
    }
  }

  const getNextStatus = (status: DeliveryStatus): DeliveryStatus | null => {
    switch (status) {
      case 'Assigned':
        return 'Accepted'

      case 'Accepted':
        return 'Picked Up'

      case 'Ready for Pickup':
        return 'Picked Up'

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

  const handleNextStatus = (delivery: DeliveryTableRow) => {
    const nextStatus = getNextStatus(delivery.status)

    if (nextStatus && onStatusChange) {
      onStatusChange(delivery, nextStatus)
    }
  }

  return (
    <section className="delivery-table-section">
      <div className="delivery-table-heading">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>

        <span className="delivery-table-count">
          {data.length} Records
        </span>
      </div>

      <div className="delivery-table-wrapper">
        <table className="delivery-table">
          <thead>
            <tr>
              <th>ORDER DETAILS</th>
              <th>CUSTOMER</th>

              {showPickup && <th>PICKUP LOCATION</th>}

              <th>DESTINATION</th>
              <th>DATE</th>

              {showAmount && <th>AMOUNT</th>}

              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((delivery) => {
                const nextStatus = getNextStatus(delivery.status)

                return (
                  <tr key={delivery.id}>
                    <td>
                      <div className="delivery-order-cell">
                        <div className="delivery-order-icon">
                          <Truck size={18} />
                        </div>

                        <div>
                          <strong>{delivery.orderId}</strong>
                          <span>Delivery Order</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="delivery-customer-cell">
                        <strong>{delivery.customer}</strong>

                        {delivery.customerPhone && (
                          <span>
                            <Phone size={12} />
                            {delivery.customerPhone}
                          </span>
                        )}
                      </div>
                    </td>

                    {showPickup && (
                      <td>
                        <div className="delivery-location-cell">
                          <MapPin size={14} />
                          <span>
                            {delivery.pickupLocation || 'Not specified'}
                          </span>
                        </div>
                      </td>
                    )}

                    <td>
                      <div className="delivery-location-cell">
                        <MapPin size={14} />
                        <span>{delivery.destination}</span>
                      </div>
                    </td>

                    <td>
                      <span className="delivery-date-cell">
                        {delivery.date}
                      </span>
                    </td>

                    {showAmount && (
                      <td>
                        <strong className="delivery-amount-cell">
                          {delivery.amount || '—'}
                        </strong>
                      </td>
                    )}

                    <td>
                      <span
                        className={`delivery-status-badge ${getStatusClass(
                          delivery.status
                        )}`}
                      >
                        <span className="delivery-status-dot" />
                        {delivery.status}
                      </span>
                    </td>

                    <td>
                      <div className="delivery-action-buttons">
                        {onView && (
                          <button
                            type="button"
                            className="delivery-action-btn view"
                            title="View details"
                            onClick={() => onView(delivery)}
                          >
                            <Eye size={16} />
                          </button>
                        )}

                        {onCall && delivery.customerPhone && (
                          <button
                            type="button"
                            className="delivery-action-btn call"
                            title="Contact customer"
                            onClick={() => onCall(delivery)}
                          >
                            <Phone size={16} />
                          </button>
                        )}

                        {nextStatus && onStatusChange && (
                          <button
                            type="button"
                            className="delivery-action-btn update"
                            title={`Update to ${nextStatus}`}
                            onClick={() => handleNextStatus(delivery)}
                          >
                            <PackageCheck size={16} />
                          </button>
                        )}

                        {!onView && !onCall && !onStatusChange && (
                          <button
                            type="button"
                            className="delivery-action-btn"
                            title="No actions available"
                            disabled
                          >
                            <MoreHorizontal size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={
                    6 +
                    (showPickup ? 1 : 0) +
                    (showAmount ? 1 : 0)
                  }
                  className="delivery-table-empty"
                >
                  <div>
                    <PackageCheck size={30} />
                    <strong>{emptyMessage}</strong>
                    <span>New records will appear here when available.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="delivery-table-mobile-note">
        Scroll horizontally to view all delivery details.
      </div>
    </section>
  )
}

export default DeliveryTable
