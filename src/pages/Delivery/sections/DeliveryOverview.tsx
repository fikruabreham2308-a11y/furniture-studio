
import { useEffect, useMemo, useState } from 'react'
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  TrendingUp,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Target,
  Award,
  Activity,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import './DeliveryOverview.css'
import DeliveryStatCard from '../components/DeliveryStatCard'
import DeliveryTable from '../components/DeliveryTable'

import type {
  DeliveryTableRow,
  DeliveryStatus,
} from '../components/DeliveryTable'

type DeliveryAssignment = DeliveryTableRow & {
  assignedAtMillis: number
}

const validStatuses: DeliveryStatus[] = [
  'Assigned',
  'Accepted',
  'Pending',
  'Ready for Pickup',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivered',
  'Failed',
  'Cancelled',
]

const getDeliveryStatus = (value: unknown): DeliveryStatus => {
  if (
    typeof value === 'string' &&
    validStatuses.includes(value as DeliveryStatus)
  ) {
    return value as DeliveryStatus
  }

  return 'Assigned'
}

const getTimestampMillis = (value: unknown): number => {
  if (value instanceof Date) {
    return value.getTime()
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().getTime()
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value).getTime()
    return Number.isNaN(parsed) ? 0 : parsed
  }

  return 0
}

const formatDeliveryDate = (value: unknown): string => {
  const milliseconds = getTimestampMillis(value)

  if (milliseconds > 0) {
    return new Date(milliseconds).toLocaleDateString()
  }

  return 'Date not available'
}

