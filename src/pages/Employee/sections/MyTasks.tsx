
import { useMemo, useState } from 'react'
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

type TaskStatus = 'Pending' | 'In Progress' | 'Completed'
type TaskPriority = 'High' | 'Medium' | 'Low'

interface Task {
  id: number
  title: string
  description: string
  category: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
}

const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Process Customer Orders',
    description: 'Review and process newly assigned customer orders.',
    category: 'Order Management',
    priority: 'High',
    status: 'Pending',
    dueDate: 'Nov 28, 2026',
  },
  {
    id: 2,
    title: 'Update Product Inventory',
    description: 'Verify stock quantities and update product inventory.',
    category: 'Product Management',
    priority: 'High',
    status: 'In Progress',
    dueDate: 'Nov 29, 2026',
  },
  {
    id: 3,
    title: 'Contact New Customers',
    description: 'Follow up with recently registered customers.',
    category: 'Customer Management',
    priority: 'Medium',
    status: 'Pending',
    dueDate: 'Nov 30, 2026',
  },
  {
    id: 4,
    title: 'Prepare Daily Sales Report',
    description: 'Review daily sales and prepare the assigned report.',
    category: 'Reports',
    priority: 'Medium',
    status: 'Completed',
    dueDate: 'Nov 26, 2026',
  },
  {
    id: 5,
    title: 'Verify Furniture Products',
    description: 'Check product details, prices, and availability.',
    category: 'Product Management',
    priority: 'Low',
    status: 'In Progress',
    dueDate: 'Dec 01, 2026',
  },
  {
    id: 6,
    title: 'Review Pending Orders',
    description: 'Check pending orders and update their processing status.',
    category: 'Order Management',
    priority: 'High',
    status: 'Completed',
    dueDate: 'Nov 25, 2026',
  },
]

function MyTasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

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

  const updateTaskStatus = (id: number) => {
    setTasks(previousTasks =>
      previousTasks.map(task => {
        if (task.id !== id) return task

        const nextStatus: Record<TaskStatus, TaskStatus> = {
          Pending: 'In Progress',
          'In Progress': 'Completed',
          Completed: 'Completed',
        }

        return { ...task, status: nextStatus[task.status] }
      })
    )
  }

  const getNextAction = (status: TaskStatus) => {
    if (status === 'Pending') return 'Start Task'
    if (status === 'In Progress') return 'Complete Task'
    return 'Completed'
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

          {filteredTasks.length > 0 ? (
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
                        Due: {task.dueDate}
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
                    onClick={() => updateTaskStatus(task.id)}
                    disabled={task.status === 'Completed'}
                  >
                    {task.status === 'Pending' && <Play size={14} />}
                    {task.status === 'In Progress' && <Check size={15} />}
                    {task.status === 'Completed' && <CheckCircle size={15} />}

                    {getNextAction(task.status)}

                    {task.status !== 'Completed' && <ArrowRight size={14} />}
                  </button>

                </div>

              </article>
            ))
          ) : (
            <div className="employee-tasks-empty">
              <ClipboardList size={38} />
              <h3>No Tasks Found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          )}

        </div>
      </div>

    </section>
  )
}

export default MyTasks
