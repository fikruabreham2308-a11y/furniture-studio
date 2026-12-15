
import { useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  TrendingUp,
  CalendarDays,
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
  ChevronDown,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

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

function getEarningDate(value: unknown): Date | null {
  if (!value) return null

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate()
  }

  if (value instanceof Date) return value

  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)

    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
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
  link.download = `delivery-earnings-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function DeliveryEarnings() {
  const { firebaseUser } = useAuth()

  const [transactions, setTransactions] = useState<EarningTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedPeriod, setSelectedPeriod] = useState('All')

  const [selectedTransaction, setSelectedTransaction] =
    useState<EarningTransaction | null>(null)

  // =====================================
  // FIREBASE EARNINGS LISTENER
  // =====================================

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setTransactions([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const earningsQuery = query(
      collection(db, 'deliveryEarnings'),
      where('deliveryAgentId', '==', firebaseUser.uid),
    )

    const unsubscribe = onSnapshot(
      earningsQuery,
      (snapshot) => {
        const records: EarningTransaction[] = snapshot.docs.map((document) => {
          const data = document.data()

          const deliveryFee = Number(data.deliveryFee) || 0
          const bonus = Number(data.bonus) || 0

          const paymentStatus: PaymentStatus =
            data.paymentStatus === 'Paid' ||
            data.paymentStatus === 'Processing'
              ? data.paymentStatus
              : 'Pending'

          const earningDate =
            getEarningDate(data.deliveredAt) ||
            getEarningDate(data.createdAt) ||
            getEarningDate(data.updatedAt)

          return {
            id: document.id,

            orderId: data.orderId
              ? `#${String(data.orderId).replace(/^#/, '')}`
              : 'Not provided',

            customerName: data.customerName || 'Not provided',

            sellerName: data.sellerName || 'Not provided',

            sellerType:
              data.sellerType === 'External Seller'
                ? 'External Seller'
                : 'Furniture Studio',

            deliveryDate: earningDate
              ? earningDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: '2-digit',
                  year: 'numeric',
                })
              : 'Not recorded',

            deliveryFee,
            bonus,
            total: deliveryFee + bonus,

            status: paymentStatus,

            paymentMethod: data.paymentMethod || 'Not provided',

            reference: data.paymentReference || 'Not provided',
          }
        })

        setTransactions(records)
        setLoading(false)
        setError('')
      },
      (firestoreError) => {
        console.error(
          'Error loading delivery earnings:',
          firestoreError,
        )

        setError('Unable to load your earnings. Please try again.')
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredTransactions = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()
    const now = new Date()

    return transactions.filter((transaction) => {
      const matchesSearch =
        transaction.id.toLowerCase().includes(search) ||
        transaction.orderId.toLowerCase().includes(search) ||
        transaction.customerName.toLowerCase().includes(search) ||
        transaction.sellerName.toLowerCase().includes(search) ||
        transaction.reference.toLowerCase().includes(search)

      const matchesStatus =
        selectedStatus === 'All' ||
        transaction.status === selectedStatus

      const earningDate = getEarningDate(transaction.deliveryDate)

      const matchesPeriod =
        selectedPeriod === 'All' ||
        (selectedPeriod === 'This Month' &&
          earningDate !== null &&
          earningDate.getMonth() === now.getMonth() &&
          earningDate.getFullYear() === now.getFullYear()) ||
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

  // =====================================
  // EARNINGS STATISTICS
  // =====================================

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

  // =====================================
  // REAL MONTHLY EARNINGS
  // =====================================

  const monthlyEarnings = useMemo(() => {
    const now = new Date()

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1,
      )

      const amount = transactions.reduce((total, transaction) => {
        const earningDate = getEarningDate(transaction.deliveryDate)

        if (
          earningDate &&
          earningDate.getMonth() === date.getMonth() &&
          earningDate.getFullYear() === date.getFullYear()
        ) {
          return total + transaction.total
        }

        return total
      }, 0)

      return {
        month: date.toLocaleDateString('en-US', {
          month: 'short',
        }),
        amount,
      }
    })
  }, [transactions])

  const maximumMonthlyEarning = Math.max(
    ...monthlyEarnings.map((month) => month.amount),
    1,
  )

  // =====================================
  // USER INTERFACE
  // =====================================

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
            <span>Live earnings overview</span>
          </div>

          <p>
            Your recorded delivery fees and bonuses from Firebase.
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
              <p>Your recorded earnings over the last six months</p>
            </div>

            <span className="delivery-earnings-period">
              <CalendarDays size={14} />
              6 Months
            </span>
          </div>

          <div className="delivery-earnings-chart">

            {monthlyEarnings.map((item) => {
              const height =
                (item.amount / maximumMonthlyEarning) * 100

              return (
                <div
                  className="delivery-earnings-chart-column"
                  key={item.month}
                >

                  <div className="delivery-earnings-chart-value">
                    {item.amount.toLocaleString('en-US')}
                  </div>

                  <div className="delivery-earnings-chart-bar-area">
                    <div
                      className={`delivery-earnings-chart-bar ${
                        item.month === monthlyEarnings[5]?.month
                          ? 'highlight'
                          : ''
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
            <span>
              Monthly totals are calculated from your Firebase records.
            </span>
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

            <ChevronDown
              size={13}
              className="delivery-earnings-filter-chevron"
            />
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

              {loading ? (
                <tr>
                  <td colSpan={9}>
                    <div className="delivery-earnings-empty">
                      <Wallet size={30} />
                      <strong>Loading Earnings...</strong>
                      <span>Please wait while your records load.</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9}>
                    <div className="delivery-earnings-empty">
                      <strong>{error}</strong>
                    </div>
                  </td>
                </tr>
              ) : filteredTransactions.length > 0 ? (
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
                        No earnings records have been created for your account yet.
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
