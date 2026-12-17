
import { useEffect, useMemo, useState } from 'react'

import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  CalendarDays,
  CalendarCheck,
  TrendingUp,
  Activity,
  Package,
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
  dueDate: string
}

function EmployeeOverview() {
  const { firebaseUser } = useAuth()

  const [tasks, setTasks] = useState<EmployeeTask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // =====================================
  // LOAD CURRENT EMPLOYEE TASKS
  // =====================================

  useEffect(() => {
    if (!firebaseUser?.uid) {
      setTasks([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const tasksQuery = query(
      collection(db, 'employeeTasks'),
      where('employeeId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      tasksQuery,
      snapshot => {
        const loadedTasks: EmployeeTask[] = snapshot.docs.map(taskDoc => {
          const data = taskDoc.data()

          const validStatuses: TaskStatus[] = [
            'Pending',
            'In Progress',
            'Completed',
          ]

          const status = validStatuses.includes(data.status)
            ? data.status as TaskStatus
            : 'Pending'

          return {
            id: taskDoc.id,
            title: data.title ?? '',
            description: data.description ?? '',
            category: data.category ?? 'General',
            priority: data.priority ?? 'Medium',
            status,
            dueDate: data.dueDate ?? '',
          }
        })

        setTasks(loadedTasks)
        setIsLoading(false)
        setError('')
      },
      snapshotError => {
        console.error('Error loading employee overview:', snapshotError)

        setError('Unable to load your employee information.')
        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  // =====================================
  // CALCULATE TASK STATISTICS
  // =====================================

  const stats = useMemo(() => {
    const total = tasks.length

    const pending = tasks.filter(
      task => task.status === 'Pending'
    ).length

    const inProgress = tasks.filter(
      task => task.status === 'In Progress'
    ).length

    const completed = tasks.filter(
      task => task.status === 'Completed'
    ).length

    const remaining = total - completed

    const completionRate = total > 0
      ? Math.round((completed / total) * 100)
      : 0

    return {
      total,
      pending,
      inProgress,
      completed,
      remaining,
      completionRate,
    }
  }, [tasks])

  // =====================================
  // CALCULATE TASK CATEGORIES
  // =====================================

  const categories = useMemo(() => {
    const categoryCounts: Record<string, number> = {}

    tasks.forEach(task => {
      const category = task.category || 'General'

      categoryCounts[category] =
        (categoryCounts[category] || 0) + 1
    })

    return Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
  }, [tasks])

  // =====================================
  // FORMAT DUE DATE
  // =====================================

  const formatDueDate = (date: string) => {
    if (!date) return 'Not specified'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
  }

  // =====================================
  // CURRENT DATE
  // =====================================

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const employeeName =
    firebaseUser?.displayName?.trim() || 'Employee'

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
            Here is your current work summary, assigned responsibilities,
            and task performance.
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

          <h3>{isLoading ? '...' : stats.total}</h3>
          <span>Assigned Tasks</span>
          <small>All your assigned tasks</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <Clock size={22} />
          </div>

          <h3>{isLoading ? '...' : stats.pending}</h3>
          <span>Pending Tasks</span>
          <small>Waiting to start</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <AlertCircle size={22} />
          </div>

          <h3>{isLoading ? '...' : stats.inProgress}</h3>
          <span>In Progress</span>
          <small>Currently working</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <CheckCircle size={22} />
          </div>

          <h3>{isLoading ? '...' : stats.completed}</h3>
          <span>Completed Tasks</span>
          <small>Successfully finished</small>
        </div>

      </div>

      {/* Main Overview Grid */}

      <div className="employee-overview-grid">

        {/* Assigned Tasks */}

        <div className="employee-panel employee-overview-tasks">

          <div className="employee-panel-header">
            <div>
              <h3>My Assigned Tasks</h3>
              <p>Your responsibilities from Admin</p>
            </div>

            <ClipboardList size={21} />
          </div>

          <div className="employee-overview-task-list">

            {error ? (
              <div className="employee-tasks-empty">
                <AlertCircle size={32} />
                <p>{error}</p>
              </div>
            ) : isLoading ? (
              <div className="employee-tasks-empty">
                <Clock size={32} />
                <p>Loading your assigned tasks...</p>
              </div>
            ) : tasks.length > 0 ? (
              tasks.slice(0, 4).map(task => (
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
                      Due: {formatDueDate(task.dueDate)}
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
            ) : (
              <div className="employee-tasks-empty">
                <ClipboardList size={32} />
                <h3>No Assigned Tasks</h3>
                <p>
                  You do not have any tasks assigned yet.
                </p>
              </div>
            )}

          </div>

        </div>

        {/* Attendance */}

        <div className="employee-panel employee-attendance-summary">

          <div className="employee-panel-header">
            <div>
              <h3>Attendance</h3>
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

          <p className="employee-attendance-note">
            Attendance will display here once connected to your
            Firebase attendance records.
          </p>

        </div>

        {/* Task Categories */}

        <div className="employee-panel employee-assigned-orders">

          <div className="employee-panel-header">
            <div>
              <h3>My Work Categories</h3>
              <p>Tasks grouped by responsibility</p>
            </div>

            <Package size={21} />
          </div>

          <div className="employee-order-summary">

            {isLoading ? (
              <p>Loading categories...</p>
            ) : categories.length > 0 ? (
              categories.slice(0, 4).map(([category, count]) => (
                <div key={category}>
                  <ClipboardList size={20} />
                  <span>{category}</span>
                  <strong>{count}</strong>
                </div>
              ))
            ) : (
              <p>No task categories available.</p>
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
              background: `conic-gradient(
                #b58c39 0% ${stats.completionRate}%,
                #eeeeee ${stats.completionRate}% 100%
              )`,
            }}
          >
            <div>
              <strong>
                {isLoading ? '...' : `${stats.completionRate}%`}
              </strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="employee-performance-details">

            <div>
              <span className="performance-dot gold-dot" />
              Completed Tasks
              <strong>{isLoading ? '...' : stats.completed}</strong>
            </div>

            <div>
              <span className="performance-dot gray-dot" />
              Remaining Tasks
              <strong>{isLoading ? '...' : stats.remaining}</strong>
            </div>

          </div>

        </div>

        {/* Task Summary */}

        <div className="employee-panel employee-recent-activities">

          <div className="employee-panel-header">
            <div>
              <h3>Work Summary</h3>
              <p>Your current task progress</p>
            </div>

            <Activity size={21} />
          </div>

          <div className="employee-activity-list">

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <ClipboardList size={17} />
              </div>

              <div>
                <strong>Total assigned tasks</strong>
                <span>
                  {isLoading ? 'Loading...' : `${stats.total} tasks assigned`}
                </span>
              </div>
            </div>

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Clock size={17} />
              </div>

              <div>
                <strong>Tasks awaiting work</strong>
                <span>
                  {isLoading ? 'Loading...' : `${stats.pending} pending tasks`}
                </span>
              </div>
            </div>

            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <CheckCircle size={17} />
              </div>

              <div>
                <strong>Successfully completed</strong>
                <span>
                  {isLoading
                    ? 'Loading...'
                    : `${stats.completed} completed tasks`}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default EmployeeOverview
