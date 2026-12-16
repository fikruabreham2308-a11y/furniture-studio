
import { useEffect, useMemo, useState } from 'react'
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle,
  ClipboardList,
  Clock,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Send,
  Users,
} from 'lucide-react'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'
import './EmployeeTaskAssignment.css'

type TaskPriority = 'High' | 'Medium' | 'Low'
type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

interface Employee {
  uid: string
  fullName: string
  email: string
}

interface EmployeeTask {
  id: string
  employeeId: string
  employeeName: string
  title: string
  description: string
  category: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  assignedAt?: {
    toMillis?: () => number
  } | null
}

const initialForm = {
  employeeId: '',
  title: '',
  description: '',
  category: '',
  priority: 'Medium' as TaskPriority,
  dueDate: '',
}

function EmployeeTaskAssignment() {
  const { firebaseUser, profile } = useAuth()

  const [employees, setEmployees] = useState<Employee[]>([])
  const [tasks, setTasks] = useState<EmployeeTask[]>([])

  const [form, setForm] = useState(initialForm)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true)
  const [isLoadingTasks, setIsLoadingTasks] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [employeeError, setEmployeeError] = useState('')
  const [taskError, setTaskError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const isAuthorized =
    !!firebaseUser &&
    profile?.status === 'active' &&
    (profile?.role === 'admin' || profile?.role === 'superAdmin')

  // Load active employees.
  useEffect(() => {
    if (!firebaseUser || !isAuthorized) {
      setEmployees([])
      setIsLoadingEmployees(false)
      return
    }

    setIsLoadingEmployees(true)
    setEmployeeError('')

    const employeesQuery = query(
      collection(db, 'users'),
      where('role', '==', 'employee'),
      where('status', '==', 'active')
    )

    const unsubscribe = onSnapshot(
      employeesQuery,
      (snapshot) => {
        const loadedEmployees: Employee[] = snapshot.docs.map((employeeDoc) => {
          const data = employeeDoc.data()

          return {
            uid: data.uid ?? employeeDoc.id,
            fullName: data.fullName ?? 'Unnamed Employee',
            email: data.email ?? '',
          }
        })

        loadedEmployees.sort((a, b) =>
          a.fullName.localeCompare(b.fullName)
        )

        setEmployees(loadedEmployees)
        setIsLoadingEmployees(false)

        // Keep the selected employee only if they are still active.
        setForm((current) => ({
          ...current,
          employeeId: loadedEmployees.some(
            (employee) => employee.uid === current.employeeId
          )
            ? current.employeeId
            : '',
        }))
      },
      (error) => {
        console.error('Error loading active employees:', error)
        setEmployeeError(
          'Unable to load active employees. Check your Firestore permissions.'
        )
        setIsLoadingEmployees(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser, isAuthorized])

  // Load all employee tasks for Admin monitoring.
  useEffect(() => {
    if (!firebaseUser || !isAuthorized) {
      setTasks([])
      setIsLoadingTasks(false)
      return
    }

    setIsLoadingTasks(true)
    setTaskError('')

    const unsubscribe = onSnapshot(
      collection(db, 'employeeTasks'),
      (snapshot) => {
        const loadedTasks: EmployeeTask[] = snapshot.docs.map((taskDoc) => {
          const data = taskDoc.data()

          return {
            id: taskDoc.id,
            employeeId: data.employeeId ?? '',
            employeeName: data.employeeName ?? 'Unknown Employee',
            title: data.title ?? '',
            description: data.description ?? '',
            category: data.category ?? '',
            priority: data.priority ?? 'Medium',
            status: data.status ?? 'Pending',
            dueDate: data.dueDate ?? '',
            assignedAt: data.assignedAt ?? null,
          }
        })

        loadedTasks.sort((a, b) => {
          const aTime = a.assignedAt?.toMillis?.() ?? 0
          const bTime = b.assignedAt?.toMillis?.() ?? 0
          return bTime - aTime
        })

        setTasks(loadedTasks)
        setIsLoadingTasks(false)
      },
      (error) => {
        console.error('Error loading employee tasks:', error)
        setTaskError(
          'Unable to load employee tasks. Check your Firestore permissions.'
        )
        setIsLoadingTasks(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser, isAuthorized])

  const selectedEmployee = employees.find(
    (employee) => employee.uid === form.employeeId
  )

  const filteredTasks = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return tasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.employeeName.toLowerCase().includes(search) ||
        task.category.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [tasks, searchTerm, statusFilter])

  const pendingCount = tasks.filter(
    (task) => task.status === 'Pending'
  ).length

  const inProgressCount = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const completedCount = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  const handleInputChange = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setFormError('')
    setSuccessMessage('')
  }

  const handleAssignTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    setFormError('')
    setSuccessMessage('')

    if (!firebaseUser || !isAuthorized) {
      setFormError('You are not authorized to assign employee tasks.')
      return
    }

    if (!selectedEmployee) {
      setFormError('Please select an active employee.')
      return
    }

    if (!form.title.trim()) {
      setFormError('Please enter a task title.')
      return
    }

    if (!form.description.trim()) {
      setFormError('Please enter a task description.')
      return
    }

    if (!form.category.trim()) {
      setFormError('Please enter a task category.')
      return
    }

    if (!form.dueDate) {
      setFormError('Please select a due date.')
      return
    }

    setIsSubmitting(true)

    try {
      await addDoc(collection(db, 'employeeTasks'), {
        employeeId: selectedEmployee.uid,
        employeeName: selectedEmployee.fullName,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        priority: form.priority,
        status: 'Pending',
        dueDate: form.dueDate,
        assignedBy: firebaseUser.uid,
        assignedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      setForm(initialForm)
      setSuccessMessage(
        `Task successfully assigned to ${selectedEmployee.fullName}.`
      )
    } catch (error) {
      console.error('Error assigning employee task:', error)
      setFormError(
        'Unable to assign this task. Check your Firestore rules and try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (date: string) => {
    if (!date) return 'No due date'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) return date

    return parsedDate.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (!isAuthorized) {
    return (
      <section className="employee-assignment-section">
        <div className="employee-assignment-message error">
          <AlertCircle size={20} />
          <span>
            Access denied. Only active Admins and Super Admins can assign
            employee tasks.
          </span>
        </div>
      </section>
    )
  }

  return (
    <section className="employee-assignment-section">
      {/* Page heading */}
      <div className="employee-assignment-heading">
        <div>
          <span className="employee-assignment-eyebrow">
            WORKFORCE MANAGEMENT
          </span>
          <h2>Employee Task Assignment</h2>
          <p>
            Assign responsibilities to employees and monitor their task
            progress.
          </p>
        </div>

        <div className="employee-assignment-heading-icon">
          <ClipboardList size={27} />
        </div>
      </div>

      {/* Statistics */}
      <div className="employee-assignment-stats">
        <div className="employee-assignment-stat-card">
          <div className="employee-assignment-stat-icon total">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
        </div>

        <div className="employee-assignment-stat-card">
          <div className="employee-assignment-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="employee-assignment-stat-card">
          <div className="employee-assignment-stat-icon progress">
            <RefreshCw size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
          </div>
        </div>

        <div className="employee-assignment-stat-card">
          <div className="employee-assignment-stat-icon completed">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="employee-assignment-layout">
        {/* Assignment form */}
        <div className="employee-assignment-form-card">
          <div className="employee-assignment-card-heading">
            <div className="employee-assignment-card-icon">
              <Plus size={19} />
            </div>
            <div>
              <h3>Assign New Task</h3>
              <p>Create a task for an active employee.</p>
            </div>
          </div>

          <form onSubmit={handleAssignTask}>
            <div className="employee-assignment-field">
              <label htmlFor="assignment-employee">
                Select Employee <span>*</span>
              </label>

              <select
                id="assignment-employee"
                value={form.employeeId}
                onChange={(event) =>
                  handleInputChange('employeeId', event.target.value)
                }
                disabled={isLoadingEmployees || employees.length === 0}
                required
              >
                <option value="">
                  {isLoadingEmployees
                    ? 'Loading employees...'
                    : employees.length === 0
                      ? 'No active employees available'
                      : 'Choose an employee'}
                </option>

                {employees.map((employee) => (
                  <option key={employee.uid} value={employee.uid}>
                    {employee.fullName}
                    {employee.email ? ` — ${employee.email}` : ''}
                  </option>
                ))}
              </select>

              {employeeError && (
                <small className="employee-assignment-field-error">
                  {employeeError}
                </small>
              )}

              {!isLoadingEmployees &&
                !employeeError &&
                employees.length === 0 && (
                  <small className="employee-assignment-field-hint">
                    Only active employee accounts appear here.
                  </small>
                )}
            </div>

            <div className="employee-assignment-field">
              <label htmlFor="assignment-title">
                Task Title <span>*</span>
              </label>
              <input
                id="assignment-title"
                type="text"
                placeholder="Enter task title"
                value={form.title}
                onChange={(event) =>
                  handleInputChange('title', event.target.value)
                }
                maxLength={120}
                required
              />
            </div>

            <div className="employee-assignment-field">
              <label htmlFor="assignment-description">
                Task Description <span>*</span>
              </label>
              <textarea
                id="assignment-description"
                placeholder="Describe the task and expected responsibilities..."
                value={form.description}
                onChange={(event) =>
                  handleInputChange('description', event.target.value)
                }
                rows={4}
                maxLength={1000}
                required
              />
            </div>

            <div className="employee-assignment-form-row">
              <div className="employee-assignment-field">
                <label htmlFor="assignment-category">
                  Category <span>*</span>
                </label>
                <input
                  id="assignment-category"
                  type="text"
                  placeholder="e.g. Inventory"
                  value={form.category}
                  onChange={(event) =>
                    handleInputChange('category', event.target.value)
                  }
                  maxLength={60}
                  required
                />
              </div>

              <div className="employee-assignment-field">
                <label htmlFor="assignment-priority">Priority</label>
                <select
                  id="assignment-priority"
                  value={form.priority}
                  onChange={(event) =>
                    handleInputChange('priority', event.target.value)
                  }
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="employee-assignment-field">
              <label htmlFor="assignment-due-date">
                Due Date <span>*</span>
              </label>
              <div className="employee-assignment-date-input">
                <CalendarDays size={18} />
                <input
                  id="assignment-due-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(event) =>
                    handleInputChange('dueDate', event.target.value)
                  }
                  required
                />
              </div>
            </div>

            {selectedEmployee && (
              <div className="employee-assignment-selected-employee">
                <div className="employee-assignment-avatar">
                  {selectedEmployee.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <strong>{selectedEmployee.fullName}</strong>
                  <span>{selectedEmployee.email || 'Active employee'}</span>
                </div>
                <CheckCircle size={18} />
              </div>
            )}

            {formError && (
              <div className="employee-assignment-message error">
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}

            {successMessage && (
              <div className="employee-assignment-message success">
                <CheckCircle size={18} />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="employee-assignment-submit"
              disabled={
                isSubmitting ||
                isLoadingEmployees ||
                employees.length === 0
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="assignment-spinner" />
                  Assigning Task...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Assign Task
                </>
              )}
            </button>
          </form>
        </div>

        {/* Task list */}
        <div className="employee-assignment-list-card">
          <div className="employee-assignment-list-heading">
            <div className="employee-assignment-card-heading">
              <div className="employee-assignment-card-icon">
                <Package size={19} />
              </div>
              <div>
                <h3>Assigned Tasks</h3>
                <p>Monitor tasks assigned to your employees.</p>
              </div>
            </div>

            <span className="employee-assignment-task-count">
              {tasks.length} tasks
            </span>
          </div>

          <div className="employee-assignment-toolbar">
            <div className="employee-assignment-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search tasks or employees..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <select
              aria-label="Filter tasks by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {taskError && (
            <div className="employee-assignment-message error">
              <AlertCircle size={18} />
              <span>{taskError}</span>
            </div>
          )}

          {isLoadingTasks ? (
            <div className="employee-assignment-loading">
              <Loader2 size={25} className="assignment-spinner" />
              <span>Loading assigned tasks...</span>
            </div>
          ) : taskError ? (
            <div className="employee-assignment-empty">
              <AlertCircle size={30} />
              <h4>Tasks could not be loaded</h4>
              <p>Please check your connection and Firestore permissions.</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="employee-assignment-empty">
              <div className="employee-assignment-empty-icon">
                <ClipboardList size={30} />
              </div>
              <h4>
                {tasks.length === 0
                  ? 'No tasks assigned yet'
                  : 'No matching tasks found'}
              </h4>
              <p>
                {tasks.length === 0
                  ? 'New employee assignments will appear here.'
                  : 'Try changing your search or status filter.'}
              </p>
            </div>
          ) : (
            <div className="employee-assignment-task-list">
              {filteredTasks.map((task) => (
                <article
                  className="employee-assignment-task"
                  key={task.id}
                >
                  <div className="employee-assignment-task-top">
                    <div className="employee-assignment-task-title">
                      <h4>{task.title}</h4>
                      <span className="employee-assignment-category">
                        {task.category}
                      </span>
                    </div>

                    <span
                      className={`employee-assignment-priority ${task.priority.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <p className="employee-assignment-task-description">
                    {task.description}
                  </p>

                  <div className="employee-assignment-task-employee">
                    <div className="employee-assignment-avatar small">
                      {task.employeeName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span>Assigned to</span>
                      <strong>{task.employeeName}</strong>
                    </div>
                  </div>

                  <div className="employee-assignment-task-footer">
                    <div className="employee-assignment-due-date">
                      <CalendarDays size={15} />
                      <span>{formatDate(task.dueDate)}</span>
                    </div>

                    <span
                      className={`employee-assignment-status ${task.status
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {task.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!isLoadingTasks && !taskError && tasks.length > 0 && (
            <div className="employee-assignment-list-footer">
              <Users size={16} />
              <span>
                Showing {filteredTasks.length} of {tasks.length} assigned tasks
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default EmployeeTaskAssignment
