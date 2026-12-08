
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
  User,
  Activity,
  Timer,
} from 'lucide-react'
import './EmployeeOverview.css'

function EmployeeOverview() {
  const tasks = [
    {
      id: 1,
      title: 'Process Customer Orders',
      category: 'Order Management',
      status: 'In Progress',
      dueDate: 'Nov 28, 2026',
    },
    {
      id: 2,
      title: 'Update Product Inventory',
      category: 'Product Management',
      status: 'Pending',
      dueDate: 'Nov 29, 2026',
    },
    {
      id: 3,
      title: 'Contact New Customers',
      category: 'Customer Management',
      status: 'Completed',
      dueDate: 'Nov 27, 2026',
    },
  ]

  const activities = [
    {
      id: 1,
      title: 'Completed customer sales report',
      time: 'Today, 10:30 AM',
      icon: CheckCircle,
    },
    {
      id: 2,
      title: 'Started processing new orders',
      time: 'Today, 9:15 AM',
      icon: ShoppingBag,
    },
    {
      id: 3,
      title: 'Received a new task assignment',
      time: 'Yesterday, 3:45 PM',
      icon: ClipboardList,
    },
  ]

  return (
    <section className="employee-section employee-overview-section">

      {/* Welcome Section */}
      <div className="employee-welcome">
        <div>
          <span className="employee-eyebrow">
            EMPLOYEE WORKSPACE / OVERVIEW
          </span>

          <h2>Welcome Back, Employee!</h2>

          <p>
            Here is your daily work summary, assigned responsibilities,
            and performance overview.
          </p>
        </div>

        <div className="employee-welcome-date">
          <CalendarDays size={18} />
          <span>November 27, 2026</span>
        </div>
      </div>

      {/* Task Statistics */}
      <div className="employee-stats-grid employee-overview-stats">

        <div className="employee-stat-card">
          <div className="employee-stat-icon gold">
            <ClipboardList size={22} />
          </div>
          <h3>12</h3>
          <span>Assigned Tasks</span>
          <small>All assigned tasks</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <Clock size={22} />
          </div>
          <h3>3</h3>
          <span>Pending Tasks</span>
          <small>Waiting to start</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <AlertCircle size={22} />
          </div>
          <h3>4</h3>
          <span>In Progress</span>
          <small>Currently working</small>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <h3>5</h3>
          <span>Completed Tasks</span>
          <small>Successfully finished</small>
        </div>

      </div>

      {/* Main Overview Grid */}
      <div className="employee-overview-grid">

        {/* Recent Tasks */}
        <div className="employee-panel employee-overview-tasks">

          <div className="employee-panel-header">
            <div>
              <h3>Recent Assigned Tasks</h3>
              <p>Tasks assigned to you recently</p>
            </div>

            <button className="employee-text-button">
              View All <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="employee-overview-task-list">
            {tasks.map((task) => (
              <div className="employee-overview-task-row" key={task.id}>

                <div className="employee-task-icon">
                  <ClipboardList size={19} />
                </div>

                <div className="employee-task-info">
                  <strong>{task.title}</strong>
                  <span>{task.category}</span>
                  <small>
                    <CalendarDays size={12} />
                    Due: {task.dueDate}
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
            ))}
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
            <strong>Present</strong>
            <span>Checked In</span>
          </div>

          <div className="employee-attendance-times">
            <div>
              <span>Check-in Time</span>
              <strong>08:00 AM</strong>
            </div>

            <div>
              <span>Check-out Time</span>
              <strong>Not checked out</strong>
            </div>

            <div>
              <span>Working Hours</span>
              <strong>4h 30m</strong>
            </div>
          </div>

          <button className="employee-text-button">
            View Attendance <ArrowUpRight size={15} />
          </button>
        </div>

        {/* Assigned Orders */}
        <div className="employee-panel employee-assigned-orders">

          <div className="employee-panel-header">
            <div>
              <h3>My Assigned Orders</h3>
              <p>Orders currently under your responsibility</p>
            </div>

            <ShoppingBag size={21} />
          </div>

          <div className="employee-order-summary">
            <div>
              <Package size={20} />
              <span>Assigned Orders</span>
              <strong>8</strong>
            </div>

            <div>
              <Clock size={20} />
              <span>Pending Orders</span>
              <strong>3</strong>
            </div>

            <div>
              <CheckCircle size={20} />
              <span>Processed Orders</span>
              <strong>5</strong>
            </div>
          </div>

          <button className="employee-text-button">
            View My Orders <ArrowUpRight size={15} />
          </button>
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

          <div className="employee-performance-circle">
            <div>
              <strong>75%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="employee-performance-details">
            <div>
              <span className="performance-dot gold-dot" />
              Completed Tasks
              <strong>9</strong>
            </div>

            <div>
              <span className="performance-dot gray-dot" />
              Remaining Tasks
              <strong>3</strong>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="employee-panel employee-recent-activities">

          <div className="employee-panel-header">
            <div>
              <h3>Recent Activities</h3>
              <p>Your latest work activities</p>
            </div>

            <Activity size={21} />
          </div>

          <div className="employee-activity-list">
            {activities.map((activity) => {
              const ActivityIcon = activity.icon

              return (
                <div className="employee-activity-item" key={activity.id}>
                  <div className="employee-activity-icon">
                    <ActivityIcon size={17} />
                  </div>

                  <div>
                    <strong>{activity.title}</strong>
                    <span>{activity.time}</span>
                  </div>
                </div>
              )
            })}
          </div>

        </div>

      </div>

    </section>
  )
}

export default EmployeeOverview
