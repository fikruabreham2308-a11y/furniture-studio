
import { useMemo, useState } from 'react'
import {
  BarChart3,
  TrendingUp,
  ClipboardCheck,
  ShoppingBag,
  Users,
  Clock,
  CalendarDays,
  Download,
  FileText,
  CheckCircle,
  AlertCircle,
  Target,
  Package,
  Activity,
} from 'lucide-react'
import './EmployeeReports.css'

type ReportPeriod = 'This Week' | 'This Month' | 'This Year'

interface ActivityRecord {
  id: number
  title: string
  category: string
  date: string
  status: 'Completed' | 'In Progress' | 'Pending'
}

const activities: ActivityRecord[] = [
  {
    id: 1,
    title: 'Processed customer orders',
    category: 'Order Management',
    date: 'Nov 27, 2026',
    status: 'Completed',
  },
  {
    id: 2,
    title: 'Updated product inventory',
    category: 'Product Management',
    date: 'Nov 27, 2026',
    status: 'Completed',
  },
  {
    id: 3,
    title: 'Contacted new customers',
    category: 'Customer Management',
    date: 'Nov 26, 2026',
    status: 'Completed',
  },
  {
    id: 4,
    title: 'Prepared daily sales report',
    category: 'Reporting',
    date: 'Nov 26, 2026',
    status: 'In Progress',
  },
  {
    id: 5,
    title: 'Reviewed pending orders',
    category: 'Order Management',
    date: 'Nov 25, 2026',
    status: 'Pending',
  },
]

const weeklyPerformance = [
  { day: 'Mon', completed: 7, pending: 2 },
  { day: 'Tue', completed: 9, pending: 3 },
  { day: 'Wed', completed: 6, pending: 2 },
  { day: 'Thu', completed: 11, pending: 1 },
  { day: 'Fri', completed: 8, pending: 2 },
  { day: 'Sat', completed: 5, pending: 1 },
  { day: 'Sun', completed: 0, pending: 0 },
]

