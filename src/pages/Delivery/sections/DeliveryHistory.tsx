
import { useMemo, useState } from 'react'
import {
  Search,
  History,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  CalendarDays,
  Clock,
  MapPin,
  UserRound,
  Phone,
  Eye,
  Download,
  Filter,
  X,
  Store,
  Wallet,
  FileText,
  AlertCircle,
  ChevronDown,
} from 'lucide-react'

import './DeliveryHistory.css'

type HistoryStatus = 'Delivered' | 'Failed' | 'Cancelled'

type SellerType = 'External Seller' | 'Furniture Studio'

interface DeliveryHistoryRecord {
  id: string
  orderId: string
  customerName: string
  customerPhone: string
  sellerName: string
  sellerType: SellerType
  productName: string
  quantity: number
  pickupLocation: string
  destination: string
  deliveryDate: string
  deliveryTime: string
  deliveryFee: number
  status: HistoryStatus
  failureReason?: string
  deliveryNote?: string
  assignedDate: string
  completedDate?: string
}

const initialHistory: DeliveryHistoryRecord[] = [
  {
    id: 'HIS-001',
    orderId: '#FS-2044',
    customerName: 'Dawit Alemu',
    customerPhone: '+251 944 567 890',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    productName: 'Executive Office Chair',
    quantity: 1,
    pickupLocation: 'Furniture Studio Warehouse, Addis Ababa',
    destination: 'CMC, Addis Ababa',
    deliveryDate: 'Nov 27, 2026',
    deliveryTime: '03:00 PM',
    deliveryFee: 450,
    status: 'Delivered',
    deliveryNote: 'Customer received the product successfully.',
    assignedDate: 'Nov 27, 2026',
    completedDate: 'Nov 27, 2026',
  },
  {
    id: 'HIS-002',
    orderId: '#FS-2039',
    customerName: 'Samuel Bekele',
    customerPhone: '+251 955 678 901',
    sellerName: 'Classic Furniture House',
    sellerType: 'External Seller',
    productName: 'Classic Wooden Wardrobe',
    quantity: 1,
    pickupLocation: 'Megenagna, Addis Ababa',
    destination: 'Bahir Dar, Amhara',
    deliveryDate: 'Nov 26, 2026',
    deliveryTime: '02:30 PM',
    deliveryFee: 1200,
    status: 'Failed',
    failureReason: 'Customer was unavailable at the delivery address.',
    deliveryNote: 'Customer requested another delivery attempt.',
    assignedDate: 'Nov 26, 2026',
  },
  {
    id: 'HIS-003',
    orderId: '#FS-2038',
    customerName: 'Hana Girma',
    customerPhone: '+251 933 456 789',
    sellerName: 'Royal Home Decor',
    sellerType: 'External Seller',
    productName: 'Luxury Bedroom Set',
    quantity: 1,
    pickupLocation: 'Piassa Market Area, Addis Ababa',
    destination: 'Bole, Addis Ababa',
    deliveryDate: 'Nov 25, 2026',
    deliveryTime: '11:30 AM',
    deliveryFee: 500,
    status: 'Delivered',
    deliveryNote: 'Package delivered in good condition.',
    assignedDate: 'Nov 25, 2026',
    completedDate: 'Nov 25, 2026',
  },
  {
    id: 'HIS-004',
    orderId: '#FS-2035',
    customerName: 'Mekdes Tadesse',
    customerPhone: '+251 922 345 678',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    productName: 'Wooden Dining Table',
    quantity: 1,
    pickupLocation: 'Furniture Studio Warehouse, Addis Ababa',
    destination: 'Adama, Oromia',
    deliveryDate: 'Nov 24, 2026',
    deliveryTime: '01:00 PM',
    deliveryFee: 900,
    status: 'Cancelled',
    failureReason: 'Delivery assignment cancelled by the Super Admin.',
    deliveryNote: 'The assignment was cancelled before pickup.',
    assignedDate: 'Nov 24, 2026',
  },
  {
    id: 'HIS-005',
    orderId: '#FS-2032',
    customerName: 'Abebe Kebede',
    customerPhone: '+251 911 234 567',
    sellerName: 'Modern Living Furniture',
    sellerType: 'External Seller',
    productName: 'Modern Luxury Sofa',
    quantity: 1,
    pickupLocation: 'Bole Road, Addis Ababa',
    destination: 'Bole, Addis Ababa',
    deliveryDate: 'Nov 23, 2026',
    deliveryTime: '04:15 PM',
    deliveryFee: 550,
    status: 'Delivered',
    deliveryNote: 'Customer confirmed successful delivery.',
    assignedDate: 'Nov 23, 2026',
    completedDate: 'Nov 23, 2026',
  },
  {
    id: 'HIS-006',
    orderId: '#FS-2029',
    customerName: 'Tigist Worku',
    customerPhone: '+251 966 123 456',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    productName: 'Modern TV Stand',
    quantity: 1,
    pickupLocation: 'Furniture Studio Warehouse, Addis Ababa',
    destination: 'Kazanchis, Addis Ababa',
    deliveryDate: 'Nov 22, 2026',
    deliveryTime: '10:00 AM',
    deliveryFee: 400,
    status: 'Delivered',
    deliveryNote: 'Delivered successfully and customer was satisfied.',
    assignedDate: 'Nov 22, 2026',
    completedDate: 'Nov 22, 2026',
  },
  {
    id: 'HIS-007',
    orderId: '#FS-2026',
    customerName: 'Yonas Tesfaye',
    customerPhone: '+251 977 234 567',
    sellerName: 'Urban Furniture Store',
    sellerType: 'External Seller',
    productName: 'Premium Office Desk',
    quantity: 1,
    pickupLocation: 'Megenagna, Addis Ababa',
    destination: 'Sar Bet, Addis Ababa',
    deliveryDate: 'Nov 20, 2026',
    deliveryTime: '02:00 PM',
    deliveryFee: 350,
    status: 'Failed',
    failureReason: 'The customer provided an incomplete delivery address.',
    deliveryNote: 'Address clarification is required before another attempt.',
    assignedDate: 'Nov 20, 2026',
  },
]

