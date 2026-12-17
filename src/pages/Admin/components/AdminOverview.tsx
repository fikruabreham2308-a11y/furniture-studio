
import { useEffect, useState } from 'react'
import {
  Wallet,
  ShoppingBag,
  Package,
  Store,
  Users,
  ClipboardList,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import AdminStatCard from './AdminStatCard'
import AdminCharts from './AdminCharts'

import type { AdminSection, SalesData } from '../types/admin.types'

interface AdminOverviewProps {
  onNavigate: (section: AdminSection) => void
  onApproveSeller: (id: string) => void
  onRejectSeller: (id: string) => void
}

interface OverviewOrder {
  id: string
  customer: string
  total: number
  status: string
  createdAt: Date | null
}

interface OverviewStats {
  revenue: number
  orders: number
  products: number
  sellers: number
  customers: number
  pendingSellers: number
}

const initialStats: OverviewStats = {
  revenue: 0,
  orders: 0,
  products: 0,
  sellers: 0,
  customers: 0,
  pendingSellers: 0,
}

function parseDate(value: any, fallback?: any): Date | null {
  try {
    if (value?.toDate) {
      return value.toDate()
    }

    if (value instanceof Date) {
      return value
    }

    if (value) {
      const date = new Date(value)
      if (!Number.isNaN(date.getTime())) return date
    }

    if (fallback) {
      const date = new Date(fallback)
      if (!Number.isNaN(date.getTime())) return date
    }
  } catch {
    return null
  }

  return null
}

function formatETB(value: number): string {
  return `ETB ${value.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value: Date | null): string {
  if (!value) return 'Date unavailable'

  return value.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getDayKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function AdminOverview({
  onNavigate,
}: AdminOverviewProps) {
  const [stats, setStats] = useState<OverviewStats>(initialStats)
  const [recentOrders, setRecentOrders] = useState<OverviewOrder[]>([])
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const completedSources = new Set<string>()

    const markSourceReady = (source: string) => {
      completedSources.add(source)

      if (completedSources.size === 4 && active) {
        setLoading(false)
      }
    }

    // =====================================
    // LOAD MAIN MARKETPLACE ORDERS
    // =====================================

    const unsubscribeOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        if (!active) return

        const orders: OverviewOrder[] = snapshot.docs.map((document) => {
          const data = document.data()

          return {
            id: document.id,
            customer: String(data.customerName ?? 'Customer'),
            total: Number(data.total) || 0,
            status: String(data.status ?? 'Processing'),
            createdAt: parseDate(data.createdAt, data.date),
          }
        })

        // Exclude cancelled and refunded orders from order value.
        const validOrders = orders.filter((order) => {
          const status = order.status.toLowerCase()
          return status !== 'cancelled' && status !== 'refunded'
        })

        const totalRevenue = validOrders.reduce(
          (total, order) => total + order.total,
          0
        )

        setStats((previous) => ({
          ...previous,
          orders: orders.length,
          revenue: totalRevenue,
        }))

        // Show the latest orders first.
        const sortedOrders = [...orders].sort((a, b) => {
          return (
            (b.createdAt?.getTime() ?? 0) -
            (a.createdAt?.getTime() ?? 0)
          )
        })

        setRecentOrders(sortedOrders.slice(0, 5))

        // Build the last seven days of order-value data.
        const today = new Date()
        const lastSevenDays: SalesData[] = []

        for (let i = 6; i >= 0; i--) {
          const day = new Date(today)
          day.setHours(0, 0, 0, 0)
          day.setDate(today.getDate() - i)

          const dayKey = getDayKey(day)

          const dailyTotal = validOrders
            .filter((order) => {
              return (
                order.createdAt &&
                getDayKey(order.createdAt) === dayKey
              )
            })
            .reduce((total, order) => total + order.total, 0)

          lastSevenDays.push({
            label: day.toLocaleDateString('en-US', {
              weekday: 'short',
            }),
            revenue: dailyTotal,
          })
        }

        setSalesData(lastSevenDays)
        markSourceReady('orders')
      },
      (err) => {
        console.error('Overview orders error:', err)
        if (active) {
          setError('Unable to load order information. Check Firestore permissions.')
          markSourceReady('orders')
        }
      }
    )

    // =====================================
    // LOAD MARKETPLACE PRODUCTS
    // =====================================

    const unsubscribeProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (!active) return

        setStats((previous) => ({
          ...previous,
          products: snapshot.size,
        }))

        markSourceReady('products')
      },
      (err) => {
        console.error('Overview products error:', err)
        if (active) {
          setError('Unable to load product information. Check Firestore permissions.')
          markSourceReady('products')
        }
      }
    )

    // =====================================
    // LOAD REGISTERED USERS
    // =====================================

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        if (!active) return

        let sellers = 0
        let customers = 0

        snapshot.docs.forEach((document) => {
          const user = document.data()
          const role = String(user.role ?? '').toLowerCase()

          if (role === 'seller') sellers++
          if (role === 'customer') customers++
        })

        setStats((previous) => ({
          ...previous,
          sellers,
          customers,
        }))

        markSourceReady('users')
      },
      (err) => {
        console.error('Overview users error:', err)
        if (active) {
          setError('Unable to load user information. Check Firestore permissions.')
          markSourceReady('users')
        }
      }
    )

    // =====================================
    // LOAD PENDING SELLER APPLICATIONS
    // =====================================

    const unsubscribeApplications = onSnapshot(
      collection(db, 'sellerApplications'),
      (snapshot) => {
        if (!active) return

        const pendingCount = snapshot.docs.filter((document) => {
          const status = String(
            document.data().status ?? 'pending'
          ).toLowerCase()

          return status === 'pending'
        }).length

        setStats((previous) => ({
          ...previous,
          pendingSellers: pendingCount,
        }))

        markSourceReady('applications')
      },
      (err) => {
        console.error('Overview seller applications error:', err)
        if (active) {
          setError('Unable to load seller applications. Check Firestore permissions.')
          markSourceReady('applications')
        }
      }
    )

    return () => {
      active = false
      unsubscribeOrders()
      unsubscribeProducts()
      unsubscribeUsers()
      unsubscribeApplications()
    }
  }, [])

  const statCards = [
    {
      title: 'Total Order Value',
      value: formatETB(stats.revenue),
      change: 'Live',
      trend: 'neutral' as const,
      icon: Wallet,
    },
    {
      title: 'Total Orders',
      value: stats.orders.toLocaleString(),
      change: 'Live',
      trend: 'neutral' as const,
      icon: ShoppingBag,
    },
    {
      title: 'Total Products',
      value: stats.products.toLocaleString(),
      change: 'Live',
      trend: 'neutral' as const,
      icon: Package,
    },
    {
      title: 'Total Sellers',
      value: stats.sellers.toLocaleString(),
      change: 'Live',
      trend: 'neutral' as const,
      icon: Store,
    },
    {
      title: 'Total Customers',
      value: stats.customers.toLocaleString(),
      change: 'Live',
      trend: 'neutral' as const,
      icon: Users,
    },
    {
      title: 'Pending Seller Applications',
      value: stats.pendingSellers.toLocaleString(),
      change: 'Review',
      trend: 'neutral' as const,
      icon: ClipboardList,
    },
  ]

  if (loading) {
    return (
      <div className="admin-overview-loading">
        <div className="admin-overview-spinner" />
        <p>Loading marketplace overview...</p>
      </div>
    )
  }

  return (
    <div className="admin-overview">

      {/* PAGE INTRODUCTION */}
      <div className="admin-page-intro">
        <div>
          <h2>Dashboard Overview</h2>
          <p>
            Welcome back. Here is what is happening
            in your marketplace.
          </p>
        </div>

        <span className="admin-live-indicator">
          <span />
          Live marketplace data
        </span>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-overview-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* STATISTICS */}
      <div className="admin-stats-grid">
        {statCards.map((stat) => (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            trend={stat.trend}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* SALES ANALYTICS */}
      <div className="admin-overview-chart-section">
        <AdminCharts data={salesData} />
      </div>

      {/* RECENT ORDERS */}
      <div className="admin-panel admin-overview-orders">
        <div className="admin-panel-heading">
          <div>
            <h3>Recent Orders</h3>
            <p>Latest customer orders from your marketplace</p>
          </div>

          <button
            type="button"
            className="admin-overview-link"
            onClick={() => onNavigate('Order Management')}
          >
            View All Orders
            <ArrowRight size={16} />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="admin-overview-empty">
            <ShoppingBag size={30} />
            <p>No orders have been placed yet.</p>
          </div>
        ) : (
          <div className="admin-overview-table-wrapper">
            <table className="admin-overview-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id.slice(0, 8)}</td>
                    <td>{order.customer}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatETB(order.total)}</td>
                    <td>
                      <span
                        className={`admin-overview-status ${order.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QUICK MANAGEMENT LINKS */}
      <div className="admin-overview-quick-links">
        <button
          type="button"
          onClick={() => onNavigate('Product Management')}
        >
          <Package size={18} />
          Manage Products
          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('Seller Management')}
        >
          <Store size={18} />
          Manage Sellers
          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('Customer Management')}
        >
          <Users size={18} />
          Manage Customers
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
