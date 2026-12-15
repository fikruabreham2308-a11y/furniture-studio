
import {
  LayoutDashboard,
  Package,
  Store,
  Users,
  ShoppingCart,
  Wallet,
  ChartNoAxesCombined,
  UserCog,
  ShieldCheck,
  Settings,
  LogOut,
  X,
  Armchair,
  Home,
  Truck,
  BadgeDollarSign,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import type { AdminSection } from '../types/admin.types'

interface AdminSidebarProps {
  activeSection: AdminSection
  onNavigate: (section: AdminSection) => void
  onLogout: () => void
  isOpen: boolean
  onClose: () => void
  isSuperAdmin: boolean
}

const navigation: {
  label: AdminSection
  icon: React.ElementType
}[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Product Management', icon: Package },
  { label: 'Seller Management', icon: Store },
  { label: 'Customer Management', icon: Users },
  { label: 'Order Management', icon: ShoppingCart },
  { label: 'Delivery Task Assignment', icon: Truck },

  // New separate delivery earnings management page.
  { label: 'Delivery Earnings Management', icon: BadgeDollarSign },

  // Existing payment management page.
  { label: 'Payments & Earnings', icon: Wallet },

  { label: 'Analytics & Reports', icon: ChartNoAxesCombined },
  { label: 'User Management', icon: UserCog },
  { label: 'Super Admin', icon: ShieldCheck },
  { label: 'Admin Settings', icon: Settings },
]

export default function AdminSidebar({
  activeSection,
  onNavigate,
  onLogout,
  isOpen,
  onClose,
  isSuperAdmin,
}: AdminSidebarProps) {
  const navigate = useNavigate()

  const handleGoHome = () => {
    navigate('/')
    onClose()
  }

  // Show Super Admin navigation only to Super Admin accounts.
  const visibleNavigation = navigation.filter(
    ({ label }) =>
      label !== 'Super Admin' || isSuperAdmin
  )

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="admin-mobile-overlay"
          aria-label="Close sidebar"
          onClick={onClose}
        />
      )}

      <aside
        className={`admin-sidebar ${isOpen ? 'sidebar-open' : ''}`}
      >
        <div className="admin-brand">
          <div className="admin-brand-logo">
            <Armchair size={25} />
          </div>

          <div>
            <strong>Furniture Studio</strong>
            <span>
              {isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}
            </span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="admin-nav-label">
          MAIN MENU
        </div>

        <nav className="admin-navigation">
          {visibleNavigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`admin-nav-item ${
                activeSection === label ? 'active' : ''
              }`}
              onClick={() => {
                onNavigate(label)
                onClose()
              }}
            >
              <Icon size={19} />

              <span>{label}</span>

              {label === 'User Management' && (
                <small>NEW</small>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">

          {/* Return to Home */}
          <button
            type="button"
            className="admin-home-button"
            onClick={handleGoHome}
          >
            <Home size={19} />
            <span>Back to Home</span>
          </button>

          {/* Logout */}
          <button
            className="admin-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </aside>
    </>
  )
}
