
import {
  LayoutDashboard,
  Package,
  PackageCheck,
  Truck,
  Users,
  MapPin,
  History,
  Wallet,
  UserRound,
  Settings,
  LogOut,
  X,
  Bike,
} from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'

import './DeliverySidebar.css'
import type { DeliverySection } from '../DeliveryDashboard'

interface DeliverySidebarProps {
  activeSection: DeliverySection
  setActiveSection: (section: DeliverySection) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  onLogout: () => void
}

const navigationItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Deliveries', icon: Package },
  { name: 'Pickup Management', icon: PackageCheck },
  { name: 'Delivery Management', icon: Truck },
  { name: 'Customer Information', icon: Users },
  { name: 'Route & Location', icon: MapPin },
  { name: 'Delivery History', icon: History },
  { name: 'My Earnings', icon: Wallet },
  { name: 'My Profile', icon: UserRound },
  { name: 'Settings', icon: Settings },
] as const

function DeliverySidebar({
  activeSection,
  setActiveSection,
  sidebarOpen,
  setSidebarOpen,
  onLogout,
}: DeliverySidebarProps) {
  // =====================================
  // AUTHENTICATED DELIVERY PROFILE
  // =====================================

  const { firebaseUser, profile } = useAuth()

  const displayName =
    profile?.fullName?.trim() ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'Delivery Personnel'

  const userInitials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'DP'

  // =====================================
  // NAVIGATION
  // =====================================

  const handleNavigation = (section: DeliverySection) => {
    setActiveSection(section)
    setSidebarOpen(false)
  }

  // =====================================
  // SIDEBAR UI
  // =====================================

  return (
    <>
      {sidebarOpen && (
        <div
          className="delivery-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`delivery-sidebar ${sidebarOpen ? 'open' : ''}`}>

        {/* Sidebar Header */}

        <div className="delivery-sidebar-header">
          <div className="delivery-brand">
            <div className="delivery-brand-icon">
              <Bike size={25} />
            </div>

            <div className="delivery-brand-text">
              <h2>Furniture Studio</h2>
              <span>DELIVERY PORTAL</span>
            </div>
          </div>

          <button
            className="delivery-sidebar-close"
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* Delivery Personnel Profile */}

        <div className="delivery-sidebar-profile">
          <div className="delivery-profile-avatar">
            {userInitials}
          </div>

          <div className="delivery-profile-info">
            <h3>{displayName}</h3>

            <span>
              <span className="delivery-online-dot" />
              Delivery Personnel
            </span>
          </div>
        </div>

        {/* Navigation Label */}

        <div className="delivery-sidebar-label">
          WORKSPACE
        </div>

        {/* Navigation Menu */}

        <nav className="delivery-sidebar-nav">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.name

            return (
              <button
                key={item.name}
                type="button"
                className={`delivery-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} strokeWidth={1.9} />

                <span>{item.name}</span>

                {isActive && (
                  <span className="delivery-nav-active-indicator" />
                )}
              </button>
            )
          })}
        </nav>

        {/* Sidebar Bottom */}

        <div className="delivery-sidebar-bottom">
          <div className="delivery-sidebar-divider" />

          <button
            type="button"
            className="delivery-nav-item delivery-logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="delivery-sidebar-footer">
            <span>Furniture Studio</span>
            <span>Delivery Portal v1.0</span>
          </div>
        </div>

      </aside>
    </>
  )
}

export default DeliverySidebar