function DeliveryOverview() {
  const { firebaseUser, profile } = useAuth()

  const [assignments, setAssignments] =
    useState<DeliveryAssignment[]>([])

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  // =====================================
  // LOAD FIRESTORE ASSIGNMENTS
  // =====================================

  useEffect(() => {
    if (!firebaseUser) {
      setAssignments([])
      setLoading(false)
      return
    }

    setLoading(true)
    setErrorMessage('')

    const assignmentsQuery = query(
      collection(db, 'deliveryAssignments'),
      where('deliveryAgentId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const firestoreAssignments: DeliveryAssignment[] =
          snapshot.docs.map((assignmentDoc) => {
            const data = assignmentDoc.data()

            const amountValue = data.deliveryFee ?? data.amount

            const assignedAtMillis = getTimestampMillis(
              data.assignedAt
            )

            return {
              id: assignmentDoc.id,

              orderId: String(data.orderId ?? 'Order'),

              customer: String(
                data.customer ?? data.customerName ?? 'Customer'
              ),

              customerPhone: String(data.customerPhone ?? ''),

              destination: String(
                data.destination ?? 'Not specified'
              ),

              pickupLocation: String(
                data.pickupLocation ?? 'Not specified'
              ),

              date: formatDeliveryDate(
                data.date ?? data.assignedAt
              ),

              amount:
                typeof amountValue === 'number'
                  ? `ETB ${amountValue.toLocaleString()}`
                  : typeof amountValue === 'string'
                    ? amountValue
                    : '',

              status: getDeliveryStatus(data.status),

              assignedAtMillis,
            }
          })

        firestoreAssignments.sort(
          (a, b) => b.assignedAtMillis - a.assignedAtMillis
        )

        setAssignments(firestoreAssignments)
        setLoading(false)
        setErrorMessage('')
      },
      (error) => {
        console.error(
          'Failed to load delivery overview:',
          error
        )

        setErrorMessage(
          'Unable to load your delivery information. Please try again.'
        )

        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser])

  // =====================================
  // CURRENT DATE AND DELIVERY AGENT
  // =====================================

  const today = new Date()

  const todayLabel = today.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const deliveryAgentName =
    profile?.fullName ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'Delivery Personnel'

  // =====================================
  // DELIVERY STATISTICS
  // =====================================

  const totalAssignments = assignments.length

  const pendingDeliveries = assignments.filter(
    (delivery) =>
      ['Assigned', 'Pending', 'Ready for Pickup'].includes(
        delivery.status
      )
  ).length

  const activeDeliveries = assignments.filter(
    (delivery) =>
      ['Accepted', 'Picked Up', 'In Transit', 'Arrived'].includes(
        delivery.status
      )
  ).length

  const completedDeliveries = assignments.filter(
    (delivery) => delivery.status === 'Delivered'
  ).length

  const failedDeliveries = assignments.filter(
    (delivery) => delivery.status === 'Failed'
  ).length

  const resolvedDeliveries =
    completedDeliveries + failedDeliveries

  const successRate =
    resolvedDeliveries > 0
      ? Math.round(
          (completedDeliveries / resolvedDeliveries) * 100
        )
      : 0

  const performanceLabel =
    resolvedDeliveries === 0
      ? 'Not enough data'
      : successRate >= 95
        ? 'Excellent'
        : successRate >= 80
          ? 'Good'
          : 'Needs improvement'

  // =====================================
  // TODAY'S ASSIGNMENTS
  // =====================================

  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ).getTime()

  const tomorrowStart = todayStart + 24 * 60 * 60 * 1000

  const newAssignmentsToday = assignments.filter(
    (delivery) =>
      delivery.assignedAtMillis >= todayStart &&
      delivery.assignedAtMillis < tomorrowStart
  ).length

  // =====================================
  // RECENT DELIVERIES
  // =====================================

  const recentDeliveries = useMemo(
    () => assignments.slice(0, 5),
    [assignments]
  )

  // =====================================
  // UPDATE DELIVERY STATUS
  // =====================================

  const handleStatusChange = async (
    delivery: DeliveryTableRow,
    nextStatus: DeliveryStatus
  ) => {
    if (!firebaseUser || updatingId) {
      return
    }

    setUpdatingId(delivery.id)
    setErrorMessage('')

    try {
      const assignmentRef = doc(
        db,
        'deliveryAssignments',
        delivery.id
      )

      await updateDoc(assignmentRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      })

      // Firestore listener updates the page automatically.
    } catch (error) {
      console.error(
        'Failed to update delivery status:',
        error
      )

      setErrorMessage(
        'Unable to update delivery status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // =====================================
  // VIEW DELIVERY DETAILS
  // =====================================

  const handleViewDelivery = (delivery: DeliveryTableRow) => {
    window.alert(
      `Delivery Details\n\n` +
      `Order: ${delivery.orderId}\n` +
      `Customer: ${delivery.customer}\n` +
      `Phone: ${delivery.customerPhone || 'Not available'}\n` +
      `Pickup: ${delivery.pickupLocation || 'Not specified'}\n` +
      `Destination: ${delivery.destination}\n` +
      `Date: ${delivery.date}\n` +
      `Status: ${delivery.status}`
    )
  }

  // =====================================
  // CALL CUSTOMER
  // =====================================

  const handleCallCustomer = (delivery: DeliveryTableRow) => {
    if (delivery.customerPhone) {
      window.location.href = `tel:${delivery.customerPhone}`
    }
  }

  // =====================================
  // PAGE UI
  // =====================================

  return (
    <div className="delivery-overview">

      {/* WELCOME SECTION */}

      <section className="delivery-welcome-section">
        <div className="delivery-welcome-content">
          <span className="delivery-welcome-label">
            DELIVERY PERSONNEL PORTAL
          </span>

          <h2>
            Welcome back, <span>{deliveryAgentName}!</span>
          </h2>

          <p>
            Here's your delivery activity and performance summary.
            Keep up the great work and deliver with excellence.
          </p>

          <div className="delivery-welcome-meta">
            <span>
              <CalendarDays size={15} />
              {todayLabel}
            </span>

            <span className="delivery-account-status">
              <span className="delivery-online-dot" />
              Delivery Dashboard
            </span>
          </div>
        </div>

        <div className="delivery-welcome-illustration">
          <div className="delivery-welcome-circle">
            <Truck size={66} strokeWidth={1.4} />
          </div>

          <div className="delivery-welcome-decoration decoration-one" />
          <div className="delivery-welcome-decoration decoration-two" />
        </div>
      </section>

      {/* FIRESTORE FEEDBACK */}

      {errorMessage && (
        <div className="delivery-overview-error" role="alert">
          {errorMessage}
        </div>
      )}

      {/* STATISTICS */}

      <section className="delivery-overview-stats">
        <DeliveryStatCard
          title="Total Assignments"
          value={loading ? '...' : totalAssignments}
          icon={Package}
          trend="neutral"
          trendValue="All records"
          description="Assigned to your account"
          variant="green"
        />

        <DeliveryStatCard
          title="Pending Deliveries"
          value={loading ? '...' : pendingDeliveries}
          icon={Clock}
          trend="neutral"
          trendValue="Awaiting action"
          description="Waiting for your action"
          variant="gold"
        />

        <DeliveryStatCard
          title="In Progress"
          value={loading ? '...' : activeDeliveries}
          icon={Truck}
          trend="neutral"
          trendValue="Active deliveries"
          description="Currently being handled"
          variant="blue"
        />

        <DeliveryStatCard
          title="Completed Deliveries"
          value={loading ? '...' : completedDeliveries}
          icon={CheckCircle2}
          trend="neutral"
          trendValue="Successfully delivered"
          description="Confirmed completed orders"
          variant="purple"
        />
      </section>

      {/* PERFORMANCE AND ACTIVITY */}

      <section className="delivery-overview-middle">

        {/* PERFORMANCE CARD */}

        <div className="delivery-performance-card">
          <div className="delivery-section-heading">
            <div>
              <h3>Delivery Performance</h3>
              <p>Your completed and failed deliveries</p>
            </div>

            <div className="delivery-performance-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <div className="delivery-performance-score">
            <div>
              <span className="delivery-performance-number">
                {loading
                  ? '...'
                  : resolvedDeliveries > 0
                    ? `${successRate}%`
                    : '—'}
              </span>

              <span className="delivery-performance-caption">
                Success Rate
              </span>
            </div>

            <div className="delivery-performance-badge">
              <ArrowUpRight size={14} />
              {loading ? 'Loading' : performanceLabel}
            </div>
          </div>

          <div className="delivery-performance-progress">
            <div className="delivery-performance-progress-track">
              <div
                className="delivery-performance-progress-fill"
                style={{
                  width: `${successRate}%`,
                }}
              />
            </div>

            <div className="delivery-performance-progress-labels">
              <span>0%</span>
              <span>
                {resolvedDeliveries > 0
                  ? `${resolvedDeliveries} resolved deliveries`
                  : 'No completed records yet'}
              </span>
              <span>100%</span>
            </div>
          </div>

          <div className="delivery-performance-divider" />

          <div className="delivery-performance-details">
            <div>
              <span className="performance-detail-icon completed">
                <CheckCircle2 size={17} />
              </span>

              <div>
                <strong>
                  {loading ? '...' : completedDeliveries}
                </strong>
                <span>Successful</span>
              </div>
            </div>

            <div>
              <span className="performance-detail-icon failed">
                <Activity size={17} />
              </span>

              <div>
                <strong>
                  {loading ? '...' : failedDeliveries}
                </strong>
                <span>Failed</span>
              </div>
            </div>
          </div>
        </div>

        {/* DAILY SUMMARY */}

        <div className="delivery-daily-summary">
          <div className="delivery-section-heading">
            <div>
              <h3>Today's Summary</h3>
              <p>Your current delivery activity</p>
            </div>

            <div className="delivery-summary-icon">
              <CalendarDays size={19} />
            </div>
          </div>

          <div className="delivery-summary-list">

            <div className="delivery-summary-item">
              <div className="delivery-summary-item-icon assigned">
                <Package size={18} />
              </div>

              <div className="delivery-summary-item-info">
                <strong>New Assignments</strong>
                <span>Assigned to you today</span>
              </div>

              <strong className="delivery-summary-number">
                {loading ? '...' : newAssignmentsToday}
              </strong>
            </div>

            <div className="delivery-summary-item">
              <div className="delivery-summary-item-icon active">
                <Truck size={18} />
              </div>

              <div className="delivery-summary-item-info">
                <strong>In Progress</strong>
                <span>Currently being handled</span>
              </div>

              <strong className="delivery-summary-number">
                {loading ? '...' : activeDeliveries}
              </strong>
            </div>

            <div className="delivery-summary-item">
              <div className="delivery-summary-item-icon complete">
                <CheckCircle2 size={18} />
              </div>

              <div className="delivery-summary-item-info">
                <strong>Completed Today</strong>
                <span>Completion date not tracked</span>
              </div>

              <strong className="delivery-summary-number">
                —
              </strong>
            </div>

          </div>

          <div className="delivery-summary-footer">
            <Target size={16} />
            <span>New assignments today</span>
            <strong>{loading ? '...' : newAssignmentsToday}</strong>
          </div>
        </div>
      </section>

      {/* QUICK PERFORMANCE CARDS */}

      <section className="delivery-quick-insights">

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon gold">
            <Award size={21} />
          </div>

          <div>
            <span>Performance Rating</span>
            <strong>
              {loading ? 'Loading' : performanceLabel}
            </strong>
            <small>
              Based on delivered and failed assignments
            </small>
          </div>
        </div>

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon green">
            <MapPin size={21} />
          </div>

          <div>
            <span>Current Assignment</span>
            <strong>
              {loading ? '...' : `${activeDeliveries} Active`}
            </strong>
            <small>Currently active deliveries</small>
          </div>
        </div>

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon blue">
            <TrendingUp size={21} />
          </div>

          <div>
            <span>Total Earnings</span>
            <strong>Not available</strong>
            <small>Earnings records are not yet connected</small>
          </div>
        </div>

      </section>

      {/* RECENT DELIVERIES */}

      <section className="delivery-recent-section">
        <DeliveryTable
          title="Recent Deliveries"
          subtitle="Monitor your latest assigned and completed deliveries."
          data={recentDeliveries}
          onView={handleViewDelivery}
          onCall={handleCallCustomer}
          onStatusChange={handleStatusChange}
          showPickup
          showAmount
          emptyMessage={
            loading
              ? 'Loading your delivery assignments...'
              : 'No delivery assignments have been assigned to you yet.'
          }
        />
      </section>

      {/* FOOTER INFORMATION */}

      <div className="delivery-overview-footer">
        <span>
          <span className="delivery-online-dot" />
          Delivery Portal
        </span>

        <span>
          {loading
            ? 'Loading delivery information...'
            : `${totalAssignments} real delivery records`}
        </span>
      </div>

    </div>
  )
}

export default DeliveryOverview
