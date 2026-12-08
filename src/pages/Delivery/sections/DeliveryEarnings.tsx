
import { useMemo, useState } from 'react'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  CircleDollarSign,
  Truck,
  Receipt,
  Eye,
  X,
  CreditCard,
  Banknote,
  Building2,
  ChevronDown,
  ChartNoAxesCombined,
} from 'lucide-react'

import './DeliveryEarnings.css'

type PaymentStatus = 'Paid' | 'Pending' | 'Processing'

interface EarningTransaction {
  id: string
  orderId: string
  customerName: string
  sellerName: string
  sellerType: 'External Seller' | 'Furniture Studio'
  deliveryDate: string
  deliveryFee: number
  bonus: number
  total: number
  status: PaymentStatus
  paymentMethod: string
  reference: string
}

const initialTransactions: EarningTransaction[] = [
  {
    id: 'TRX-1001',
    orderId: '#FS-2044',
    customerName: 'Dawit Alemu',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    deliveryDate: 'Nov 27, 2026',
    deliveryFee: 450,
    bonus: 50,
    total: 500,
    status: 'Paid',
    paymentMethod: 'Bank Transfer',
    reference: 'PAY-88401',
  },
  {
    id: 'TRX-1002',
    orderId: '#FS-2043',
    customerName: 'Hana Girma',
    sellerName: 'Royal Home Decor',
    sellerType: 'External Seller',
    deliveryDate: 'Nov 25, 2026',
    deliveryFee: 500,
    bonus: 0,
    total: 500,
    status: 'Pending',
    paymentMethod: 'Bank Transfer',
    reference: 'PAY-88402',
  },
  {
    id: 'TRX-1003',
    orderId: '#FS-2041',
    customerName: 'Abebe Kebede',
    sellerName: 'Modern Living Furniture',
    sellerType: 'External Seller',
    deliveryDate: 'Nov 24, 2026',
    deliveryFee: 550,
    bonus: 75,
    total: 625,
    status: 'Paid',
    paymentMethod: 'Mobile Banking',
    reference: 'PAY-88403',
  },
  {
    id: 'TRX-1004',
    orderId: '#FS-2038',
    customerName: 'Mekdes Tadesse',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    deliveryDate: 'Nov 23, 2026',
    deliveryFee: 900,
    bonus: 0,
    total: 900,
    status: 'Processing',
    paymentMethod: 'Bank Transfer',
    reference: 'PAY-88404',
  },
  {
    id: 'TRX-1005',
    orderId: '#FS-2035',
    customerName: 'Samuel Bekele',
    sellerName: 'Classic Furniture House',
    sellerType: 'External Seller',
    deliveryDate: 'Nov 22, 2026',
    deliveryFee: 350,
    bonus: 25,
    total: 375,
    status: 'Paid',
    paymentMethod: 'Mobile Banking',
    reference: 'PAY-88405',
  },
  {
    id: 'TRX-1006',
    orderId: '#FS-2032',
    customerName: 'Tigist Worku',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    deliveryDate: 'Nov 20, 2026',
    deliveryFee: 400,
    bonus: 0,
    total: 400,
    status: 'Pending',
    paymentMethod: 'Bank Transfer',
    reference: 'PAY-88406',
  },
  {
    id: 'TRX-1007',
    orderId: '#FS-2029',
    customerName: 'Yonas Tesfaye',
    sellerName: 'Urban Furniture Store',
    sellerType: 'External Seller',
    deliveryDate: 'Nov 18, 2026',
    deliveryFee: 350,
    bonus: 0,
    total: 350,
    status: 'Paid',
    paymentMethod: 'Mobile Banking',
    reference: 'PAY-88407',
  },
  {
    id: 'TRX-1008',
    orderId: '#FS-2026',
    customerName: 'Mimi Getachew',
    sellerName: 'Furniture Studio',
    sellerType: 'Furniture Studio',
    deliveryDate: 'Nov 15, 2026',
    deliveryFee: 600,
    bonus: 50,
    total: 650,
    status: 'Processing',
    paymentMethod: 'Bank Transfer',
    reference: 'PAY-88408',
  },
]

