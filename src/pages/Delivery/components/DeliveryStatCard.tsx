
import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'

interface DeliveryStatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: string
  trendValue?: string
  description?: string
  variant?: 'green' | 'gold' | 'blue' | 'orange' | 'purple'
}

import './DeliveryStatCard.css'
function DeliveryStatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  description,
  variant = 'green',
}: DeliveryStatCardProps) {
  const isPositive = trend === 'up'
  const isNegative = trend === 'down'

  return (
    <article className={`delivery-stat-card delivery-stat-${variant}`}>
      <div className="delivery-stat-card-top">
        <div className="delivery-stat-icon">
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <span className="delivery-stat-menu-label">
          TODAY
        </span>
      </div>

      <div className="delivery-stat-content">
        <p className="delivery-stat-title">{title}</p>

        <h3 className="delivery-stat-value">{value}</h3>
      </div>

      {(trendValue || description) && (
        <div className="delivery-stat-footer">
          {trendValue && (
            <span
              className={`delivery-stat-trend ${
                isPositive
                  ? 'positive'
                  : isNegative
                    ? 'negative'
                    : 'neutral'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight size={14} />
              ) : isNegative ? (
                <ArrowDownRight size={14} />
              ) : (
                <Minus size={14} />
              )}

              {trendValue}
            </span>
          )}

          {description && (
            <span className="delivery-stat-description">
              {description}
            </span>
          )}
        </div>
      )}
    </article>
  )
}

export default DeliveryStatCard
