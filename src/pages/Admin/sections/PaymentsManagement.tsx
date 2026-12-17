
import { useEffect, useMemo, useState } from 'react'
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

import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import './PaymentsEarnings.css'

// =====================================
// TYPES
// =====================================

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
  sellerEarnings: number
  method: string
  date: string
  dateTimestamp?: number
  status: PaymentStatus
  isFirebase?: boolean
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

type FirebaseOrder = {
  id?: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  items?: Array<{
    id?: string
    name?: string
    sellerId?: string
    sellerName?: string
    storeName?: string
    ownershipStatus?: string
    price?: number
    quantity?: number
    itemTotal?: number
    commission?: number
    commissionAmount?: number
    platformCommission?: number
    commissionRate?: number
  }>
  subtotal?: number
  deliveryFee?: number
  total?: number
  payment?: string
  paymentStatus?: string
  status?: string
  commissionRate?: number
  commissionAmount?: number
  platformCommission?: number
  date?: string | { toDate?: () => Date }
  createdAt?: { toDate?: () => Date }
}

type MonthlyReport = {
  month: string
  revenue: number
  commission: number
  sellerEarnings: number
  transactions: number
}

// =====================================
// PLATFORM CONFIGURATION
// =====================================

const PLATFORM_SELLER_ID = 'FS-PLT-1797084965466'

