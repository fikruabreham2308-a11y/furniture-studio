
import type { LucideIcon } from 'lucide-react'
import {
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react'

interface AdminStatCardProps {
  title: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: LucideIcon
}

export default function AdminStatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
}: AdminStatCardProps) {
  const TrendIcon =
    trend === 'up'
      ? TrendingUp
      : trend === 'down'
        ? TrendingDown
        : Minus

  return (
    <div className="admin-stat-card">
      <div className="admin-stat-top">
        <div className="admin-stat-icon">
          <Icon size={22} />
        </div>

        <span className={`admin-stat-trend ${trend}`}>
          <TrendIcon size={14} />
          {change}
        </span>
      </div>

      <div className="admin-stat-information">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  )
}
