
import { useMemo, useState } from 'react'
import {
  Search,
  Wallet,
  TrendingUp,
  Clock,
  Download,
  Eye,
  X,
  CheckCircle,
  XCircle,
  RefreshCcw,
  Store,
  CreditCard,
  FileText,
  Settings,
  Banknote,
  CalendarDays,
} from 'lucide-react'

import './PaymentsEarnings.css'

type PaymentStatus = 'Successful' | 'Pending' | 'Failed' | 'Refunded'
type PayoutStatus = 'Pending' | 'Approved' | 'Paid' | 'Rejected'
type RefundStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed'

type Payment = {
  id: string
  orderId: string
  customer: string
  seller: string
  amount: number
  commission: number
  method: string
  date: string
  status: PaymentStatus
}

type Payout = {
  id: string
  seller: string
  amount: number
  method: string
  date: string
  status: PayoutStatus
}

type Refund = {
  id: string
  orderId: string
  customer: string
  amount: number
  reason: string
  date: string
  status: RefundStatus
}

type Tab =
  | 'Overview'
  | 'Transactions'
  | 'Commission'
  | 'Seller Payouts'
  | 'Refunds'
  | 'Payment Methods'
  | 'Reports'

const initialPayments: Payment[] = [
  {
    id: 'PAY-001',
    orderId: 'ORD-1001',
    customer: 'Abebe Kebede',
    seller: 'Modern Living',
    amount: 45000,
    commission: 4500,
    method: 'Telebirr',
    date: 'Nov 23, 2026',
    status: 'Successful',
  },
  {
    id: 'PAY-002',
    orderId: 'ORD-1002',
    customer: 'Sara Ahmed',
    seller: 'WoodCraft Store',
    amount: 28000,
    commission: 2800,
    method: 'CBE Birr',
    date: 'Nov 22, 2026',
    status: 'Pending',
  },
  {
    id: 'PAY-003',
    orderId: 'ORD-1003',
    customer: 'Daniel Bekele',
    seller: 'Elegant Furniture',
    amount: 67500,
    commission: 6750,
    method: 'Bank Transfer',
    date: 'Nov 22, 2026',
    status: 'Failed',
  },
  {
    id: 'PAY-004',
    orderId: 'ORD-1004',
    customer: 'Hana Getachew',
    seller: 'Modern Living',
    amount: 32000,
    commission: 3200,
    method: 'Telebirr',
    date: 'Nov 21, 2026',
    status: 'Successful',
  },
  {
    id: 'PAY-005',
    orderId: 'ORD-1005',
    customer: 'Samuel Bekele',
    seller: 'WoodCraft Store',
    amount: 18500,
    commission: 1850,
    method: 'Cash on Delivery',
    date: 'Nov 20, 2026',
    status: 'Successful',
  },
]

const initialPayouts: Payout[] = [
  {
    id: 'PAY-OUT-001',
    seller: 'Modern Living',
    amount: 72750,
    method: 'Bank Transfer',
    date: 'Nov 23, 2026',
    status: 'Pending',
  },
  {
    id: 'PAY-OUT-002',
    seller: 'WoodCraft Store',
    amount: 16650,
    method: 'Telebirr',
    date: 'Nov 22, 2026',
    status: 'Approved',
  },
  {
    id: 'PAY-OUT-003',
    seller: 'Elegant Furniture',
    amount: 60750,
    method: 'Bank Transfer',
    date: 'Nov 20, 2026',
    status: 'Paid',
  },
]

const initialRefunds: Refund[] = [
  {
    id: 'REF-001',
    orderId: 'ORD-1010',
    customer: 'Meron Tesfaye',
    amount: 12500,
    reason: 'Product arrived damaged',
    date: 'Nov 23, 2026',
    status: 'Pending',
  },
  {
    id: 'REF-002',
    orderId: 'ORD-1011',
    customer: 'Dawit Alemu',
    amount: 8500,
    reason: 'Order cancellation',
    date: 'Nov 22, 2026',
    status: 'Approved',
  },
]

const initialMethods = [
  { name: 'Telebirr', type: 'Mobile Money', enabled: true },
  { name: 'CBE Birr', type: 'Mobile Money', enabled: true },
  { name: 'Bank Transfer', type: 'Bank Payment', enabled: true },
  { name: 'Cash on Delivery', type: 'Offline Payment', enabled: true },
  { name: 'International Card', type: 'Card Payment', enabled: false },
]

