
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import './EmployeeDashboard.css'

import EmployeeSidebar from './components/EmployeeSidebar'
import EmployeeHeader from './components/EmployeeHeader'

import EmployeeOverview from './sections/EmployeeOverview'
import MyTasks from './sections/MyTasks'
import EmployeeOrders from './sections/EmployeeOrders'
import EmployeeCustomers from './sections/EmployeeCustomers'
import EmployeeProducts from './sections/EmployeeProducts'
import EmployeeAttendance from './sections/EmployeeAttendance'
import EmployeeReports from './sections/EmployeeReports'
import EmployeeProfile from './sections/EmployeeProfile'
import EmployeeSettings from './sections/EmployeeSettings'

import { logoutUser } from '../../services/authService'

export type EmployeeSection =
  | 'Overview'
  | 'My Tasks'
  | 'Order Management'
  | 'Customer Management'
  | 'Product Management'
  | 'Attendance'
  | 'Reports'
  | 'My Profile'
  | 'Settings'

function EmployeeDashboard() {
  const navigate = useNavigate()

  const [activeSection, setActiveSection] =
    useState<EmployeeSection>('Overview')

  const [darkMode, setDarkMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Firebase logout
  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to logout?'
    )

    if (!confirmed) return

    try {
      setIsLoggingOut(true)

      await logoutUser()

      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Employee logout error:', error)

      alert('Unable to logout. Please try again.')

      setIsLoggingOut(false)
    }
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'Overview':
        return <EmployeeOverview />

      case 'My Tasks':
        return <MyTasks />

      case 'Order Management':
        return <EmployeeOrders />

      case 'Customer Management':
        return <EmployeeCustomers />

      case 'Product Management':
        return <EmployeeProducts />

      case 'Attendance':
        return <EmployeeAttendance />

      case 'Reports':
        return <EmployeeReports />

      case 'My Profile':
        return <EmployeeProfile />

      case 'Settings':
        return <EmployeeSettings />

      default:
        return <EmployeeOverview />
        case 'Order Management':
     return <EmployeeOrders />
     }
  }

  return (
    <div
      className={`employee-dashboard ${
        darkMode ? 'employee-dark' : 'employee-light'
      }`}
    >
      <EmployeeSidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      <main className="employee-main">
        <EmployeeHeader
          activeSection={activeSection}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="employee-content">
          {renderSection()}
        </div>
      </main>

      {isLoggingOut && (
        <div className="employee-logout-loading">
          Signing out...
        </div>
      )}
    </div>
  )
}

export default EmployeeDashboard
