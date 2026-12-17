
import { useEffect, useMemo, useState } from 'react'
import {
  TrendingUp,
  ClipboardCheck,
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
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'
import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'
import './EmployeeReports.css'

type ReportPeriod = 'This Week' | 'This Month' | 'This Year'

type TaskStatus = 'Completed' | 'In Progress' | 'Pending'

interface EmployeeTask {
  id: string
  employeeId: string
  title: string
  description?: string
  category?: string
  priority?: string
  status: TaskStatus
  dueDate?: string
  assignedAt?: unknown
  completedAt?: unknown
}

interface AttendanceRecord {
  id: string
  employeeId: string
  dateKey?: string
  workingMinutes?: number
  status?: string
  checkInAt?: unknown
}

interface ActivityRecord {
  id: string
  title: string
  category: string
  date: string
  status: TaskStatus
}

interface WeeklyPerformance {
  day: string
  completed: number
  pending: number
}

function toDate(value: unknown): Date | null {
  if (!value) return null

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate()
  }

  if (value instanceof Date) {
    return value
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

function getStartOfWeek(date: Date): Date {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)

  const day = result.getDay()
  const difference = day === 0 ? -6 : 1 - day

  result.setDate(result.getDate() + difference)

  return result
}

function getPeriodStart(period: ReportPeriod): Date {
  const now = new Date()

  if (period === 'This Week') {
    return getStartOfWeek(now)
  }

  if (period === 'This Month') {
    return new Date(now.getFullYear(), now.getMonth(), 1)
  }

  return new Date(now.getFullYear(), 0, 1)
}

function isWithinPeriod(
  dateValue: unknown,
  period: ReportPeriod,
): boolean {
  const date = toDate(dateValue)

  if (!date) return false

  const now = new Date()
  const start = getPeriodStart(period)

  return date >= start && date <= now
}

function formatDate(value: unknown): string {
  const date = toDate(value)

  if (!date) return 'Date unavailable'

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function EmployeeReports() {
  const { firebaseUser } = useAuth()

  const [period, setPeriod] = useState<ReportPeriod>('This Week')
  const [activityFilter, setActivityFilter] = useState('All Activities')

  const [tasks, setTasks] = useState<EmployeeTask[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // =====================================
  // LOAD EMPLOYEE TASKS AND ATTENDANCE
  // =====================================

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setTasks([])
      setAttendance([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const tasksQuery = query(
      collection(db, 'employeeTasks'),
      where('employeeId', '==', firebaseUser.uid),
    )

    const attendanceQuery = query(
      collection(db, 'employeeAttendance'),
      where('employeeId', '==', firebaseUser.uid),
    )

    let tasksLoaded = false
    let attendanceLoaded = false

    const updateLoading = () => {
      if (tasksLoaded && attendanceLoaded) {
        setLoading(false)
      }
    }

    const unsubscribeTasks = onSnapshot(
      tasksQuery,
      (snapshot) => {
        setTasks(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })) as EmployeeTask[],
        )

        tasksLoaded = true
        updateLoading()
      },
      (snapshotError) => {
        console.error('Employee tasks error:', snapshotError)

        setError('Unable to load employee tasks. Please check your Firestore permissions.')
        setLoading(false)
      },
    )

    const unsubscribeAttendance = onSnapshot(
      attendanceQuery,
      (snapshot) => {
        setAttendance(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })) as AttendanceRecord[],
        )

        attendanceLoaded = true
        updateLoading()
      },
      (snapshotError) => {
        console.error('Employee attendance error:', snapshotError)

        setError('Unable to load attendance records. Please check your Firestore permissions.')
        setLoading(false)
      },
    )

    return () => {
      unsubscribeTasks()
      unsubscribeAttendance()
    }
  }, [firebaseUser?.uid])

  // =====================================
  // FILTER TASKS BY REPORTING PERIOD
  // =====================================

  const periodTasks = useMemo(() => {
    return tasks.filter((task) =>
      isWithinPeriod(task.assignedAt, period),
    )
  }, [tasks, period])

  const periodAttendance = useMemo(() => {
    return attendance.filter((record) => {
      const date = record.dateKey
        ? new Date(`${record.dateKey}T12:00:00`)
        : toDate(record.checkInAt)

      if (!date || Number.isNaN(date.getTime())) return false

      return isWithinPeriod(date, period)
    })
  }, [attendance, period])

  // =====================================
  // CALCULATE REAL TASK STATISTICS
  // =====================================

  const totalTasks = periodTasks.length

  const completedTasks = periodTasks.filter(
    (task) => task.status === 'Completed',
  ).length

  const inProgressTasks = periodTasks.filter(
    (task) => task.status === 'In Progress',
  ).length

  const pendingTasks = periodTasks.filter(
    (task) => task.status === 'Pending',
  ).length

  const completionRate = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  const attendanceDays = periodAttendance.length

  const totalWorkingMinutes = periodAttendance.reduce(
    (total, record) => total + (record.workingMinutes || 0),
    0,
  )

  const workingHours = (totalWorkingMinutes / 60).toFixed(1)

  // =====================================
  // RECENT EMPLOYEE ACTIVITIES
  // =====================================

  const activities = useMemo<ActivityRecord[]>(() => {
    return periodTasks
      .map((task) => ({
        id: task.id,
        title: task.title || 'Untitled task',
        category: task.category || 'General Task',
        date: formatDate(
          task.status === 'Completed' && task.completedAt
            ? task.completedAt
            : task.assignedAt,
        ),
        status: task.status,
      }))
      .sort((a, b) => {
        const taskA = periodTasks.find((task) => task.id === a.id)
        const taskB = periodTasks.find((task) => task.id === b.id)

        const dateA = toDate(
          taskA?.completedAt || taskA?.assignedAt,
        )?.getTime() || 0

        const dateB = toDate(
          taskB?.completedAt || taskB?.assignedAt,
        )?.getTime() || 0

        return dateB - dateA
      })
  }, [periodTasks])

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'All Activities') {
      return activities
    }

    return activities.filter(
      (activity) => activity.status === activityFilter,
    )
  }, [activities, activityFilter])

  // =====================================
  // WEEKLY PERFORMANCE CHART
  // =====================================

  const weeklyPerformance = useMemo<WeeklyPerformance[]>(() => {
    const today = new Date()
    const weekStart = getStartOfWeek(today)

    return Array.from({ length: 7 }, (_, index) => {
      const currentDay = new Date(weekStart)
      currentDay.setDate(weekStart.getDate() + index)

      const nextDay = new Date(currentDay)
      nextDay.setDate(currentDay.getDate() + 1)

      const completed = tasks.filter((task) => {
        const completedDate = toDate(task.completedAt)

        return (
          task.status === 'Completed' &&
          completedDate !== null &&
          completedDate >= currentDay &&
          completedDate < nextDay
        )
      }).length

      const pending = tasks.filter((task) => {
        const assignedDate = toDate(task.assignedAt)

        return (
          task.status === 'Pending' &&
          assignedDate !== null &&
          assignedDate >= currentDay &&
          assignedDate < nextDay
        )
      }).length

      return {
        day: currentDay.toLocaleDateString('en-US', {
          weekday: 'short',
        }),
        completed,
        pending,
      }
    })
  }, [tasks])

  // =====================================
  // CSV EXPORT
  // =====================================

  const handleExport = () => {
    const report = [
      ['Furniture Studio - Employee Performance Report'],
      [`Employee: ${firebaseUser?.email || 'Employee'}`],
      [`Reporting Period: ${period}`],
      [`Generated: ${new Date().toLocaleString()}`],
      [],
      ['Metric', 'Value'],
      ['Total Tasks Assigned', totalTasks],
      ['Completed Tasks', completedTasks],
      ['In Progress Tasks', inProgressTasks],
      ['Pending Tasks', pendingTasks],
      ['Task Completion Rate', `${completionRate}%`],
      ['Attendance Days', attendanceDays],
      ['Recorded Working Hours', workingHours],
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

  // =====================================
  // LOADING AND ERROR STATES
  // =====================================

  if (loading) {
    return (
      <div className="employee-reports-section">
        <div className="employee-report-empty">
          <Activity size={28} />
          <p>Loading your employee reports...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="employee-reports-section">
        <div className="employee-report-empty">
          <AlertCircle size={28} />
          <p>{error}</p>
        </div>
      </div>
    )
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
            <h2>{totalTasks}</h2>
            <small>Assigned tasks</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed Tasks</span>
            <h2>{completedTasks}</h2>
            <small>{completionRate}% completion rate</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon blue">
            <Clock size={21} />
          </div>
          <div>
            <span>In Progress Tasks</span>
            <h2>{inProgressTasks}</h2>
            <small>Currently working</small>
          </div>
        </div>

        <div className="employee-report-stat">
          <div className="employee-report-stat-icon orange">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Pending Tasks</span>
            <h2>{pendingTasks}</h2>
            <small>Waiting to start</small>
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
              <p>Your task completion performance for {period.toLowerCase()}.</p>
            </div>
            <TrendingUp size={21} />
          </div>

          <div className="employee-report-performance-content">
            <div
              className="employee-report-progress-circle"
              style={{
                background: `conic-gradient(#d6b66f ${completionRate * 3.6}deg, rgba(201,164,92,0.15) 0deg)`,
              }}
            >
              <div>
                <strong>{completionRate}%</strong>
                <span>Performance</span>
              </div>
            </div>

            <div className="employee-report-performance-details">
              <div>
                <span className="performance-dot gold" />
                <div>
                  <strong>{completedTasks}</strong>
                  <small>Completed tasks</small>
                </div>
              </div>

              <div>
                <span className="performance-dot orange" />
                <div>
                  <strong>{pendingTasks + inProgressTasks}</strong>
                  <small>Remaining tasks</small>
                </div>
              </div>

              <div>
                <span className="performance-dot green" />
                <div>
                  <strong>{attendanceDays}</strong>
                  <small>Attendance days</small>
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
            <strong>{completedTasks} / {totalTasks}</strong>
          </div>

          <div className="employee-report-progress-track">
            <div
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <div className="employee-report-progress-footer">
            <span>{completionRate}% completed</span>
            <span>{pendingTasks + inProgressTasks} remaining</span>
          </div>

          <div className="employee-report-mini-stats">
            <div>
              <CheckCircle size={17} />
              <span>Completed</span>
              <strong>{completedTasks}</strong>
            </div>

            <div>
              <Clock size={17} />
              <span>Pending</span>
              <strong>{pendingTasks}</strong>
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
            <p>Actual completed and pending tasks recorded this week.</p>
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
            <span>Attendance Days</span>
            <h2>{attendanceDays}</h2>
            <small>Recorded attendance</small>
          </div>
        </div>

        <div className="employee-report-extra-card">
          <div className="employee-report-extra-icon green">
            <Package size={20} />
          </div>
          <div>
            <span>Work Efficiency</span>
            <h2>{completionRate}%</h2>
            <small>Task completion rate</small>
          </div>
        </div>

        <div className="employee-report-extra-card">
          <div className="employee-report-extra-icon blue">
            <Activity size={20} />
          </div>
          <div>
            <span>Work Activities</span>
            <h2>{activities.length}</h2>
            <small>Assigned tasks in this period</small>
          </div>
        </div>

      </div>

      {/* Recent Activities */}
      <div className="employee-report-activities-card">

        <div className="employee-report-activities-heading">
          <div>
            <span>EMPLOYEE WORK HISTORY</span>
            <h2>Recent Activities</h2>
            <p>Review your recent assigned tasks and their current status.</p>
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