const statusOptions = [
  'All',
  'Delivered',
  'Failed',
  'Cancelled',
]

function formatCurrency(amount: number) {
  return `ETB ${amount.toLocaleString('en-US')}`
}

function getStatusClass(status: HistoryStatus) {
  switch (status) {
    case 'Delivered':
      return 'delivered'
    case 'Failed':
      return 'failed'
    case 'Cancelled':
      return 'cancelled'
    default:
      return ''
  }
}

function exportHistoryToCSV(records: DeliveryHistoryRecord[]) {
  const headers = [
    'Delivery ID',
    'Order ID',
    'Customer',
    'Customer Phone',
    'Seller',
    'Seller Type',
    'Product',
    'Quantity',
    'Pickup Location',
    'Destination',
    'Delivery Date',
    'Delivery Time',
    'Delivery Fee (ETB)',
    'Status',
    'Failure Reason',
    'Delivery Note',
  ]

  const rows = records.map((record) => [
    record.id,
    record.orderId,
    record.customerName,
    record.customerPhone,
    record.sellerName,
    record.sellerType,
    record.productName,
    record.quantity,
    record.pickupLocation,
    record.destination,
    record.deliveryDate,
    record.deliveryTime,
    record.deliveryFee,
    record.status,
    record.failureReason || '',
    record.deliveryNote || '',
  ])

  const escapeCSV = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => row.map(escapeCSV).join(',')),
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `delivery-history-${new Date().toISOString().slice(0, 10)}.csv`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function DeliveryHistory() {
  const [history] = useState<DeliveryHistoryRecord[]>(initialHistory)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedSellerType, setSelectedSellerType] = useState('All')
  const [selectedDate, setSelectedDate] = useState('All')
  const [selectedRecord, setSelectedRecord] =
    useState<DeliveryHistoryRecord | null>(null)

  const filteredHistory = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return history.filter((record) => {
      const matchesSearch =
        record.id.toLowerCase().includes(search) ||
        record.orderId.toLowerCase().includes(search) ||
        record.customerName.toLowerCase().includes(search) ||
        record.sellerName.toLowerCase().includes(search) ||
        record.productName.toLowerCase().includes(search) ||
        record.destination.toLowerCase().includes(search)

      const matchesStatus =
        selectedStatus === 'All' || record.status === selectedStatus

      const matchesSeller =
        selectedSellerType === 'All' ||
        record.sellerType === selectedSellerType

      const matchesDate =
        selectedDate === 'All' ||
        (selectedDate === 'This Month' &&
          record.deliveryDate.includes('Nov')) ||
        (selectedDate === 'Completed Only' &&
          record.status === 'Delivered')

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSeller &&
        matchesDate
      )
    })
  }, [
    history,
    searchTerm,
    selectedStatus,
    selectedSellerType,
    selectedDate,
  ])

  const deliveredCount = history.filter(
    (record) => record.status === 'Delivered',
  ).length

  const failedCount = history.filter(
    (record) => record.status === 'Failed',
  ).length

  const cancelledCount = history.filter(
    (record) => record.status === 'Cancelled',
  ).length

  const totalEarnings = history
    .filter((record) => record.status === 'Delivered')
    .reduce((total, record) => total + record.deliveryFee, 0)

  return (
    <section className="delivery-history-section">

      {/* PAGE HEADER */}
      <div className="delivery-history-header">

        <div className="delivery-history-heading">
          <div className="delivery-history-icon">
            <History size={23} />
          </div>

          <div>
            <h2>Delivery History</h2>
            <p>
              Review your completed, failed and cancelled delivery records.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="delivery-history-export"
          onClick={() => exportHistoryToCSV(filteredHistory)}
          disabled={filteredHistory.length === 0}
        >
          <Download size={16} />
          Export CSV
        </button>

      </div>

      {/* STATISTICS */}
      <div className="delivery-history-stats">

        <div className="delivery-history-stat">
          <div className="delivery-history-stat-icon total">
            <Package size={21} />
          </div>

          <div>
            <span>Total Records</span>
            <h3>{history.length}</h3>
            <small>All delivery assignments</small>
          </div>
        </div>

        <div className="delivery-history-stat">
          <div className="delivery-history-stat-icon delivered">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Delivered</span>
            <h3>{deliveredCount}</h3>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className="delivery-history-stat">
          <div className="delivery-history-stat-icon failed">
            <XCircle size={21} />
          </div>

          <div>
            <span>Failed</span>
            <h3>{failedCount}</h3>
            <small>Unsuccessful attempts</small>
          </div>
        </div>

        <div className="delivery-history-stat">
          <div className="delivery-history-stat-icon cancelled">
            <AlertCircle size={21} />
          </div>

          <div>
            <span>Cancelled</span>
            <h3>{cancelledCount}</h3>
            <small>Cancelled assignments</small>
          </div>
        </div>

      </div>

      {/* EARNINGS SUMMARY */}
      <div className="delivery-history-earnings">

        <div className="delivery-history-earnings-icon">
          <Wallet size={23} />
        </div>

        <div>
          <span>Total Delivery Fees</span>
          <h3>{formatCurrency(totalEarnings)}</h3>
          <small>
            Fees from successfully delivered sample assignments
          </small>
        </div>

        <div className="delivery-history-earnings-note">
          <CheckCircle2 size={15} />
          Delivered records only
        </div>

      </div>

      {/* FILTER TOOLBAR */}
      <div className="delivery-history-toolbar">

        <div className="delivery-history-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order, customer, seller or destination..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="delivery-history-filter">
          <Filter size={15} />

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

        <div className="delivery-history-filter">
          <Store size={15} />

          <select
            value={selectedSellerType}
            onChange={(event) => setSelectedSellerType(event.target.value)}
          >
            <option value="All">All Sellers</option>
            <option value="External Seller">External Sellers</option>
            <option value="Furniture Studio">Furniture Studio</option>
          </select>
        </div>

        <div className="delivery-history-filter">
          <CalendarDays size={15} />

          <select
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          >
            <option value="All">All Dates</option>
            <option value="This Month">This Month</option>
            <option value="Completed Only">Completed Only</option>
          </select>
          <ChevronDown size={13} className="delivery-history-filter-chevron" />
        </div>

      </div>

      {/* TABLE HEADER */}
      <div className="delivery-history-list-header">
        <div>
          <h3>Previous Delivery Records</h3>
          <p>Delivery activity and order information</p>
        </div>

        <span>{filteredHistory.length} Records</span>
      </div>

      {/* DELIVERY HISTORY TABLE */}
      <div className="delivery-history-table-wrapper">

        <table className="delivery-history-table">

          <thead>
            <tr>
              <th>DELIVERY / ORDER</th>
              <th>CUSTOMER</th>
              <th>SELLER</th>
              <th>DESTINATION</th>
              <th>DELIVERY DATE</th>
              <th>FEE</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>

          <tbody>

            {filteredHistory.length > 0 ? (
              filteredHistory.map((record) => (
                <tr key={record.id}>

                  <td>
                    <div className="delivery-history-order">
                      <strong>{record.orderId}</strong>
                      <span>{record.id}</span>
                    </div>
                  </td>

                  <td>
                    <div className="delivery-history-customer">
                      <div className="delivery-history-avatar">
                        {record.customerName
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)}
                      </div>

                      <div>
                        <strong>{record.customerName}</strong>
                        <span>{record.customerPhone}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="delivery-history-seller">
                      <strong>{record.sellerName}</strong>
                      <span
                        className={
                          record.sellerType === 'External Seller'
                            ? 'external'
                            : 'platform'
                        }
                      >
                        {record.sellerType}
                      </span>
                    </div>
                  </td>

                  <td>
                    <div className="delivery-history-destination">
                      <MapPin size={14} />
                      <span>{record.destination}</span>
                    </div>
                  </td>

                  <td>
                    <div className="delivery-history-date">
                      <CalendarDays size={14} />
                      <span>{record.deliveryDate}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="delivery-history-fee">
                      {formatCurrency(record.deliveryFee)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`delivery-history-status ${getStatusClass(record.status)}`}
                    >
                      {record.status === 'Delivered' ? (
                        <CheckCircle2 size={12} />
                      ) : record.status === 'Failed' ? (
                        <XCircle size={12} />
                      ) : (
                        <AlertCircle size={12} />
                      )}

                      {record.status}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="delivery-history-view"
                      onClick={() => setSelectedRecord(record)}
                      aria-label={`View ${record.orderId}`}
                    >
                      <Eye size={16} />
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8}>
                  <div className="delivery-history-empty">
                    <History size={30} />
                    <strong>No Delivery Records Found</strong>
                    <span>
                      Try changing your search or filter options.
                    </span>
                  </div>
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* HISTORY DETAILS MODAL */}
      {selectedRecord && (
        <div
          className="delivery-history-modal-overlay"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="delivery-history-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="delivery-history-modal-header">

              <div>
                <span>Delivery Record Details</span>
                <h3>{selectedRecord.orderId}</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>

            </div>

            <div className="delivery-history-modal-status">
              <span>Delivery Status</span>

              <span
                className={`delivery-history-status ${getStatusClass(selectedRecord.status)}`}
              >
                {selectedRecord.status}
              </span>
            </div>

            <div className="delivery-history-modal-body">

              {/* CUSTOMER */}
              <div className="delivery-history-detail-group">

                <h4>
                  <UserRound size={17} />
                  Customer Information
                </h4>

                <div>
                  <span>Customer Name</span>
                  <strong>{selectedRecord.customerName}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedRecord.customerPhone}</strong>
                </div>

                <a
                  href={`tel:${selectedRecord.customerPhone.replace(/\s/g, '')}`}
                >
                  <Phone size={14} />
                  Call Customer
                </a>

              </div>

              {/* SELLER */}
              <div className="delivery-history-detail-group">

                <h4>
                  <Store size={17} />
                  Seller Information
                </h4>

                <div>
                  <span>Seller Name</span>
                  <strong>{selectedRecord.sellerName}</strong>
                </div>

                <div>
                  <span>Seller Type</span>
                  <strong>{selectedRecord.sellerType}</strong>
                </div>

                <div>
                  <span>Product</span>
                  <strong>{selectedRecord.productName}</strong>
                </div>

                <div>
                  <span>Quantity</span>
                  <strong>{selectedRecord.quantity}</strong>
                </div>

              </div>

              {/* ROUTE */}
              <div className="delivery-history-detail-group">

                <h4>
                  <Truck size={17} />
                  Delivery Information
                </h4>

                <div>
                  <span>Pickup Location</span>
                  <strong>{selectedRecord.pickupLocation}</strong>
                </div>

                <div>
                  <span>Destination</span>
                  <strong>{selectedRecord.destination}</strong>
                </div>

                <div>
                  <span>Assigned Date</span>
                  <strong>{selectedRecord.assignedDate}</strong>
                </div>

                <div>
                  <span>Delivery Date</span>
                  <strong>{selectedRecord.deliveryDate}</strong>
                </div>

                <div>
                  <span>Delivery Time</span>
                  <strong>{selectedRecord.deliveryTime}</strong>
                </div>

                {selectedRecord.completedDate && (
                  <div>
                    <span>Completed Date</span>
                    <strong>{selectedRecord.completedDate}</strong>
                  </div>
                )}

              </div>

              {/* PAYMENT */}
              <div className="delivery-history-detail-group">

                <h4>
                  <Wallet size={17} />
                  Delivery Fee
                </h4>

                <div>
                  <span>Delivery Fee</span>
                  <strong>
                    {formatCurrency(selectedRecord.deliveryFee)}
                  </strong>
                </div>

              </div>

              {/* FAILURE REASON */}
              {selectedRecord.failureReason && (
                <div className="delivery-history-failure">

                  <div>
                    <AlertCircle size={18} />
                    <strong>
                      {selectedRecord.status === 'Cancelled'
                        ? 'Cancellation Reason'
                        : 'Failure Reason'}
                    </strong>
                  </div>

                  <p>{selectedRecord.failureReason}</p>

                </div>
              )}

              {/* DELIVERY NOTE */}
              {selectedRecord.deliveryNote && (
                <div className="delivery-history-note">

                  <div>
                    <FileText size={17} />
                    <strong>Delivery Note</strong>
                  </div>

                  <p>{selectedRecord.deliveryNote}</p>

                </div>
              )}

            </div>

            <div className="delivery-history-modal-footer">

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
              >
                Close Details
              </button>

            </div>

          </div>
        </div>
      )}

    </section>
  )
}

export default DeliveryHistory