const monthlyEarnings = [
  { month: 'Jun', amount: 3200 },
  { month: 'Jul', amount: 4100 },
  { month: 'Aug', amount: 3650 },
  { month: 'Sep', amount: 5200 },
  { month: 'Oct', amount: 4800 },
  { month: 'Nov', amount: 5750 },
]

const statusOptions = ['All', 'Paid', 'Pending', 'Processing']

function formatCurrency(amount: number) {
  return `ETB ${amount.toLocaleString('en-US')}`
}

function getPaymentStatusClass(status: PaymentStatus) {
  switch (status) {
    case 'Paid':
      return 'paid'
    case 'Pending':
      return 'pending'
    case 'Processing':
      return 'processing'
    default:
      return ''
  }
}

function exportEarningsCSV(records: EarningTransaction[]) {
  const headers = [
    'Transaction ID',
    'Order ID',
    'Customer',
    'Seller',
    'Seller Type',
    'Delivery Date',
    'Delivery Fee',
    'Bonus',
    'Total',
    'Payment Status',
    'Payment Method',
    'Reference',
  ]

  const rows = records.map((record) => [
    record.id,
    record.orderId,
    record.customerName,
    record.sellerName,
    record.sellerType,
    record.deliveryDate,
    record.deliveryFee,
    record.bonus,
    record.total,
    record.status,
    record.paymentMethod,
    record.reference,
  ])

  const escapeCSV = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`

  const csv = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => row.map(escapeCSV).join(',')),
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `delivery-earnings-${new Date().toISOString().slice(0, 10)}.csv`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function DeliveryEarnings() {
  const [transactions] = useState<EarningTransaction[]>(initialTransactions)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedPeriod, setSelectedPeriod] = useState('All')
  const [selectedTransaction, setSelectedTransaction] =
    useState<EarningTransaction | null>(null)

  const filteredTransactions = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return transactions.filter((transaction) => {
      const matchesSearch =
        transaction.id.toLowerCase().includes(search) ||
        transaction.orderId.toLowerCase().includes(search) ||
        transaction.customerName.toLowerCase().includes(search) ||
        transaction.sellerName.toLowerCase().includes(search) ||
        transaction.reference.toLowerCase().includes(search)

      const matchesStatus =
        selectedStatus === 'All' || transaction.status === selectedStatus

      const matchesPeriod =
        selectedPeriod === 'All' ||
        (selectedPeriod === 'This Month' &&
          transaction.deliveryDate.includes('Nov')) ||
        (selectedPeriod === 'Paid Only' &&
          transaction.status === 'Paid')

      return matchesSearch && matchesStatus && matchesPeriod
    })
  }, [
    transactions,
    searchTerm,
    selectedStatus,
    selectedPeriod,
  ])

  const totalEarnings = transactions.reduce(
    (total, transaction) => total + transaction.total,
    0,
  )

  const paidEarnings = transactions
    .filter((transaction) => transaction.status === 'Paid')
    .reduce((total, transaction) => total + transaction.total, 0)

  const pendingEarnings = transactions
    .filter((transaction) => transaction.status !== 'Paid')
    .reduce((total, transaction) => total + transaction.total, 0)

  const totalBonuses = transactions.reduce(
    (total, transaction) => total + transaction.bonus,
    0,
  )

  const paidCount = transactions.filter(
    (transaction) => transaction.status === 'Paid',
  ).length

  const pendingCount = transactions.filter(
    (transaction) => transaction.status === 'Pending',
  ).length

  const processingCount = transactions.filter(
    (transaction) => transaction.status === 'Processing',
  ).length

  return (
    <section className="delivery-earnings-section">

      {/* PAGE HEADER */}
      <div className="delivery-earnings-header">

        <div className="delivery-earnings-heading">
          <div className="delivery-earnings-heading-icon">
            <Wallet size={23} />
          </div>

          <div>
            <h2>My Earnings</h2>
            <p>
              Track your delivery income, bonuses and payment history.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="delivery-earnings-export"
          onClick={() => exportEarningsCSV(filteredTransactions)}
          disabled={filteredTransactions.length === 0}
        >
          <Download size={16} />
          Export Report
        </button>

      </div>

      {/* MAIN EARNINGS CARD */}
      <div className="delivery-earnings-main-card">

        <div className="delivery-earnings-main-content">

          <div className="delivery-earnings-main-label">
            <Wallet size={17} />
            <span>Total Recorded Earnings</span>
          </div>

          <h3>{formatCurrency(totalEarnings)}</h3>

          <div className="delivery-earnings-growth">
            <TrendingUp size={15} />
            <span>Sample earnings overview</span>
          </div>

          <p>
            Your total recorded delivery fees and bonuses in this demo.
          </p>

        </div>

        <div className="delivery-earnings-main-decoration">
          <div className="delivery-earnings-decoration-circle">
            <CircleDollarSign size={54} />
          </div>
        </div>

      </div>

      {/* EARNINGS STATISTICS */}
      <div className="delivery-earnings-stats">

        <div className="delivery-earnings-stat-card">
          <div className="delivery-earnings-stat-top">
            <div className="delivery-earnings-stat-icon green">
              <CheckCircle2 size={20} />
            </div>
            <span className="delivery-earnings-stat-label">PAID</span>
          </div>

          <h3>{formatCurrency(paidEarnings)}</h3>
          <p>{paidCount} completed payment transactions</p>
        </div>

        <div className="delivery-earnings-stat-card">
          <div className="delivery-earnings-stat-top">
            <div className="delivery-earnings-stat-icon orange">
              <Clock size={20} />
            </div>
            <span className="delivery-earnings-stat-label">PENDING</span>
          </div>

          <h3>{formatCurrency(pendingEarnings)}</h3>
          <p>
            {pendingCount + processingCount} awaiting payment completion
          </p>
        </div>

        <div className="delivery-earnings-stat-card">
          <div className="delivery-earnings-stat-top">
            <div className="delivery-earnings-stat-icon blue">
              <Truck size={20} />
            </div>
            <span className="delivery-earnings-stat-label">DELIVERIES</span>
          </div>

          <h3>{transactions.length}</h3>
          <p>Recorded delivery transactions</p>
        </div>

        <div className="delivery-earnings-stat-card">
          <div className="delivery-earnings-stat-top">
            <div className="delivery-earnings-stat-icon gold">
              <TrendingUp size={20} />
            </div>
            <span className="delivery-earnings-stat-label">BONUSES</span>
          </div>

          <h3>{formatCurrency(totalBonuses)}</h3>
          <p>Recorded delivery incentives</p>
        </div>

      </div>

      {/* ANALYTICS AND PAYMENT SUMMARY */}
      <div className="delivery-earnings-content-grid">

        {/* MONTHLY CHART */}
        <div className="delivery-earnings-panel">

          <div className="delivery-earnings-panel-header">
            <div>
              <h3>Monthly Earnings</h3>
              <p>Sample earnings performance over six months</p>
            </div>

            <span className="delivery-earnings-period">
              <CalendarDays size={14} />
              6 Months
            </span>
          </div>

          <div className="delivery-earnings-chart">

            {monthlyEarnings.map((item) => {
              const maximum = Math.max(
                ...monthlyEarnings.map((month) => month.amount),
              )

              const height = (item.amount / maximum) * 100

              return (
                <div className="delivery-earnings-chart-column" key={item.month}>

                  <div className="delivery-earnings-chart-value">
                    {item.amount.toLocaleString('en-US')}
                  </div>

                  <div className="delivery-earnings-chart-bar-area">
                    <div
                      className={`delivery-earnings-chart-bar ${
                        item.month === 'Nov' ? 'highlight' : ''
                      }`}
                      style={{ height: `${height}%` }}
                      title={formatCurrency(item.amount)}
                    />
                  </div>

                  <span>{item.month}</span>

                </div>
              )
            })}

          </div>

          <div className="delivery-earnings-chart-footer">
            <span>Monthly totals are illustrative sample data.</span>
          </div>

        </div>

        {/* PAYMENT SUMMARY */}
        <div className="delivery-earnings-panel">

          <div className="delivery-earnings-panel-header">
            <div>
              <h3>Payment Summary</h3>
              <p>Overview of payment transaction statuses</p>
            </div>

            <div className="delivery-earnings-panel-icon">
              <Receipt size={18} />
            </div>
          </div>

          <div className="delivery-earnings-payment-summary">

            <div className="delivery-earnings-payment-row">
              <div className="delivery-earnings-payment-label">
                <span className="payment-dot paid-dot" />
                <span>Paid Payments</span>
              </div>

              <strong>{paidCount}</strong>
            </div>

            <div className="delivery-earnings-payment-row">
              <div className="delivery-earnings-payment-label">
                <span className="payment-dot pending-dot" />
                <span>Pending Payments</span>
              </div>

              <strong>{pendingCount}</strong>
            </div>

            <div className="delivery-earnings-payment-row">
              <div className="delivery-earnings-payment-label">
                <span className="payment-dot processing-dot" />
                <span>Processing Payments</span>
              </div>

              <strong>{processingCount}</strong>
            </div>

          </div>

          <div className="delivery-earnings-payment-total">
            <div>
              <span>Paid Amount</span>
              <strong>{formatCurrency(paidEarnings)}</strong>
            </div>

            <div>
              <span>Unpaid Amount</span>
              <strong>{formatCurrency(pendingEarnings)}</strong>
            </div>
          </div>

        </div>

      </div>

      {/* TRANSACTION HISTORY */}
      <div className="delivery-earnings-transactions">

        <div className="delivery-earnings-transactions-header">

          <div>
            <h3>Payment History</h3>
            <p>Review your delivery payment transactions.</p>
          </div>

          <span className="delivery-earnings-transaction-count">
            {filteredTransactions.length} Transactions
          </span>

        </div>

        {/* FILTERS */}
        <div className="delivery-earnings-toolbar">

          <div className="delivery-earnings-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search transaction, order, customer or reference..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="delivery-earnings-filter">
            <Filter size={15} />

            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Payment Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          <div className="delivery-earnings-filter">
            <CalendarDays size={15} />

            <select
              value={selectedPeriod}
              onChange={(event) => setSelectedPeriod(event.target.value)}
            >
              <option value="All">All Periods</option>
              <option value="This Month">This Month</option>
              <option value="Paid Only">Paid Only</option>
            </select>

            <ChevronDown size={13} className="delivery-earnings-filter-chevron" />
          </div>

        </div>

        {/* TRANSACTION TABLE */}
        <div className="delivery-earnings-table-wrapper">

          <table className="delivery-earnings-table">

            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>ORDER / CUSTOMER</th>
                <th>SELLER</th>
                <th>DATE</th>
                <th>DELIVERY FEE</th>
                <th>BONUS</th>
                <th>TOTAL</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>

                    <td>
                      <div className="delivery-earnings-transaction-id">
                        <strong>{transaction.id}</strong>
                        <span>{transaction.reference}</span>
                      </div>
                    </td>

                    <td>
                      <div className="delivery-earnings-order-info">
                        <strong>{transaction.orderId}</strong>
                        <span>{transaction.customerName}</span>
                      </div>
                    </td>

                    <td>
                      <div className="delivery-earnings-seller-info">
                        <strong>{transaction.sellerName}</strong>
                        <span
                          className={
                            transaction.sellerType === 'External Seller'
                              ? 'external'
                              : 'platform'
                          }
                        >
                          {transaction.sellerType}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="delivery-earnings-date">
                        {transaction.deliveryDate}
                      </span>
                    </td>

                    <td>
                      <strong className="delivery-earnings-money">
                        {formatCurrency(transaction.deliveryFee)}
                      </strong>
                    </td>

                    <td>
                      <span className="delivery-earnings-bonus">
                        {formatCurrency(transaction.bonus)}
                      </span>
                    </td>

                    <td>
                      <strong className="delivery-earnings-total">
                        {formatCurrency(transaction.total)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`delivery-earnings-status ${getPaymentStatusClass(transaction.status)}`}
                      >
                        {transaction.status === 'Paid' ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <Clock size={12} />
                        )}

                        {transaction.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="delivery-earnings-view"
                        onClick={() => setSelectedTransaction(transaction)}
                        aria-label={`View ${transaction.id}`}
                      >
                        <Eye size={16} />
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9}>
                    <div className="delivery-earnings-empty">
                      <Wallet size={30} />
                      <strong>No Transactions Found</strong>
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

      </div>

      {/* TRANSACTION DETAILS MODAL */}
      {selectedTransaction && (
        <div
          className="delivery-earnings-modal-overlay"
          onClick={() => setSelectedTransaction(null)}
        >

          <div
            className="delivery-earnings-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="delivery-earnings-modal-header">

              <div>
                <span>Transaction Details</span>
                <h3>{selectedTransaction.id}</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTransaction(null)}
                aria-label="Close transaction details"
              >
                <X size={19} />
              </button>

            </div>

            <div className="delivery-earnings-modal-body">

              <div className="delivery-earnings-modal-status">
                <span>Payment Status</span>

                <span
                  className={`delivery-earnings-status ${getPaymentStatusClass(selectedTransaction.status)}`}
                >
                  {selectedTransaction.status}
                </span>
              </div>

              <div className="delivery-earnings-detail-group">

                <h4>
                  <Receipt size={17} />
                  Transaction Information
                </h4>

                <div>
                  <span>Transaction ID</span>
                  <strong>{selectedTransaction.id}</strong>
                </div>

                <div>
                  <span>Payment Reference</span>
                  <strong>{selectedTransaction.reference}</strong>
                </div>

                <div>
                  <span>Order ID</span>
                  <strong>{selectedTransaction.orderId}</strong>
                </div>

                <div>
                  <span>Delivery Date</span>
                  <strong>{selectedTransaction.deliveryDate}</strong>
                </div>

              </div>

              <div className="delivery-earnings-detail-group">

                <h4>
                  <Truck size={17} />
                  Delivery Information
                </h4>

                <div>
                  <span>Customer</span>
                  <strong>{selectedTransaction.customerName}</strong>
                </div>

                <div>
                  <span>Seller</span>
                  <strong>{selectedTransaction.sellerName}</strong>
                </div>

                <div>
                  <span>Seller Type</span>
                  <strong>{selectedTransaction.sellerType}</strong>
                </div>

              </div>

              <div className="delivery-earnings-detail-group">

                <h4>
                  <Banknote size={17} />
                  Earnings Breakdown
                </h4>

                <div>
                  <span>Delivery Fee</span>
                  <strong>
                    {formatCurrency(selectedTransaction.deliveryFee)}
                  </strong>
                </div>

                <div>
                  <span>Bonus</span>
                  <strong>
                    {formatCurrency(selectedTransaction.bonus)}
                  </strong>
                </div>

                <div className="delivery-earnings-detail-total">
                  <span>Total Earnings</span>
                  <strong>
                    {formatCurrency(selectedTransaction.total)}
                  </strong>
                </div>

              </div>

              <div className="delivery-earnings-detail-group">

                <h4>
                  <CreditCard size={17} />
                  Payment Method
                </h4>

                <div>
                  <span>Method</span>
                  <strong>{selectedTransaction.paymentMethod}</strong>
                </div>

                <div>
                  <span>Reference</span>
                  <strong>{selectedTransaction.reference}</strong>
                </div>

              </div>

            </div>

            <div className="delivery-earnings-modal-footer">

              <button
                type="button"
                onClick={() => setSelectedTransaction(null)}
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

export default DeliveryEarnings
