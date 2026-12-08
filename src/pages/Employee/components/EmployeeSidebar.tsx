
import {
  LayoutDashboard,
  ClipboardList,
  ShoppingBag,
  Users,
  Package,
  CalendarCheck,
  ChartNoAxesCombined,
  UserCircle,
  Settings,
  LogOut,
  X,
  Armchair,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'
import type { EmployeeSection } from '../EmployeeDashboard'

import './EmployeeSidebar.css'

interface EmployeeSidebarProps {
  activeSection: EmployeeSection
  setActiveSection: (section: EmployeeSection) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  onLogout: () => void
}

const menuItems: {
  label: EmployeeSection
  icon: LucideIcon
}[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Tasks', icon: ClipboardList },
  { label: 'Order Management', icon: ShoppingBag },
  { label: 'Customer Management', icon: Users },
  { label: 'Product Management', icon: Package },
  { label: 'Attendance', icon: CalendarCheck },
  { label: 'Reports', icon: ChartNoAxesCombined },
  { label: 'My Profile', icon: UserCircle },
  { label: 'Settings', icon: Settings },
]

interface EmployeeSidebarPropsExtended extends EmployeeSidebarProps {}

function EmployeeSidebar({
  activeSection,
  setActiveSection,
  sidebarOpen,
  setSidebarOpen,
  onLogout,
}: EmployeeSidebarProps) {
  return (
    <>
      {sidebarOpen && (
        <div
          className="employee-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`employee-sidebar ${sidebarOpen ? 'open' : ''}`}
      >
        {/* Brand */}
        <div className="employee-sidebar-brand">
          <div className="employee-brand-icon">
            <Armchair size={26} />
          </div>

          <div className="employee-brand-text">
            <h2>
              Furniture<span>Studio</span>
            </h2>
            <small>EMPLOYEE PORTAL</small>
          </div>

          <button
            className="employee-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* Employee information */}
        <div className="employee-user-card">
          <div className="employee-avatar">E</div>

          <div className="employee-user-info">
            <strong>Employee User</strong>
            <span>Staff Member</span>
          </div>

          <span className="employee-online-indicator" />
        </div>

        {/* Navigation */}
        <p className="employee-menu-label">MAIN MENU</p>

        <nav className="employee-navigation">
          {menuItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`employee-nav-item ${
                activeSection === label ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection(label)
                setSidebarOpen(false)
              }}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>

              {activeSection === label && (
                <span className="employee-active-indicator" />
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar bottom */}
        <div className="employee-sidebar-bottom">
          <button
            className="employee-logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="employee-sidebar-footer">
            <span>Furniture Studio</span>
            <small>© 2026 All rights reserved</small>
          </div>
        </div>
      </aside>
    </>
  )
}

export default EmployeeSidebar
