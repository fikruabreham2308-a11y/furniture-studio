
import { useEffect, useMemo, useState } from 'react'

import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  CalendarDays,
  ArrowUpRight,
  Package,
  ShoppingBag,
  CalendarCheck,
  TrendingUp,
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

import './EmployeeOverview.css'

type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

interface EmployeeTask {
  id: string
  title: string
  description: string
  category: string
  priority: string
  status: TaskStatus
  dueDate: unknown
}

function formatDate(value: unknown): string {
  if (!value) return 'No due date'

  let date: Date

  if (value instanceof Date) {
    date = value
  } else if (typeof value === 'string') {
    date = new Date(value)
  } else if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    date = value.toDate()
  } else {
    return 'No due date'
  }

  if (Number.isNaN(date.getTime())) return 'No due date'

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function EmployeeOverview() {
  const { firebaseUser } = useAuth()

  const [tasks, setTasks] = useState<EmployeeTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load only tasks assigned to the logged-in employee.
  useEffect(() => {
    if (!firebaseUser?.uid) {
      setTasks([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const tasksQuery = query(
      collection(db, 'employeeTasks'),
      where('employeeId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const loadedTasks: EmployeeTask[] = snapshot.docs.map((document) => {
          const data = document.data()

          const validStatuses: TaskStatus[] = [
            'Pending',
            'In Progress',
            'Completed',
          ]

          const status = validStatuses.includes(data.status)
            ? (data.status as TaskStatus)
            : 'Pending'

          return {
            id: document.id,
            title: data.title ?? '',
            description: data.description ?? '',
            category: data.category ?? 'General',
            priority: data.priority ?? 'Medium',
            status,
            dueDate: data.dueDate ?? '',
          }
        })

        setTasks(loadedTasks)
        setLoading(false)
      },
      (firebaseError) => {
        console.error('Employee overview task error:', firebaseError)
        setError('Unable to load your assigned tasks.')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  // Calculate statistics from actual Firebase tasks.
  const stats = useMemo(() => {
    const total = tasks.length

    const pending = tasks.filter(
      (task) => task.status === 'Pending'
    ).length

    const inProgress = tasks.filter(
      (task) => task.status === 'In Progress'
    ).length

    const completed = tasks.filter(
      (task) => task.status === 'Completed'
    ).length

    const remaining = total - completed

    const completionRate =
      total === 0 ? 0 : Math.round((completed / total) * 100)

    return {
      total,
      pending,
      inProgress,
      completed,
      remaining,
      completionRate,
    }
  }, [tasks])

  // Calculate task categories from Firebase data.
  const categoryCounts = useMemo(() => {
    return tasks.reduce<Record<string, number>>((result, task) => {
      const category = task.category || 'General'

      result[category] = (result[category] || 0) + 1

      return result
    }, {})
  }, [tasks])

  const employeeName =
    firebaseUser?.displayName || 'Employee'

  const today = new Date().toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <section className="employee-section employee-overview-section">

      {/* Welcome Section */}
      <div className="employee-welcome">
        <div>
          <span className="employee-eyebrow">
            EMPLOYEE WORKSPACE / OVERVIEW
          </span>

          <h2>Welcome Back, {employeeName}!</h2>

          <p>
            Here is your daily work summary, assigned responsibilities,
            and performance overview.
          </p>
        </div>

        <div className="employee-welcome-date">
          <CalendarDays size={18} />
          <span>{today}</span>
        </div>
      </div>

      {/* Task Statistics */}
      <div className="employee-stats-grid employee-overview-stats">

        <div className="employee-stat-card">
          <div className="employee-stat-icon gold">
            <ClipboardList size={22} />
          </div>
          <h3>{loading ? '...' : stats.total}</h3>
          <span>Assigned Tasks</span>
          <small>All your assigned tasks</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <Clock size={22} />
          </div>
          <h3>{loading ? '...' : stats.pending}</h3>
          <span>Pending Tasks</span>
          <small>Waiting to start</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <AlertCircle size={22} />
          </div>
          <h3>{loading ? '...' : stats.inProgress}</h3>
          <span>In Progress</span>
          <small>Currently working</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <h3>{loading ? '...' : stats.completed}</h3>
          <span>Completed Tasks</span>
          <small>Successfully finished</small>
        </div>

      </div>

      {/* Main Overview Grid */}
      <div className="employee-overview-grid">

        {/* Recent Assigned Tasks */}
        <div className="employee-panel employee-overview-tasks">

          <div className="employee-panel-header">
            <div>
              <h3>Recent Assigned Tasks</h3>
              <p>Tasks assigned to you</p>
            </div>

            <button className="employee-text-button">
              View All <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="employee-overview-task-list">

            {loading ? (
              <p>Loading your assigned tasks...</p>
            ) : error ? (
              <p>{error}</p>
            ) : tasks.length === 0 ? (
              <p>No tasks have been assigned to you yet.</p>
            ) : (
              tasks.slice(0, 4).map((task) => (
                <div
                  className="employee-overview-task-row"
                  key={task.id}
                >

                  <div className="employee-task-icon">
                    <ClipboardList size={19} />
                  </div>

                  <div className="employee-task-info">
                    <strong>{task.title}</strong>
                    <span>{task.category}</span>
                    <small>
                      <CalendarDays size={12} />
                      Due: {formatDate(task.dueDate)}
                    </small>
                  </div>

                  <span
                    className={`employee-status ${
                      task.status === 'Pending'
                        ? 'pending'
                        : task.status === 'In Progress'
                        ? 'progress'
                        : 'completed'
                    }`}
                  >
                    {task.status}
                  </span>

                </div>
              ))
            )}

          </div>
        </div>

        {/* Attendance */}
        <div className="employee-panel employee-attendance-summary">

          <div className="employee-panel-header">
            <div>
              <h3>Today's Attendance</h3>
              <p>Your attendance information</p>
            </div>

            <CalendarCheck size={21} />
          </div>

          <div className="employee-attendance-status">
            <span className="employee-attendance-indicator" />
            <strong>Attendance Data</strong>
            <span>Not connected</span>
          </div>

          <div className="employee-attendance-times">
            <div>
              <span>Check-in Time</span>
              <strong>Not available</strong>
            </div>

            <div>
              <span>Check-out Time</span>
              <strong>Not available</strong>
            </div>

            <div>
              <span>Working Hours</span>
              <strong>Not available</strong>
            </div>
          </div>

          <button className="employee-text-button">
            View Attendance <ArrowUpRight size={15} />
          </button>
        </div>

        {/* My Work Categories */}
        <div className="employee-panel employee-assigned-orders">

          <div className="employee-panel-header">
            <div>
              <h3>My Work Categories</h3>
              <p>Categories of your assigned tasks</p>
            </div>

            <Package size={21} />
          </div>

          <div className="employee-order-summary">

            {loading ? (
              <p>Loading categories...</p>
            ) : Object.keys(categoryCounts).length === 0 ? (
              <p>No assigned work categories.</p>
            ) : (
              Object.entries(categoryCounts).map(([category, count]) => (
                <div key={category}>
                  <ShoppingBag size={20} />
                  <span>{category}</span>
                  <strong>{count}</strong>
                </div>
              ))
            )}

          </div>
        </div>

        {/* Performance */}
        <div className="employee-panel employee-performance-panel">

          <div className="employee-panel-header">
            <div>
              <h3>My Performance</h3>
              <p>Your task completion progress</p>
            </div>

            <TrendingUp size={21} />
          </div>

          <div
            className="employee-performance-circle"
            style={{
              background: `conic-gradient(#c5a15b ${stats.completionRate}%, #e9e9e9 ${stats.completionRate}% 100%)`,
            }}
          >
            <div>
              <strong>
                {loading ? '...' : `${stats.completionRate}%`}
              </strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="employee-performance-details">
            <div>
              <span className="performance-dot gold-dot" />
              Completed Tasks
              <strong>{loading ? '...' : stats.completed}</strong>
            </div>

            <div>
              <span className="performance-dot gray-dot" />
              Remaining Tasks
              <strong>{loading ? '...' : stats.remaining}</strong>
            </div>
          </div>
        </div>

        {/* Work Summary */}
        <div className="employee-panel employee-recent-activities">

          <div className="employee-panel-header">
            <div>
              <h3>My Work Summary</h3>
              <p>Current task progress</p>
            </div>

            <Activity size={21} />
          </div>

          <div className="employee-activity-list">

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <ClipboardList size={17} />
              </div>

              <div>
                <strong>Total Assigned Tasks</strong>
                <span>{loading ? 'Loading...' : stats.total}</span>
              </div>
            </div>

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Clock size={17} />
              </div>

              <div>
                <strong>Tasks In Progress</strong>
                <span>{loading ? 'Loading...' : stats.inProgress}</span>
              </div>
            </div>

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <CheckCircle size={17} />
              </div>

              <div>
                <strong>Completed Tasks</strong>
                <span>{loading ? 'Loading...' : stats.completed}</span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default EmployeeOverview