const money = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`

// =====================================
// HISTORICAL TRANSACTIONS
// KEEP THESE RECORDS UNCHANGED
// =====================================

const initialPayments: Payment[] = [
  {
    id: 'PAY-001',
    orderId: 'ORD-1001',
    customer: 'Abebe Kebede',
    seller: 'Modern Living',
    amount: 45000,
    commission: 4500,
    sellerEarnings: 40500,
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
    sellerEarnings: 25200,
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
    sellerEarnings: 60750,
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
    sellerEarnings: 28800,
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
    sellerEarnings: 16650,
    method: 'Cash on Delivery',
    date: 'Nov 20, 2026',
    status: 'Successful',
  },
]

// =====================================
// HISTORICAL PAYOUTS
// =====================================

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

// =====================================
// HISTORICAL REFUNDS
// =====================================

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

// =====================================
// PAYMENT METHODS
// =====================================

const initialMethods = [
  { name: 'Telebirr', type: 'Mobile Money', enabled: true },
  { name: 'CBE Birr', type: 'Mobile Money', enabled: true },
  { name: 'Bank Transfer', type: 'Bank Payment', enabled: true },
  { name: 'Cash on Delivery', type: 'Offline Payment', enabled: true },
  { name: 'International Card', type: 'Card Payment', enabled: false },
]

// =====================================
// DATE HELPERS
// =====================================

function getOrderDateValue(order: FirebaseOrder): Date | null {
  try {
    if (
      order.date &&
      typeof order.date === 'object' &&
      typeof order.date.toDate === 'function'
    ) {
      return order.date.toDate()
    }

    if (typeof order.date === 'string' && order.date) {
      const parsed = new Date(order.date)

      if (!Number.isNaN(parsed.getTime())) {
        return parsed
      }
    }

    if (
      order.createdAt &&
      typeof order.createdAt.toDate === 'function'
    ) {
      return order.createdAt.toDate()
    }
  } catch (error) {
    console.error('Unable to read order date:', error)
  }

  return null
}

function getOrderDate(order: FirebaseOrder): string {
  const date = getOrderDateValue(order)

  if (!date) return 'Date unavailable'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function getPaymentDateTimestamp(dateString: string): number | undefined {
  const parsed = new Date(dateString)

  return Number.isNaN(parsed.getTime())
    ? undefined
    : parsed.getTime()
}

// =====================================
// PAYMENT STATUS MAPPING
// =====================================

function getPaymentStatus(order: FirebaseOrder): PaymentStatus {
  const status = String(order.paymentStatus || '')
    .trim()
    .toLowerCase()

  if (
    ['successful', 'success', 'paid', 'collected', 'completed'].includes(status)
  ) {
    return 'Successful'
  }

  if (['failed', 'failure', 'declined'].includes(status)) {
    return 'Failed'
  }

  if (['refunded', 'refund'].includes(status)) {
    return 'Refunded'
  }

  return 'Pending'
}

// =====================================
// SELLER NAME MAPPING
// =====================================

function getSellerName(order: FirebaseOrder): string {
  const names = Array.from(
    new Set(
      (order.items || [])
        .map((item) => {
          return (
            item.storeName ||
            item.sellerName ||
            (item.sellerId === PLATFORM_SELLER_ID
              ? 'Furniture Studio'
              : item.sellerId)
          )
        })
        .filter((name): name is string => Boolean(name)),
    ),
  )

  if (names.length === 0) return 'Furniture Studio'

  if (names.length === 1) return names[0]

  return 'Multiple Sellers'
}

// =====================================
// ITEM AMOUNT HELPER
// =====================================

function getItemAmount(item: NonNullable<FirebaseOrder['items']>[number]) {
  const amount =
    typeof item.itemTotal === 'number'
      ? item.itemTotal
      : Number(item.price || 0) * Number(item.quantity || 1)

  return Number.isFinite(amount) && amount > 0 ? amount : 0
}

// =====================================
// CHECK ELIGIBLE EXTERNAL SELLER ITEMS
// =====================================

function isEligibleExternalSellerItem(
  item: NonNullable<FirebaseOrder['items']>[number],
): boolean {
  const ownership = String(item.ownershipStatus || '').toLowerCase()

  if (
    ownership === 'platform' ||
    ownership === 'pending_review' ||
    item.sellerId === PLATFORM_SELLER_ID ||
    !item.sellerId
  ) {
    return false
  }

  return true
}

// =====================================
// COMMISSION CALCULATION
// =====================================

function calculateOrderCommission(
  order: FirebaseOrder,
  commissionRate: number,
): number {
  // Use saved order-level commission snapshot if available.
  if (
    typeof order.commissionAmount === 'number' &&
    Number.isFinite(order.commissionAmount)
  ) {
    return order.commissionAmount
  }

  if (
    typeof order.platformCommission === 'number' &&
    Number.isFinite(order.platformCommission)
  ) {
    return order.platformCommission
  }

  let totalCommission = 0

  for (const item of order.items || []) {
    if (!isEligibleExternalSellerItem(item)) {
      continue
    }

    const savedCommission =
      item.platformCommission ??
      item.commissionAmount ??
      item.commission

    if (
      typeof savedCommission === 'number' &&
      Number.isFinite(savedCommission)
    ) {
      totalCommission += savedCommission
      continue
    }

    const itemAmount = getItemAmount(item)

    const itemRate =
      typeof item.commissionRate === 'number'
        ? item.commissionRate
        : commissionRate

    totalCommission += itemAmount * itemRate / 100
  }

  return totalCommission
}

// =====================================
// SELLER EARNINGS CALCULATION
// =====================================

function calculateSellerEarnings(
  order: FirebaseOrder,
  commissionRate: number,
): number {
  // Only external seller products contribute to seller earnings.
  // Platform-owned products and unverified products are excluded.
  const eligibleSellerAmount = (order.items || []).reduce(
    (sum, item) => {
      if (!isEligibleExternalSellerItem(item)) {
        return sum
      }

      return sum + getItemAmount(item)
    },
    0,
  )

  if (eligibleSellerAmount <= 0) {
    return 0
  }

  // Use the same commission calculation used for platform earnings.
  const commission = calculateOrderCommission(order, commissionRate)

  return Math.max(0, eligibleSellerAmount - commission)
}

// =====================================
// FIREBASE ORDER MAPPING
// =====================================

function mapFirebaseOrder(
  order: FirebaseOrder,
  documentId: string,
  commissionRate: number,
): Payment {
  const orderId = order.id || documentId

  // Product subtotal excludes delivery charges.
  const amount =
    typeof order.subtotal === 'number'
      ? order.subtotal
      : (order.items || []).reduce((sum, item) => {
          return sum + getItemAmount(item)
        }, 0)

  const orderDate = getOrderDateValue(order)

  return {
    id: `ORDER-${orderId}`,
    orderId,
    customer: order.customerName || 'Customer',
    seller: getSellerName(order),
    amount,
    commission: calculateOrderCommission(order, commissionRate),
    sellerEarnings: calculateSellerEarnings(order, commissionRate),
    method: order.payment || 'Not specified',
    date: getOrderDate(order),
    dateTimestamp: orderDate?.getTime(),
    status: getPaymentStatus(order),
    isFirebase: true,
  }
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function PaymentsEarnings() {
  const [activeTab, setActiveTab] = useState<Tab>('Overview')

  const [payments, setPayments] = useState<Payment[]>(initialPayments)
  const [firebaseOrders, setFirebaseOrders] = useState<Payment[]>([])

  const [payouts, setPayouts] = useState<Payout[]>(initialPayouts)
  const [refunds, setRefunds] = useState<Refund[]>(initialRefunds)
  const [methods, setMethods] = useState(initialMethods)

  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('All')

  const [commissionRate, setCommissionRate] = useState(10)
  const [editingCommission, setEditingCommission] = useState(false)
  const [savingCommission, setSavingCommission] = useState(false)

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [reportPeriod, setReportPeriod] = useState('All time')

  const [loadingOrders, setLoadingOrders] = useState(true)
  const [firebaseError, setFirebaseError] = useState('')

  // =====================================
  // COMBINED TRANSACTIONS
  // =====================================

  const allPayments = useMemo(() => {
    const historicalOrderIds = new Set(
      payments.map((payment) => payment.orderId),
    )

    const newOrders = firebaseOrders.filter(
      (payment) => !historicalOrderIds.has(payment.orderId),
    )

    return [...newOrders, ...payments].sort((a, b) => {
      const dateA =
        a.dateTimestamp ?? getPaymentDateTimestamp(a.date) ?? 0

      const dateB =
        b.dateTimestamp ?? getPaymentDateTimestamp(b.date) ?? 0

      return dateB - dateA
    })
  }, [firebaseOrders, payments])

  // =====================================
  // REAL-TIME FIRESTORE ORDERS
  // =====================================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const newPayments = snapshot.docs.map((orderDoc) => {
          const order = orderDoc.data() as FirebaseOrder

          return mapFirebaseOrder(
            order,
            orderDoc.id,
            commissionRate,
          )
        })

        setFirebaseOrders(newPayments)
        setLoadingOrders(false)
        setFirebaseError('')
      },
      (error) => {
        console.error('PAYMENTS FIREBASE ORDERS ERROR:', error)

        setFirebaseError(
          error.code === 'permission-denied'
            ? 'Permission denied. Check your Firestore orders read rules.'
            : error.message,
        )

        setLoadingOrders(false)
      },
    )

    return () => unsubscribe()
  }, [commissionRate])

  // =====================================
  // REAL-TIME COMMISSION SETTINGS
  // =====================================

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'finance')

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data()

          if (
            typeof data.commissionRate === 'number' &&
            data.commissionRate >= 0 &&
            data.commissionRate <= 100
          ) {
            setCommissionRate(data.commissionRate)
          }
        }
      },
      (error) => {
        console.error('FINANCE SETTINGS ERROR:', error)
      },
    )

    return () => unsubscribe()
  }, [])

  // =====================================
  // REPORT DATE FILTERING
  // =====================================

  const reportPayments = useMemo(() => {
    if (reportPeriod === 'All time') {
      return allPayments
    }

    const now = new Date()
    const start = new Date(now)
    const end = new Date(now)

    start.setHours(0, 0, 0, 0)
    end.setHours(23, 59, 59, 999)

    if (reportPeriod === 'Daily') {
      // Current calendar day.
    } else if (reportPeriod === 'Weekly') {
      // Current day and previous six calendar days.
      start.setDate(start.getDate() - 6)
    } else if (reportPeriod === 'Monthly') {
      // First day of current month.
      start.setDate(1)
    } else if (reportPeriod === 'Yearly') {
      // First day of current year.
      start.setMonth(0, 1)
    }

    return allPayments.filter((payment) => {
      const timestamp =
        payment.dateTimestamp ??
        getPaymentDateTimestamp(payment.date)

      if (timestamp === undefined) {
        return false
      }

      const paymentDate = new Date(timestamp)

      return paymentDate >= start && paymentDate <= end
    })
  }, [allPayments, reportPeriod])

  // =====================================
  // FINANCIAL CALCULATIONS
  // =====================================

  const successfulPayments = allPayments.filter(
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

  const sellerEarnings = successfulPayments.reduce(
    (sum, payment) => sum + payment.sellerEarnings,
    0,
  )

  const pendingPayments = allPayments
    .filter((payment) => payment.status === 'Pending')
    .reduce((sum, payment) => sum + payment.amount, 0)

 

  const refundedAmount = refunds
    .filter((refund) => refund.status === 'Completed')
    .reduce((sum, refund) => sum + refund.amount, 0)

  // =====================================
  // REPORT FINANCIAL CALCULATIONS
  // =====================================

  const reportSuccessfulPayments = useMemo(
    () =>
      reportPayments.filter(
        (payment) => payment.status === 'Successful',
      ),
    [reportPayments],
  )

  const reportTotalRevenue = reportSuccessfulPayments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  )

  const reportPlatformEarnings = reportSuccessfulPayments.reduce(
    (sum, payment) => sum + payment.commission,
    0,
  )

  const reportSellerEarnings = reportSuccessfulPayments.reduce(
    (sum, payment) => sum + payment.sellerEarnings,
    0,
  )

  const collectedPayments = reportTotalRevenue

  const reportPendingPayments = reportPayments
    .filter((payment) => payment.status === 'Pending')
    .reduce((sum, payment) => sum + payment.amount, 0)

  const reportFailedPayments = reportPayments
    .filter((payment) => payment.status === 'Failed')
    .reduce((sum, payment) => sum + payment.amount, 0)

  // =====================================
  // MONTHLY REPORT DATA
  // =====================================

  const monthlyReports = useMemo(() => {
    const months: Record<
      string,
      {
        revenue: number
        commission: number
        sellerEarnings: number
        transactions: number
      }
    > = {}

    for (const payment of reportSuccessfulPayments) {
      const timestamp =
        payment.dateTimestamp ??
        getPaymentDateTimestamp(payment.date)

      if (timestamp === undefined) continue

      const date = new Date(timestamp)

      if (Number.isNaN(date.getTime())) continue

      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1,
      ).padStart(2, '0')}`

      if (!months[monthKey]) {
        months[monthKey] = {
          revenue: 0,
          commission: 0,
          sellerEarnings: 0,
          transactions: 0,
        }
      }

      months[monthKey].revenue += payment.amount
      months[monthKey].commission += payment.commission
      months[monthKey].sellerEarnings += payment.sellerEarnings
      months[monthKey].transactions += 1
    }

    return Object.entries(months)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([month, values]) => ({
        month,
        ...values,
      }))
  }, [reportSuccessfulPayments])

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredPayments = useMemo(() => {
    return allPayments.filter((payment) => {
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
        paymentFilter === 'All' ||
        payment.status === paymentFilter

      return matchesSearch && matchesFilter
    })
  }, [allPayments, search, paymentFilter])

  // =====================================
  // HISTORICAL PAYMENT STATUS
  // =====================================

  const updatePaymentStatus = (
    paymentId: string,
    status: PaymentStatus,
  ) => {
    setPayments((current) =>
      current.map((payment) =>
        payment.id === paymentId
          ? { ...payment, status }
          : payment,
      ),
    )

    setSelectedPayment(null)
  }

  // =====================================
  // PAYOUT MANAGEMENT
  // =====================================

  const updatePayout = (
    payoutId: string,
    status: PayoutStatus,
  ) => {
    const action =
      status === 'Paid'
        ? 'Confirm that you have actually transferred this money to the seller?'
        : `Change this payout status to ${status}?`

    if (!window.confirm(action)) return

    setPayouts((current) =>
      current.map((payout) =>
        payout.id === payoutId
          ? { ...payout, status }
          : payout,
      ),
    )
  }

  // =====================================
  // REFUND MANAGEMENT
  // =====================================

  const updateRefund = (
    refundId: string,
    status: RefundStatus,
  ) => {
    const action =
      status === 'Completed'
        ? 'Confirm that the refund has actually been sent to the customer?'
        : `Are you sure you want to ${status.toLowerCase()} this refund?`

    if (!window.confirm(action)) return

    setRefunds((current) =>
      current.map((refund) =>
        refund.id === refundId
          ? { ...refund, status }
          : refund,
      ),
    )
  }

  // =====================================
  // PAYMENT METHOD MANAGEMENT
  // =====================================

  const toggleMethod = (methodName: string) => {
    setMethods((current) =>
      current.map((method) =>
        method.name === methodName
          ? { ...method, enabled: !method.enabled }
          : method,
      ),
    )
  }

  // =====================================
  // SAVE COMMISSION RATE TO FIRESTORE
  // =====================================

  const saveCommission = async () => {
    if (
      !Number.isFinite(commissionRate) ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      window.alert('Commission must be between 0 and 100.')
      return
    }

    try {
      setSavingCommission(true)

      await setDoc(
        doc(db, 'settings', 'finance'),
        {
          commissionRate,
          updatedAt: serverTimestamp(),
        },
      )

      setEditingCommission(false)

      window.alert('Commission rate saved successfully.')
    } catch (error) {
      console.error('COMMISSION SAVE FAILED:', error)

      window.alert(
        'Unable to save commission rate. Check your Firestore security rules and admin permissions.',
      )
    } finally {
      setSavingCommission(false)
    }
  }

  // =====================================
  // CSV EXPORT
  // =====================================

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
        'Seller Earnings',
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
        payment.sellerEarnings,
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
        ['Report Period', reportPeriod],
        ['Total Sales', reportTotalRevenue],
        ['Collected Payments', collectedPayments],
        ['Platform Commission', reportPlatformEarnings],
        ['External Seller Earnings', reportSellerEarnings],
        ['Pending Payments', reportPendingPayments],
        ['Failed Payments', reportFailedPayments],
        ['Completed Refunds (All Time)', refundedAmount],
        ['Commission Rate', `${commissionRate}%`],
        ['Successful Transactions', reportSuccessfulPayments.length],
      ],
      'furniture-studio-financial-report.csv',
    )
  }

  // =====================================
  // NAVIGATION TABS
  // =====================================

  const tabs: { name: Tab; icon: typeof Wallet }[] = [
    { name: 'Overview', icon: Wallet },
    { name: 'Transactions', icon: CreditCard },
    { name: 'Commission', icon: TrendingUp },
    { name: 'Seller Payouts', icon: Store },
    { name: 'Refunds', icon: RefreshCcw },
    { name: 'Payment Methods', icon: Banknote },
    { name: 'Reports', icon: FileText },
  ]

  // =====================================
  // UI
  // =====================================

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

      {/* FIREBASE CONNECTION STATUS */}

      {firebaseError && (
        <div className="finance-notice">
          Firebase connection error: {firebaseError}
        </div>
      )}

      {loadingOrders && (
        <div className="finance-notice">
          Loading customer transactions from Firebase...
        </div>
      )}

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

      {/* =====================================
          FINANCIAL OVERVIEW
      ===================================== */}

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
              <small>External seller share</small>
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
                  {allPayments.slice(0, 5).map((payment) => (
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

                  {allPayments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="admin-table-empty">
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* =====================================
          TRANSACTION MANAGEMENT
      ===================================== */}

      {activeTab === 'Transactions' && (
        <div className="admin-panel">

          <div className="admin-panel-heading">
            <div>
              <h3>Transaction History</h3>
              <p>Search and manage customer payment records.</p>
            </div>

            <button
              className="admin-primary-button"
              onClick={exportTransactions}
            >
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

      {/* =====================================
          COMMISSION MANAGEMENT
      ===================================== */}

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
                disabled={!editingCommission || savingCommission}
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
                disabled={savingCommission}
                onClick={saveCommission}
              >
                {savingCommission ? 'Saving...' : 'Save Commission'}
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
            <p>For an external seller order worth ETB 10,000:</p>

            <div className="commission-example-row">
              <span>Product amount</span>
              <strong>{money(10000)}</strong>
            </div>

            <div className="commission-example-row">
              <span>Platform commission ({commissionRate}%)</span>
              <strong>
                {money(10000 * commissionRate / 100)}
              </strong>
            </div>

            <div className="commission-example-row">
              <span>Seller earnings</span>
              <strong>
                {money(10000 * (100 - commissionRate) / 100)}
              </strong>
            </div>
          </div>

          <div className="finance-notice">
            Changing this rate affects future order calculations only.
            Historical transaction commissions remain unchanged.
            Furniture Studio products and delivery fees are excluded
            from external seller commission.
          </div>
        </div>
      )}

      {/* =====================================
          SELLER PAYOUTS
      ===================================== */}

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
                              onClick={() =>
                                updatePayout(payout.id, 'Approved')
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="finance-action-danger"
                              onClick={() =>
                                updatePayout(payout.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {payout.status === 'Approved' && (
                          <button
                            className="finance-action-success"
                            onClick={() =>
                              updatePayout(payout.id, 'Paid')
                            }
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

      {/* =====================================
          REFUND MANAGEMENT
      ===================================== */}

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
                              onClick={() =>
                                updateRefund(refund.id, 'Approved')
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="finance-action-danger"
                              onClick={() =>
                                updateRefund(refund.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {refund.status === 'Approved' && (
                          <button
                            className="finance-action-success"
                            onClick={() =>
                              updateRefund(refund.id, 'Completed')
                            }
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

      {/* =====================================
          PAYMENT METHODS
      ===================================== */}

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

      {/* =====================================
          FINANCIAL REPORTS
      ===================================== */}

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
              <p>Total Sales</p>
              <h3>{money(reportTotalRevenue)}</h3>
              <small>Successful product sales</small>
            </div>

            <div className="admin-finance-card">
              <span><CheckCircle size={20} /></span>
              <p>Collected Payments</p>
              <h3>{money(collectedPayments)}</h3>
              <small>Confirmed payments only</small>
            </div>

            <div className="admin-finance-card">
              <span><TrendingUp size={20} /></span>
              <p>Platform Commission</p>
              <h3>{money(reportPlatformEarnings)}</h3>
              <small>External seller commission</small>
            </div>

            <div className="admin-finance-card">
              <span><Store size={20} /></span>
              <p>Seller Earnings</p>
              <h3>{money(reportSellerEarnings)}</h3>
              <small>External seller share</small>
            </div>

            <div className="admin-finance-card">
              <span><Clock size={20} /></span>
              <p>Pending Payments</p>
              <h3>{money(reportPendingPayments)}</h3>
              <small>Awaiting confirmation</small>
            </div>

            <div className="admin-finance-card">
              <span><XCircle size={20} /></span>
              <p>Failed Payments</p>
              <h3>{money(reportFailedPayments)}</h3>
              <small>Unsuccessful transactions</small>
            </div>

          </div>

          {/* MONTHLY REVENUE BREAKDOWN */}

          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Monthly Revenue Breakdown</h3>
                <p>
                  Monthly sales, platform commission and external seller earnings.
                </p>
              </div>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Transactions</th>
                    <th>Total Sales</th>
                    <th>Platform Commission</th>
                    <th>Seller Earnings</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyReports.map((report: MonthlyReport) => (
                    <tr key={report.month}>
                      <td>
                        <strong>
                          {new Date(
                            `${report.month}-01T00:00:00`,
                          ).toLocaleDateString('en-US', {
                            month: 'long',
                            year: 'numeric',
                          })}
                        </strong>
                      </td>

                      <td>{report.transactions}</td>
                      <td>{money(report.revenue)}</td>
                      <td>{money(report.commission)}</td>
                      <td>{money(report.sellerEarnings)}</td>
                    </tr>
                  ))}

                  {monthlyReports.length === 0 && (
                    <tr>
                      <td colSpan={5} className="admin-table-empty">
                        No successful transactions found for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="finance-notice">
            <strong>Financial report information:</strong>
            <ul>
              <li>
                Reports use the main Firebase <code>orders</code> collection
                as the primary transaction source.
              </li>
              <li>
                Seller orders and internal orders are not counted separately,
                preventing duplicate sales.
              </li>
              <li>
                Platform commission is calculated only on eligible external
                seller products.
              </li>
              <li>
                Furniture Studio-owned products and delivery fees are excluded
                from external seller commission.
              </li>
              <li>
                Cash on Delivery and online payments remain pending until
                their payment status is confirmed.
              </li>
              <li>
                Completed refunds currently use the existing local demonstration
                records and are not yet connected to Firebase.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* =====================================
          PAYMENT DETAILS MODAL
      ===================================== */}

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
              <div>
                <span>Order ID</span>
                <strong>{selectedPayment.orderId}</strong>
              </div>

              <div>
                <span>Customer</span>
                <strong>{selectedPayment.customer}</strong>
              </div>

              <div>
                <span>Seller</span>
                <strong>{selectedPayment.seller}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{selectedPayment.method}</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{selectedPayment.date}</strong>
              </div>

              <div>
                <span>Payment Amount</span>
                <strong>{money(selectedPayment.amount)}</strong>
              </div>

              <div>
                <span>Commission</span>
                <strong>{money(selectedPayment.commission)}</strong>
              </div>

              <div>
                <span>Seller Share</span>
                <strong>
                  {money(selectedPayment.sellerEarnings)}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedPayment.status}</strong>
              </div>
            </div>

            {/* Only historical demo records can be changed locally. */}

            {!selectedPayment.isFirebase &&
              selectedPayment.status === 'Pending' && (
                <button
                  className="admin-primary-button finance-modal-action"
                  onClick={() =>
                    updatePaymentStatus(
                      selectedPayment.id,
                      'Successful',
                    )
                  }
                >
                  <CheckCircle size={17} /> Confirm Payment
                </button>
              )}

            {!selectedPayment.isFirebase &&
              selectedPayment.status === 'Successful' && (
                <button
                  className="finance-action-danger finance-refund-button"
                  onClick={() => {
                    if (
                      !window.confirm(
                        'Record this transaction as refunded?',
                      )
                    ) {
                      return
                    }

                    updatePaymentStatus(
                      selectedPayment.id,
                      'Refunded',
                    )
                  }}
                >
                  <RefreshCcw size={16} /> Record Refund Status
                </button>
              )}

            {selectedPayment.isFirebase && (
              <div className="finance-notice">
                This transaction is synchronized from the customer
                order in Firebase. Payment status must be updated
                through a verified payment or collection process.
              </div>
            )}

          </div>
        </div>
      )}

      <div className="admin-section-note">
        Historical transactions are preserved. New orders are synchronized
        from Firebase. Payment confirmation, refunds and seller transfers
        still require verified payment processing.
      </div>

    </div>
  )
}
