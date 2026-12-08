
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Search,
  ChevronDown,
} from 'lucide-react'

import type { EmployeeSection } from '../EmployeeDashboard'

interface EmployeeHeaderProps {
  activeSection: EmployeeSection
  darkMode: boolean
  setDarkMode: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
}

function EmployeeHeader({
  activeSection,
  darkMode,
  setDarkMode,
  setSidebarOpen,
}: EmployeeHeaderProps) {
  return (
    <header className="employee-header">
      <div className="employee-header-left">
        <button
          className="employee-menu-toggle"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>

        <div className="employee-page-heading">
          <span>FURNITURE STUDIO / EMPLOYEE WORKSPACE</span>
          <h1>{activeSection}</h1>
        </div>
      </div>

      <div className="employee-header-right">
        <div className="employee-header-search">
          <Search size={19} className="employee-search-icon" />

          <input
            type="search"
            placeholder="Search tasks, orders, customers, products..."
            aria-label="Search dashboard"
          />

          <span className="employee-search-shortcut">Ctrl K</span>
        </div>

        <button
          className="employee-header-icon"
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button
          className="employee-header-icon employee-notification-button"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="employee-notification-dot" />
        </button>

        <div className="employee-header-divider" />

        <button
          className="employee-header-profile"
          type="button"
          aria-label="Employee profile"
        >
          <div className="employee-header-avatar">E</div>

          <div className="employee-header-user">
            <strong>Employee User</strong>
            <span>Staff Member</span>
          </div>

          <ChevronDown size={17} />
        </button>
      </div>
    </header>
  )
}

export default EmployeeHeader
