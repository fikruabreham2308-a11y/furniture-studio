
import { useState } from 'react'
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
import './DeliveryOverview.css'
import DeliveryStatCard from '../components/DeliveryStatCard'
import DeliveryTable from '../components/DeliveryTable'

import type {
  DeliveryTableRow,
  DeliveryStatus,
} from '../components/DeliveryTable'

function DeliveryOverview() {
  const [deliveries, setDeliveries] = useState<DeliveryTableRow[]>([
    {
      id: 'DEL-001',
      orderId: '#FS-2041',
      customer: 'Abebe Kebede',
      customerPhone: '+251 911 234 567',
      destination: 'Bole, Addis Ababa',
      pickupLocation: 'Furniture Studio Warehouse',
      date: 'Nov 28, 2026',
      amount: 'ETB 350',
      status: 'In Transit',
    },
    {
      id: 'DEL-002',
      orderId: '#FS-2042',
      customer: 'Mekdes Tadesse',
      customerPhone: '+251 922 345 678',
      destination: 'Hawassa, Ethiopia',
      pickupLocation: 'Modern Home Furniture',
      date: 'Nov 28, 2026',
      amount: 'ETB 500',
      status: 'Assigned',
    },
    {
      id: 'DEL-003',
      orderId: '#FS-2043',
      customer: 'Dawit Alemu',
      customerPhone: '+251 933 456 789',
      destination: 'CMC, Addis Ababa',
      pickupLocation: 'Furniture Studio Warehouse',
      date: 'Nov 28, 2026',
      amount: 'ETB 300',
      status: 'Delivered',
    },
    {
      id: 'DEL-004',
      orderId: '#FS-2044',
      customer: 'Hana Girma',
      customerPhone: '+251 944 567 890',
      destination: 'Piazza, Addis Ababa',
      pickupLocation: 'Luxury Living Store',
      date: 'Nov 27, 2026',
      amount: 'ETB 400',
      status: 'Accepted',
    },
    {
      id: 'DEL-005',
      orderId: '#FS-2045',
      customer: 'Samuel Bekele',
      customerPhone: '+251 955 678 901',
      destination: 'Adama, Ethiopia',
      pickupLocation: 'Furniture Studio Warehouse',
      date: 'Nov 27, 2026',
      amount: 'ETB 450',
      status: 'Pending',
    },
  ])

  const handleStatusChange = (
    delivery: DeliveryTableRow,
    nextStatus: DeliveryStatus
  ) => {
    setDeliveries((previous) =>
      previous.map((item) =>
        item.id === delivery.id
          ? { ...item, status: nextStatus }
          : item
      )
    )
  }

  const handleViewDelivery = (delivery: DeliveryTableRow) => {
    window.alert(
      `Delivery Details\n\nOrder: ${delivery.orderId}\nCustomer: ${delivery.customer}\nDestination: ${delivery.destination}\nStatus: ${delivery.status}`
    )
  }

  const handleCallCustomer = (delivery: DeliveryTableRow) => {
    if (delivery.customerPhone) {
      window.location.href = `tel:${delivery.customerPhone}`
    }
  }

  const completedDeliveries = deliveries.filter(
    (delivery) => delivery.status === 'Delivered'
  ).length

  const activeDeliveries = deliveries.filter(
    (delivery) =>
      ['Accepted', 'Picked Up', 'In Transit', 'Arrived'].includes(
        delivery.status
      )
  ).length

  const pendingDeliveries = deliveries.filter(
    (delivery) =>
      ['Assigned', 'Pending', 'Ready for Pickup'].includes(
        delivery.status
      )
  ).length

  return (
    <div className="delivery-overview">

      {/* =====================================
          WELCOME SECTION
      ====================================== */}

      <section className="delivery-welcome-section">
        <div className="delivery-welcome-content">
          <span className="delivery-welcome-label">
            DELIVERY PERSONNEL PORTAL
          </span>

          <h2>
            Welcome back, <span>Delivery User!</span>
          </h2>

          <p>
            Here's your delivery activity and performance summary.
            Keep up the great work and deliver with excellence.
          </p>

          <div className="delivery-welcome-meta">
            <span>
              <CalendarDays size={15} />
              Saturday, November 28, 2026
            </span>

            <span className="delivery-account-status">
              <span className="delivery-online-dot" />
              Available for Delivery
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

      {/* =====================================
          STATISTICS
      ====================================== */}

      <section className="delivery-overview-stats">
        <DeliveryStatCard
          title="Assigned Deliveries"
          value="24"
          icon={Package}
          trend="up"
          trendValue="+12%"
          description="Compared to last month"
          variant="green"
        />

        <DeliveryStatCard
          title="Pending Deliveries"
          value={pendingDeliveries}
          icon={Clock}
          trend="neutral"
          trendValue="Active queue"
          description="Waiting for action"
          variant="gold"
        />

        <DeliveryStatCard
          title="In Progress"
          value={activeDeliveries}
          icon={Truck}
          trend="up"
          trendValue="On the road"
          description="Currently active"
          variant="blue"
        />

        <DeliveryStatCard
          title="Completed Deliveries"
          value={completedDeliveries}
          icon={CheckCircle2}
          trend="up"
          trendValue="+18%"
          description="Successful deliveries"
          variant="purple"
        />
      </section>

      {/* =====================================
          PERFORMANCE AND ACTIVITY
      ====================================== */}

      <section className="delivery-overview-middle">

        {/* Performance Card */}

        <div className="delivery-performance-card">
          <div className="delivery-section-heading">
            <div>
              <h3>Delivery Performance</h3>
              <p>Your overall delivery performance</p>
            </div>

            <div className="delivery-performance-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <div className="delivery-performance-score">
            <div>
              <span className="delivery-performance-number">96%</span>
              <span className="delivery-performance-caption">
                Success Rate
              </span>
            </div>

            <div className="delivery-performance-badge">
              <ArrowUpRight size={14} />
              Excellent
            </div>
          </div>

          <div className="delivery-performance-progress">
            <div className="delivery-performance-progress-track">
              <div
                className="delivery-performance-progress-fill"
                style={{ width: '96%' }}
              />
            </div>

            <div className="delivery-performance-progress-labels">
              <span>0%</span>
              <span>Target: 95%</span>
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
                <strong>186</strong>
                <span>Successful</span>
              </div>
            </div>

            <div>
              <span className="performance-detail-icon failed">
                <Activity size={17} />
              </span>

              <div>
                <strong>8</strong>
                <span>Failed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Summary */}

        <div className="delivery-daily-summary">
          <div className="delivery-section-heading">
            <div>
              <h3>Today's Summary</h3>
              <p>Your daily delivery progress</p>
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
                <span>Deliveries assigned to you</span>
              </div>

              <strong className="delivery-summary-number">8</strong>
            </div>

            <div className="delivery-summary-item">
              <div className="delivery-summary-item-icon active">
                <Truck size={18} />
              </div>

              <div className="delivery-summary-item-info">
                <strong>In Progress</strong>
                <span>Deliveries being handled</span>
              </div>

              <strong className="delivery-summary-number">4</strong>
            </div>

            <div className="delivery-summary-item">
              <div className="delivery-summary-item-icon complete">
                <CheckCircle2 size={18} />
              </div>

              <div className="delivery-summary-item-info">
                <strong>Completed Today</strong>
                <span>Successfully delivered</span>
              </div>

              <strong className="delivery-summary-number">12</strong>
            </div>

          </div>

          <div className="delivery-summary-footer">
            <Target size={16} />
            <span>Daily target: 15 deliveries</span>
            <strong>80%</strong>
          </div>
        </div>
      </section>

      {/* =====================================
          QUICK PERFORMANCE CARDS
      ====================================== */}

      <section className="delivery-quick-insights">

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon gold">
            <Award size={21} />
          </div>

          <div>
            <span>Performance Rating</span>
            <strong>Excellent</strong>
            <small>Top delivery performance</small>
          </div>
        </div>

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon green">
            <MapPin size={21} />
          </div>

          <div>
            <span>Current Assignment</span>
            <strong>4 Active Routes</strong>
            <small>Based on demo assignments</small>
          </div>
        </div>

        <div className="delivery-insight-card">
          <div className="delivery-insight-icon blue">
            <TrendingUp size={21} />
          </div>

          <div>
            <span>Total Earnings</span>
            <strong>ETB 18,650</strong>
            <small>Sample earnings data</small>
          </div>
        </div>

      </section>

      {/* =====================================
          RECENT DELIVERIES
      ====================================== */}

      <section className="delivery-recent-section">
        <DeliveryTable
          title="Recent Deliveries"
          subtitle="Monitor your latest assigned and completed deliveries."
          data={deliveries}
          onView={handleViewDelivery}
          onCall={handleCallCustomer}
          onStatusChange={handleStatusChange}
          showPickup
          showAmount
        />
      </section>

      {/* =====================================
          FOOTER INFORMATION
      ====================================== */}

      <div className="delivery-overview-footer">
        <span>
          <span className="delivery-online-dot" />
          Delivery Portal
        </span>

        <span>
          All statistics shown are demonstration data.
        </span>
      </div>

    </div>
  )
}

export default DeliveryOverview
