
import { useEffect, useMemo, useState } from 'react'
import './MyTasks.css'

import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  CalendarDays,
  ArrowRight,
  Play,
  Check,
  Package,
  Users,
  FileText,
  Filter,
} from 'lucide-react'

import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

type TaskStatus = 'Pending' | 'In Progress' | 'Completed'
type TaskPriority = 'High' | 'Medium' | 'Low'

interface Task {
  id: string
  title: string
  description: string
  category: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
}

function MyTasks() {
  const { firebaseUser } = useAuth()

  const [tasks, setTasks] = useState<Task[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)

  // Listen only to tasks assigned to the currently signed-in employee.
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
        const loadedTasks: Task[] = snapshot.docs.map(taskDoc => {
          const data = taskDoc.data()

          return {
            id: taskDoc.id,
            title: data.title ?? '',
            description: data.description ?? '',
            category: data.category ?? '',
            priority: data.priority ?? 'Medium',
            status: data.status ?? 'Pending',
            dueDate: data.dueDate ?? '',
          }
        })

        setTasks(loadedTasks)
        setIsLoading(false)
        setError('')
      },
      snapshotError => {
        console.error('Error loading employee tasks:', snapshotError)
        setError('Unable to load your assigned tasks. Please try again.')
        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  const stats = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter(task => task.status === 'Pending').length,
    inProgress: tasks.filter(task => task.status === 'In Progress').length,
    completed: tasks.filter(task => task.status === 'Completed').length,
  }), [tasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.category.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [tasks, searchTerm, statusFilter])

  // Save task status changes to Firestore.
  const updateTaskStatus = async (task: Task) => {
    if (!firebaseUser?.uid || updatingTaskId) return
    if (task.status === 'Completed') return

    const nextStatus: TaskStatus =
      task.status === 'Pending' ? 'In Progress' : 'Completed'

    try {
      setUpdatingTaskId(task.id)
      setError('')

      await updateDoc(doc(db, 'employeeTasks', task.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      })
    } catch (updateError) {
      console.error('Error updating task status:', updateError)
      setError('Unable to update task status. Please try again.')
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const getNextAction = (status: TaskStatus) => {
    if (status === 'Pending') return 'Start Task'
    if (status === 'In Progress') return 'Complete Task'
    return 'Completed'
  }

  // Format YYYY-MM-DD dates for display.
  const formatDueDate = (date: string) => {
    if (!date) return 'Not specified'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) return date

    return parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
  }

  return (
    <section className="employee-section employee-tasks-section">

      {/* Page Heading */}
      <div className="employee-section-heading">
        <div>
          <span className="employee-eyebrow">WORKSPACE</span>
          <h2>My Tasks</h2>
          <p>Manage your assigned responsibilities and track your progress.</p>
        </div>

        <div className="employee-task-heading-info">
          <ClipboardList size={19} />
          <span>{stats.total} Assigned Tasks</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="employee-stats-grid employee-task-stats">

        <div className="employee-stat-card">
          <div className="employee-stat-icon task-total-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <h3>Total Tasks</h3>
            <strong>{stats.total}</strong>
            <span>All assigned tasks</span>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon task-pending-icon">
            <Clock size={22} />
          </div>
          <div>
            <h3>Pending</h3>
            <strong>{stats.pending}</strong>
            <span>Waiting to start</span>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon task-progress-icon">
            <AlertCircle size={22} />
          </div>
          <div>
            <h3>In Progress</h3>
            <strong>{stats.inProgress}</strong>
            <span>Currently working</span>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon task-completed-icon">
            <CheckCircle size={22} />
          </div>
          <div>
            <h3>Completed</h3>
            <strong>{stats.completed}</strong>
            <span>Successfully finished</span>
          </div>
        </div>

      </div>

      {/* Tasks Panel */}
      <div className="employee-panel employee-tasks-panel">

        <div className="employee-panel-header">
          <div>
            <h3>Assigned Tasks</h3>
            <p>View and manage your assigned work.</p>
          </div>

          <span className="employee-task-count">
            {filteredTasks.length} Tasks
          </span>
        </div>

        {/* Search and Filters */}
        <div className="employee-tasks-toolbar">

          <div className="employee-product-search employee-task-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search tasks or categories..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="employee-tasks-filters">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

        </div>

        {/* Task List */}
        <div className="employee-tasks-list">

          {error ? (
            <div className="employee-tasks-empty">
              <AlertCircle size={38} />
              <h3>Something Went Wrong</h3>
              <p>{error}</p>
            </div>
          ) : isLoading ? (
            <div className="employee-tasks-empty">
              <Clock size={38} />
              <h3>Loading Tasks...</h3>
              <p>Please wait while your assigned tasks are loading.</p>
            </div>
          ) : filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <article className="employee-task-card" key={task.id}>

                <div className="employee-task-main">

                  <div className="employee-task-icon">
                    {task.category === 'Order Management' && <Package size={21} />}
                    {task.category === 'Product Management' && <ClipboardList size={21} />}
                    {task.category === 'Customer Management' && <Users size={21} />}
                    {task.category === 'Reports' && <FileText size={21} />}
                  </div>

                  <div className="employee-task-details">

                    <div className="employee-task-title-row">
                      <h4>{task.title}</h4>

                      <span className={`employee-task-priority ${task.priority.toLowerCase()}`}>
                        {task.priority} Priority
                      </span>
                    </div>

                    <p>{task.description}</p>

                    <div className="employee-task-meta">
                      <span>
                        <ClipboardList size={14} />
                        {task.category}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        Due: {formatDueDate(task.dueDate)}
                      </span>
                    </div>

                  </div>
                </div>

                <div className="employee-task-actions">

                  <span className={`employee-task-status ${task.status.toLowerCase().replace(' ', '-')}`}>
                    {task.status}
                  </span>

                  <button
                    type="button"
                    className={`employee-task-action-button ${task.status === 'Completed' ? 'is-completed' : ''}`}
                    onClick={() => updateTaskStatus(task)}
                    disabled={task.status === 'Completed' || updatingTaskId !== null}
                  >
                    {task.status === 'Pending' && <Play size={14} />}
                    {task.status === 'In Progress' && <Check size={15} />}
                    {task.status === 'Completed' && <CheckCircle size={15} />}

                    {updatingTaskId === task.id
                      ? 'Updating...'
                      : getNextAction(task.status)}

                    {task.status !== 'Completed' && updatingTaskId !== task.id && (
                      <ArrowRight size={14} />
                    )}
                  </button>

                </div>

              </article>
            ))
          ) : (
            <div className="employee-tasks-empty">
              <ClipboardList size={38} />
              <h3>{tasks.length === 0 ? 'No Assigned Tasks' : 'No Tasks Found'}</h3>
              <p>
                {tasks.length === 0
                  ? 'You do not have any tasks assigned yet.'
                  : 'Try changing your search or status filter.'}
              </p>
            </div>
          )}

        </div>
      </div>

    </section>
  )
}

export default MyTasks
