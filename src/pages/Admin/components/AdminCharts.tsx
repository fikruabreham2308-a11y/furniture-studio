
import type { SalesData } from '../types/admin.types'

interface AdminChartsProps {
  data: SalesData[]
}

export default function AdminCharts({ data }: AdminChartsProps) {
  const maximum = Math.max(...data.map((item) => item.revenue), 1)

  return (
    <div className="admin-chart">
      <div className="admin-chart-heading">
        <div>
          <h3>Sales Analytics</h3>
          <p>Revenue performance over the selected period</p>
        </div>

        <span className="admin-chart-period">Last 7 days</span>
      </div>

      <div className="admin-chart-content">
        {data.map((item) => {
          const height = (item.revenue / maximum) * 100

          return (
            <div className="admin-chart-column" key={item.label}>
              <div className="admin-chart-bar-area">
                <div
                  className="admin-chart-bar"
                  style={{ height: `${height}%` }}
                  title={`${item.revenue.toLocaleString()} ETB`}
                />
              </div>

              <span className="admin-chart-label">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>

      <div className="admin-chart-footer">
        <span>Revenue</span>
        <strong>
          ETB {data.reduce((total, item) => total + item.revenue, 0).toLocaleString()}
        </strong>
      </div>
    </div>
  )
}