function EmployeeReports() {
  const [period, setPeriod] = useState<ReportPeriod>('This Week')
  const [activityFilter, setActivityFilter] = useState('All Activities')

  const reportData = {
    'This Week': {
      tasks: 46,
      completed: 38,
      orders: 24,
      customers: 18,
      attendance: '95%',
      performance: 83,
    },
    'This Month': {
      tasks: 184,
      completed: 162,
      orders: 96,
      customers: 72,
      attendance: '96%',
      performance: 88,
    },
    'This Year': {
      tasks: 1250,
      completed: 1125,
      orders: 680,
      customers: 420,
      attendance: '94%',
      performance: 90,
    },
  }

  const data = reportData[period]

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'All Activities') return activities

    return activities.filter(
      (activity) => activity.status === activityFilter,
    )
  }, [activityFilter])

  const completionRate = Math.round(
    (data.completed / data.tasks) * 100,
  )

  const handleExport = () => {
    const report = [
      ['Furniture Studio - Employee Performance Report'],
      [`Reporting Period: ${period}`],
      [`Generated: ${new Date().toLocaleString()}`],
      [],
      ['Metric', 'Value'],
      ['Total Tasks', data.tasks],
      ['Completed Tasks', data.completed],
      ['Pending Tasks', data.tasks - data.completed],
      ['Orders Processed', data.orders],
      ['Customers Assisted', data.customers],
      ['Attendance Rate', data.attendance],
      ['Performance Score', `${data.performance}%`],
      [],
      ['Activity', 'Category', 'Date', 'Status'],
      ...activities.map((activity) => [
        activity.title,
        activity.category,
        activity.date,
        activity.status,
      ]),
    ]

    const csvContent = report
      .map((row) =>
        row.map((value) =>
          `"${String(value).replace(/"/g, '""')}"`,
        ).join(','),
      )
      .join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `employee-report-${period.toLowerCase().replace(/\s+/g, '-')}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="employee-reports-section">

      {/* Page Heading */}
      <div className="employee-reports-heading">
        <div>
          <span className="employee-reports-eyebrow">
            PERFORMANCE ANALYTICS
          </span>
          <h1>Reports & Analytics</h1>
          <p>
            Monitor your performance, task completion,
            attendance, and daily work activities.
          </p>
        </div>

        <button
          className="employee-report-export-btn"
          onClick={handleExport}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>

      {/* Period Selector */}
      <div className="employee-reports-toolbar">
        <div className="employee-reports-period-label">
          <CalendarDays size={17} />
          <span>Reporting Period</span>
        </div>

        <div className="employee-reports-period-options">
          {(['This Week', 'This Month', 'This Year'] as ReportPeriod[]).map(
            (item) => (
              <button
                key={item}
                className={period === item ? 'active' : ''}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="employee-reports-stats">

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon gold">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <span>Total Tasks</span>
            <h2>{data.tasks}</h2>
            <small>Assigned tasks</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed Tasks</span>
            <h2>{data.completed}</h2>
            <small>{completionRate}% completion rate</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon blue">
            <ShoppingBag size={21} />
          </div>
          <div>
            <span>Orders Processed</span>
            <h2>{data.orders}</h2>
            <small>Customer orders</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon orange">
            <Users size={21} />
          </div>
          <div>
            <span>Customers Assisted</span>
            <h2>{data.customers}</h2>
            <small>Customer support</small>
          </div>
        </div>

      </div>

      {/* Performance and Progress */}
      <div className="employee-reports-main-grid">

        <div className="employee-report-performance-card">
          <div className="employee-report-card-heading">
            <div>
              <span>YOUR PERFORMANCE</span>
              <h2>Performance Overview</h2>
              <p>Your overall performance score for {period.toLowerCase()}.</p>
            </div>
            <TrendingUp size={21} />
          </div>

          <div className="employee-report-performance-content">
            <div
              className="employee-report-progress-circle"
              style={{
                background: `conic-gradient(#d6b66f ${data.performance * 3.6}deg, rgba(201,164,92,0.15) 0deg)`,
              }}
            >
              <div>
                <strong>{data.performance}%</strong>
                <span>Performance</span>
              </div>
            </div>

            <div className="employee-report-performance-details">
              <div>
                <span className="performance-dot gold" />
                <div>
                  <strong>{data.completed}</strong>
                  <small>Completed tasks</small>
                </div>
              </div>

              <div>
                <span className="performance-dot orange" />
                <div>
                  <strong>{data.tasks - data.completed}</strong>
                  <small>Remaining tasks</small>
                </div>
              </div>

              <div>
                <span className="performance-dot green" />
                <div>
                  <strong>{data.attendance}</strong>
                  <small>Attendance rate</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Task Progress */}
        <div className="employee-report-progress-card">
          <div className="employee-report-card-heading">
            <div>
              <span>TASK MANAGEMENT</span>
              <h2>Task Completion</h2>
              <p>Progress of your assigned work.</p>
            </div>
            <Target size={21} />
          </div>

          <div className="employee-report-progress-info">
            <span>Completed Tasks</span>
            <strong>{data.completed} / {data.tasks}</strong>
          </div>

          <div className="employee-report-progress-track">
            <div
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <div className="employee-report-progress-footer">
            <span>{completionRate}% completed</span>
            <span>{data.tasks - data.completed} remaining</span>
          </div>

          <div className="employee-report-mini-stats">
            <div>
              <CheckCircle size={17} />
              <span>Completed</span>
              <strong>{data.completed}</strong>
            </div>

            <div>
              <Clock size={17} />
              <span>Pending</span>
              <strong>{data.tasks - data.completed}</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Weekly Activity Chart */}
      <div className="employee-report-chart-card">
        <div className="employee-report-card-heading">
          <div>
            <span>WORK ACTIVITY</span>
            <h2>Weekly Task Performance</h2>
            <p>Illustrative completed and pending task activity.</p>
          </div>

          <div className="employee-report-chart-legend">
            <span><i className="completed" /> Completed</span>
            <span><i className="pending" /> Pending</span>
          </div>
        </div>

        <div className="employee-report-bar-chart">
          {weeklyPerformance.map((item) => (
            <div className="employee-report-chart-column" key={item.day}>
              <div className="employee-report-chart-bars">
                <div
                  className="employee-report-bar completed"
                  style={{ height: `${item.completed * 7}px` }}
                  title={`${item.completed} completed`}
                />
                <div
                  className="employee-report-bar pending"
                  style={{ height: `${item.pending * 7}px` }}
                  title={`${item.pending} pending`}
                />
              </div>
              <span>{item.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="employee-report-extra-grid">

        <div className="employee-report-extra-card">
          <div className="employee-report-extra-icon gold">
            <CalendarDays size={20} />
          </div>
          <div>
            <span>Attendance Rate</span>
            <h2>{data.attendance}</h2>
            <small>Recorded attendance</small>
          </div>
        </div>

        <div className="employee-report-extra-card">
          <div className="employee-report-extra-icon green">
            <Package size={20} />
          </div>
          <div>
            <span>Work Efficiency</span>
            <h2>{data.performance}%</h2>
            <small>Performance indicator</small>
          </div>
        </div>

        <div className="employee-report-extra-card">
          <div className="employee-report-extra-icon blue">
            <Activity size={20} />
          </div>
          <div>
            <span>Work Activities</span>
            <h2>{activities.length}</h2>
            <small>Listed activities</small>
          </div>
        </div>

      </div>

      {/* Recent Activities */}
      <div className="employee-report-activities-card">

        <div className="employee-report-activities-heading">
          <div>
            <span>EMPLOYEE WORK HISTORY</span>
            <h2>Recent Activities</h2>
            <p>Review your recent work and task updates.</p>
          </div>

          <div className="employee-report-activity-filter">
            <FileText size={16} />
            <select
              value={activityFilter}
              onChange={(event) => setActivityFilter(event.target.value)}
            >
              <option>All Activities</option>
              <option>Completed</option>
              <option>In Progress</option>
              <option>Pending</option>
            </select>
          </div>
        </div>

        <div className="employee-report-activity-table-wrapper">
          <table className="employee-report-activity-table">
            <thead>
              <tr>
                <th>ACTIVITY</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredActivities.map((activity) => (
                <tr key={activity.id}>
                  <td>
                    <strong>{activity.title}</strong>
                  </td>
                  <td>{activity.category}</td>
                  <td>{activity.date}</td>
                  <td>
                    <span className={`employee-report-activity-status ${
                      activity.status.toLowerCase().replace(/\s+/g, '-')
                    }`}>
                      <span />
                      {activity.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredActivities.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <div className="employee-report-empty">
                      <AlertCircle size={28} />
                      <p>No activities found for this filter.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  )
}

export default EmployeeReports
