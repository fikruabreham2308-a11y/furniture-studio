
import {
  Wallet,
  ShoppingBag,
  Package,
  Store,
  Users,
} from 'lucide-react'

import AdminStatCard from './AdminStatCard'

import type { AdminSection } from '../types/admin.types'

interface AdminOverviewProps {
  onNavigate: (section: AdminSection) => void
  onApproveSeller: (id: string) => void
  onRejectSeller: (id: string) => void
}

export default function AdminOverview({
}: AdminOverviewProps) {

  const statCards = [
    {
      title: 'Total Revenue',
      value: 'ETB 245,800',
      change: '+12.5%',
      trend: 'up' as const,
      icon: Wallet,
    },
    {
      title: 'Total Orders',
      value: '1,248',
      change: '+8.2%',
      trend: 'up' as const,
      icon: ShoppingBag,
    },
    {
      title: 'Total Products',
      value: '356',
      change: '+5.4%',
      trend: 'up' as const,
      icon: Package,
    },
    {
      title: 'Total Sellers',
      value: '48',
      change: '+3.1%',
      trend: 'up' as const,
      icon: Store,
    },
    {
      title: 'Total Customers',
      value: '2,840',
      change: '+10.8%',
      trend: 'up' as const,
      icon: Users,
    },
  ]

  return (
    <div className="admin-overview">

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
          Marketplace overview
        </span>
      </div>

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

    </div>
  )
}