const money = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US')}`

export default function PaymentsEarnings() {
  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [payments, setPayments] = useState<Payment[]>(initialPayments)
  const [payouts, setPayouts] = useState<Payout[]>(initialPayouts)
  const [refunds, setRefunds] = useState<Refund[]>(initialRefunds)
  const [methods, setMethods] = useState(initialMethods)

  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('All')
  const [commissionRate, setCommissionRate] = useState(10)
  const [editingCommission, setEditingCommission] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [reportPeriod, setReportPeriod] = useState('All time')

  const successfulPayments = payments.filter(
    (payment) => payment.status === 'Successful',
  )

  const totalRevenue = successfulPayments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  )

  const platformEarnings = successfulPayments.reduce(
    (sum, payment) => sum + payment.commission,
    0,
  )

  const sellerEarnings = totalRevenue - platformEarnings

  const pendingPayments = payments
    .filter((payment) => payment.status === 'Pending')
    .reduce((sum, payment) => sum + payment.amount, 0)

  const refundedAmount = refunds
    .filter((refund) => refund.status === 'Completed')
    .reduce((sum, refund) => sum + refund.amount, 0)

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchable = [
        payment.id,
        payment.orderId,
        payment.customer,
        payment.seller,
        payment.method,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchable.includes(search.toLowerCase())
      const matchesFilter =
        paymentFilter === 'All' || payment.status === paymentFilter

      return matchesSearch && matchesFilter
    })
  }, [payments, search, paymentFilter])

  const updatePaymentStatus = (
    paymentId: string,
    status: PaymentStatus,
  ) => {
    setPayments((current) =>
      current.map((payment) =>
        payment.id === paymentId ? { ...payment, status } : payment,
      ),
    )

    setSelectedPayment(null)
  }

  const updatePayout = (
    payoutId: string,
    status: PayoutStatus,
  ) => {
    const action = status === 'Paid'
      ? 'Confirm that you have actually transferred this money to the seller?'
      : `Change this payout status to ${status}?`

    if (!window.confirm(action)) return

    setPayouts((current) =>
      current.map((payout) =>
        payout.id === payoutId ? { ...payout, status } : payout,
      ),
    )
  }

  const updateRefund = (
    refundId: string,
    status: RefundStatus,
  ) => {
    const action = status === 'Completed'
      ? 'Confirm that the refund has actually been sent to the customer?'
      : `Are you sure you want to ${status.toLowerCase()} this refund?`

    if (!window.confirm(action)) return

    setRefunds((current) =>
      current.map((refund) =>
        refund.id === refundId ? { ...refund, status } : refund,
      ),
    )
  }

  const toggleMethod = (methodName: string) => {
    setMethods((current) =>
      current.map((method) =>
        method.name === methodName
          ? { ...method, enabled: !method.enabled }
          : method,
      ),
    )
  }

  const exportCSV = (
    headers: string[],
    rows: (string | number)[][],
    filename: string,
  ) => {
    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    link.click()

    URL.revokeObjectURL(url)
  }

  const exportTransactions = () => {
    exportCSV(
      [
        'Payment ID',
        'Order ID',
        'Customer',
        'Seller',
        'Amount',
        'Commission',
        'Method',
        'Date',
        'Status',
      ],
      filteredPayments.map((payment) => [
        payment.id,
        payment.orderId,
        payment.customer,
        payment.seller,
        payment.amount,
        payment.commission,
        payment.method,
        payment.date,
        payment.status,
      ]),
      'furniture-studio-transactions.csv',
    )
  }

  const exportFinancialReport = () => {
    exportCSV(
      ['Metric', 'Amount'],
      [
        ['Total Revenue', totalRevenue],
        ['Platform Earnings', platformEarnings],
        ['Seller Earnings', sellerEarnings],
        ['Pending Payments', pendingPayments],
        ['Completed Refunds', refundedAmount],
        ['Commission Rate', `${commissionRate}%`],
      ],
      'furniture-studio-financial-report.csv',
    )
  }

  const tabs: { name: Tab; icon: typeof Wallet }[] = [
    { name: 'Overview', icon: Wallet },
    { name: 'Transactions', icon: CreditCard },
    { name: 'Commission', icon: TrendingUp },
    { name: 'Seller Payouts', icon: Store },
    { name: 'Refunds', icon: RefreshCcw },
    { name: 'Payment Methods', icon: Banknote },
    { name: 'Reports', icon: FileText },
  ]

  return (
    <div className="admin-section-page payments-page">
      <div className="admin-page-intro">
        <div>
          <h2>Payments & Earnings</h2>
          <p>
            Manage marketplace revenue, transactions, commissions,
            seller payouts and refunds.
          </p>
        </div>

        <button
          className="admin-primary-button"
          onClick={exportFinancialReport}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>

      <div className="finance-tabs">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={activeTab === name ? 'active' : ''}
            onClick={() => setActiveTab(name)}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>

      {/* FINANCIAL OVERVIEW */}
      {activeTab === 'Overview' && (
        <>
          <div className="admin-finance-grid">
            <div className="admin-finance-card">
              <span><Wallet size={20} /></span>
              <p>Total Revenue</p>
              <h3>{money(totalRevenue)}</h3>
              <small>Successful payments</small>
            </div>

            <div className="admin-finance-card">
              <span><TrendingUp size={20} /></span>
              <p>Platform Earnings</p>
              <h3>{money(platformEarnings)}</h3>
              <small>Commission earned</small>
            </div>

            <div className="admin-finance-card">
              <span><Store size={20} /></span>
              <p>Seller Earnings</p>
              <h3>{money(sellerEarnings)}</h3>
              <small>Seller share of revenue</small>
            </div>

            <div className="admin-finance-card">
              <span><Clock size={20} /></span>
              <p>Pending Payments</p>
              <h3>{money(pendingPayments)}</h3>
              <small>Awaiting confirmation</small>
            </div>

            <div className="admin-finance-card">
              <span><RefreshCcw size={20} /></span>
              <p>Completed Refunds</p>
              <h3>{money(refundedAmount)}</h3>
              <small>Recorded refund amount</small>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Latest customer payment activity.</p>
              </div>
              <button
                className="finance-text-button"
                onClick={() => setActiveTab('Transactions')}
              >
                View all
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Customer</th>
                    <th>Seller</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map((payment) => (
                    <tr key={payment.id}>
                      <td><strong>{payment.id}</strong></td>
                      <td>{payment.customer}</td>
                      <td>{payment.seller}</td>
                      <td>{money(payment.amount)}</td>
                      <td>{payment.method}</td>
                      <td>
                        <span className={`admin-status-badge ${payment.status.toLowerCase()}`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TRANSACTION MANAGEMENT */}
      {activeTab === 'Transactions' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Transaction History</h3>
              <p>Search and manage customer payment records.</p>
            </div>

            <button className="admin-primary-button" onClick={exportTransactions}>
              <Download size={17} /> Export CSV
            </button>
          </div>

          <div className="admin-toolbar">
            <div className="admin-search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search payment, order, customer or seller..."
              />
            </div>

            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
            >
              <option value="All">All payments</option>
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Seller</th>
                  <th>Amount</th>
                  <th>Commission</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td><strong>{payment.id}</strong></td>
                    <td>{payment.orderId}</td>
                    <td>{payment.customer}</td>
                    <td>{payment.seller}</td>
                    <td>{money(payment.amount)}</td>
                    <td>{money(payment.commission)}</td>
                    <td>{payment.method}</td>
                    <td>
                      <span className={`admin-status-badge ${payment.status.toLowerCase()}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="finance-icon-button"
                        title="View payment"
                        onClick={() => setSelectedPayment(payment)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredPayments.length === 0 && (
                  <tr>
                    <td colSpan={9} className="admin-table-empty">
                      No transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMMISSION MANAGEMENT */}
      {activeTab === 'Commission' && (
        <div className="admin-panel finance-content-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Commission Management</h3>
              <p>Configure the marketplace commission rate.</p>
            </div>
            <Settings size={21} />
          </div>

          <div className="commission-setting">
            <div>
              <h3>Platform Commission Rate</h3>
              <p>
                Current commission percentage used for new order calculations.
              </p>
            </div>

            <div className="commission-input">
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                disabled={!editingCommission}
                value={commissionRate}
                onChange={(event) =>
                  setCommissionRate(Number(event.target.value))
                }
              />
              <strong>%</strong>
            </div>

            {editingCommission ? (
              <button
                className="admin-primary-button"
                onClick={() => {
                  if (commissionRate < 0 || commissionRate > 100) {
                    window.alert('Commission must be between 0 and 100.')
                    return
                  }
                  setEditingCommission(false)
                }}
              >
                Save Commission
              </button>
            ) : (
              <button
                className="admin-primary-button"
                onClick={() => setEditingCommission(true)}
              >
                Edit Rate
              </button>
            )}
          </div>

          <div className="commission-example">
            <h3>Commission Calculation Example</h3>
            <p>For a new order worth ETB 10,000:</p>
            <div className="commission-example-row">
              <span>Order amount</span>
              <strong>{money(10000)}</strong>
            </div>
            <div className="commission-example-row">
              <span>Platform commission ({commissionRate}%)</span>
              <strong>{money(10000 * commissionRate / 100)}</strong>
            </div>
            <div className="commission-example-row">
              <span>Seller earnings</span>
              <strong>{money(10000 * (100 - commissionRate) / 100)}</strong>
            </div>
          </div>

          <div className="finance-notice">
            Changing this rate affects future calculations only.
            Historical transaction commissions should remain unchanged.
          </div>
        </div>
      )}

      {/* SELLER PAYOUTS */}
      {activeTab === 'Seller Payouts' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Seller Payout Management</h3>
              <p>Review payout requests and record verified transfers.</p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Payout ID</th>
                  <th>Seller</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {payouts.map((payout) => (
                  <tr key={payout.id}>
                    <td><strong>{payout.id}</strong></td>
                    <td>{payout.seller}</td>
                    <td>{money(payout.amount)}</td>
                    <td>{payout.method}</td>
                    <td>{payout.date}</td>
                    <td>
                      <span className={`admin-status-badge ${payout.status.toLowerCase()}`}>
                        {payout.status}
                      </span>
                    </td>
                    <td>
                      <div className="finance-actions">
                        {payout.status === 'Pending' && (
                          <>
                            <button
                              className="finance-action-success"
                              onClick={() => updatePayout(payout.id, 'Approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="finance-action-danger"
                              onClick={() => updatePayout(payout.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {payout.status === 'Approved' && (
                          <button
                            className="finance-action-success"
                            onClick={() => updatePayout(payout.id, 'Paid')}
                          >
                            Mark Paid
                          </button>
                        )}

                        {payout.status === 'Paid' && (
                          <span className="finance-completed">
                            <CheckCircle size={15} /> Paid
                          </span>
                        )}

                        {payout.status === 'Rejected' && (
                          <span className="finance-completed">
                            <XCircle size={15} /> Rejected
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REFUND MANAGEMENT */}
      {activeTab === 'Refunds' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Refund Management</h3>
              <p>Review customer refund requests.</p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Refund ID</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Reason</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {refunds.map((refund) => (
                  <tr key={refund.id}>
                    <td><strong>{refund.id}</strong></td>
                    <td>{refund.orderId}</td>
                    <td>{refund.customer}</td>
                    <td>{money(refund.amount)}</td>
                    <td>{refund.reason}</td>
                    <td>{refund.date}</td>
                    <td>
                      <span className={`admin-status-badge ${refund.status.toLowerCase()}`}>
                        {refund.status}
                      </span>
                    </td>
                    <td>
                      <div className="finance-actions">
                        {refund.status === 'Pending' && (
                          <>
                            <button
                              className="finance-action-success"
                              onClick={() => updateRefund(refund.id, 'Approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="finance-action-danger"
                              onClick={() => updateRefund(refund.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {refund.status === 'Approved' && (
                          <button
                            className="finance-action-success"
                            onClick={() => updateRefund(refund.id, 'Completed')}
                          >
                            Record Refund
                          </button>
                        )}

                        {(refund.status === 'Completed' ||
                          refund.status === 'Rejected') && (
                          <span className="finance-completed">
                            {refund.status}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAYMENT METHODS */}
      {activeTab === 'Payment Methods' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Payment Methods</h3>
              <p>Monitor and manage available checkout payment methods.</p>
            </div>
          </div>

          <div className="finance-method-list">
            {methods.map((method) => (
              <div className="finance-method-card" key={method.name}>
                <div className="finance-method-icon">
                  <CreditCard size={22} />
                </div>

                <div className="finance-method-info">
                  <h3>{method.name}</h3>
                  <p>{method.type}</p>
                </div>

                <span className={`admin-status-badge ${method.enabled ? 'successful' : 'failed'}`}>
                  {method.enabled ? 'Enabled' : 'Disabled'}
                </span>

                <button
                  className={`finance-toggle ${method.enabled ? 'enabled' : ''}`}
                  onClick={() => toggleMethod(method.name)}
                  aria-label={`Toggle ${method.name}`}
                >
                  <span />
                </button>
              </div>
            ))}
          </div>

          <div className="finance-notice">
            These controls are frontend demonstrations. Actual payment
            provider activation requires provider credentials and backend
            configuration.
          </div>
        </div>
      )}

      {/* FINANCIAL REPORTS */}
      {activeTab === 'Reports' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Financial Reports</h3>
              <p>Review financial performance and export records.</p>
            </div>

            <button
              className="admin-primary-button"
              onClick={exportFinancialReport}
            >
              <Download size={17} /> Download CSV
            </button>
          </div>

          <div className="finance-report-toolbar">
            <label>
              <CalendarDays size={17} />
              Report period
            </label>
            <select
              value={reportPeriod}
              onChange={(event) => setReportPeriod(event.target.value)}
            >
              <option>All time</option>
              <option>Daily</option>
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
            </select>
          </div>

          <div className="admin-finance-grid">
            <div className="admin-finance-card">
              <span><Wallet size={20} /></span>
              <p>Revenue</p>
              <h3>{money(totalRevenue)}</h3>
            </div>

            <div className="admin-finance-card">
              <span><TrendingUp size={20} /></span>
              <p>Platform Earnings</p>
              <h3>{money(platformEarnings)}</h3>
            </div>

            <div className="admin-finance-card">
              <span><Store size={20} /></span>
              <p>Seller Earnings</p>
              <h3>{money(sellerEarnings)}</h3>
            </div>
          </div>

          <div className="finance-notice">
            Selected period: {reportPeriod}. The current demonstration
            dataset is not date-filtered yet. Historical date-based reports
            will be connected to the database.
          </div>
        </div>
      )}

      {/* PAYMENT DETAILS MODAL */}
      {selectedPayment && (
        <div
          className="finance-modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="finance-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="finance-modal-header">
              <div>
                <h3>Payment Details</h3>
                <p>{selectedPayment.id}</p>
              </div>

              <button
                className="finance-icon-button"
                onClick={() => setSelectedPayment(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="finance-detail-list">
              <div><span>Order ID</span><strong>{selectedPayment.orderId}</strong></div>
              <div><span>Customer</span><strong>{selectedPayment.customer}</strong></div>
              <div><span>Seller</span><strong>{selectedPayment.seller}</strong></div>
              <div><span>Payment Method</span><strong>{selectedPayment.method}</strong></div>
              <div><span>Date</span><strong>{selectedPayment.date}</strong></div>
              <div><span>Payment Amount</span><strong>{money(selectedPayment.amount)}</strong></div>
              <div><span>Commission</span><strong>{money(selectedPayment.commission)}</strong></div>
              <div><span>Seller Share</span><strong>{money(selectedPayment.amount - selectedPayment.commission)}</strong></div>
              <div>
                <span>Status</span>
                <strong>{selectedPayment.status}</strong>
              </div>
            </div>

            {selectedPayment.status === 'Pending' && (
              <button
                className="admin-primary-button finance-modal-action"
                onClick={() =>
                  updatePaymentStatus(selectedPayment.id, 'Successful')
                }
              >
                <CheckCircle size={17} /> Confirm Payment
              </button>
            )}

            {selectedPayment.status === 'Successful' && (
              <button
                className="finance-action-danger finance-refund-button"
                onClick={() => {
                  if (!window.confirm('Record this transaction as refunded?')) {
                    return
                  }

                  updatePaymentStatus(selectedPayment.id, 'Refunded')
                }}
              >
                <RefreshCcw size={16} /> Record Refund Status
              </button>
            )}
          </div>
        </div>
      )}

      <div className="admin-section-note">
        Demonstration mode: financial actions update local frontend state.
        Real payment confirmation, refunds, commission accounting and seller
        transfers require secure backend integration.
      </div>
    </div>
  )
}
