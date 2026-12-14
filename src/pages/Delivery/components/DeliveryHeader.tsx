
import { useState } from 'react'
import type { FormEvent } from 'react'

import { signOut } from 'firebase/auth'
import { auth } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import {
  Search,
  Bell,
  Menu,
  Sun,
  Moon,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Truck,
  X,
  CheckCheck,
  PackageCheck,
} from 'lucide-react'

import type { DeliverySection } from '../DeliveryDashboard'
import './DeliveryHeader.css'

interface DeliveryHeaderProps {
  activeSection: DeliverySection
  darkMode: boolean
  setDarkMode: (value: boolean) => void
  setSidebarOpen: (open: boolean) => void
}

const sectionDescriptions: Record<DeliverySection, string> = {
  Overview: 'Monitor your delivery performance and daily activities.',
  'My Deliveries': 'Manage your assigned orders and customer deliveries.',
  'Pickup Management': 'Manage seller pickup requests and package collections.',
  'Delivery Management': 'Track and update your active delivery progress.',
  'Customer Information': 'View customer contact details and delivery addresses.',
  'Route & Location': 'View pickup locations and customer delivery destinations.',
  'Delivery History': 'Review your completed and previous delivery records.',
  'My Earnings': 'Monitor your delivery earnings and payment records.',
  'My Profile': 'Manage your personal and delivery personnel information.',
  Settings: 'Manage your account preferences and security settings.',
}

function DeliveryHeader({
  activeSection,
  darkMode,
  setDarkMode,
  setSidebarOpen,
}: DeliveryHeaderProps) {
  // =====================================
  // AUTHENTICATED USER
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
  // LOCAL STATE
  // =====================================

  const [searchValue, setSearchValue] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  // =====================================
  // NOTIFICATIONS
  // =====================================
  // These are existing demo notifications.
  // Firebase notification integration is a separate task.

  const notifications = [
    {
      id: 1,
      title: 'New delivery assignment',
      description: 'A new customer delivery has been assigned to you.',
      time: '5 minutes ago',
      icon: Truck,
    },
    {
      id: 2,
      title: 'Pickup request ready',
      description: 'A seller has prepared an order for collection.',
      time: '20 minutes ago',
      icon: PackageCheck,
    },
  ]

  // =====================================
  // SEARCH
  // =====================================

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!searchValue.trim()) return

    console.log('Delivery search:', searchValue.trim())
  }

  // =====================================
  // CLOSE DROPDOWNS
  // =====================================

  const closeDropdowns = () => {
    setNotificationsOpen(false)
    setProfileOpen(false)
  }

  // =====================================
  // NAVIGATION
  // =====================================

  const navigateToSection = (section: DeliverySection) => {
    closeDropdowns()

    window.dispatchEvent(
      new CustomEvent<DeliverySection>('delivery:navigate', {
        detail: section,
      })
    )
  }

  // =====================================
  // FIREBASE LOGOUT
  // =====================================

  const handleLogout = async () => {
    closeDropdowns()

    if (!window.confirm('Are you sure you want to logout?')) {
      return
    }

    try {
      await signOut(auth)
      window.location.href = '/login'
    } catch (error) {
      console.error('Delivery logout failed:', error)
      window.alert('Unable to logout. Please try again.')
    }
  }

  // =====================================
  // HEADER UI
  // =====================================

  return (
    <header className="delivery-header">

      {/* LEFT: MOBILE MENU AND CURRENT PAGE */}

      <div className="delivery-header-left">
        <button
          type="button"
          className="delivery-mobile-menu"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="delivery-header-page-info">
          <h2>{activeSection}</h2>
          <p>{sectionDescriptions[activeSection]}</p>
        </div>
      </div>

      {/* CENTER: SEARCH */}

      <form
        className="delivery-header-search"
        onSubmit={handleSearch}
      >
        <Search size={19} />

        <input
          type="search"
          placeholder="Search deliveries, order ID, customers..."
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          aria-label="Search delivery dashboard"
        />

        {searchValue && (
          <button
            type="button"
            className="delivery-search-clear"
            onClick={() => setSearchValue('')}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}

        <kbd>Enter</kbd>
      </form>

      {/* RIGHT: HEADER ACTIONS */}

      <div className="delivery-header-actions">

        {/* THEME TOGGLE */}

        <button
          type="button"
          className="delivery-header-icon-button"
          onClick={() => setDarkMode(!darkMode)}
          aria-label={
            darkMode ? 'Switch to light mode' : 'Switch to dark mode'
          }
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        {/* NOTIFICATIONS */}

        <div className="delivery-header-dropdown-wrapper">
          <button
            type="button"
            className={`delivery-header-icon-button delivery-notification-button ${
              notificationsOpen ? 'selected' : ''
            }`}
            onClick={() => {
              setNotificationsOpen(!notificationsOpen)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell size={19} />
            <span className="delivery-notification-indicator" />
          </button>

          {notificationsOpen && (
            <div className="delivery-notification-dropdown">
              <div className="delivery-dropdown-header">
                <div>
                  <h3>Notifications</h3>
                  <span>You have 2 new updates</span>
                </div>

                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setNotificationsOpen(false)}
                >
                  <X size={17} />
                </button>
              </div>

              <div className="delivery-notification-list">
                {notifications.map((notification) => {
                  const Icon = notification.icon

                  return (
                    <div
                      className="delivery-notification-item"
                      key={notification.id}
                    >
                      <div className="delivery-notification-icon">
                        <Icon size={18} />
                      </div>

                      <div className="delivery-notification-content">
                        <h4>{notification.title}</h4>
                        <p>{notification.description}</p>
                        <span>{notification.time}</span>
                      </div>

                      <span className="delivery-notification-dot" />
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                className="delivery-notification-footer"
                onClick={() => setNotificationsOpen(false)}
              >
                <CheckCheck size={16} />
                Close notifications
              </button>
            </div>
          )}
        </div>

        {/* DIVIDER */}

        <div className="delivery-header-divider" />

        {/* PROFILE DROPDOWN */}

        <div className="delivery-header-dropdown-wrapper">
          <button
            type="button"
            className={`delivery-header-profile ${
              profileOpen ? 'selected' : ''
            }`}
            onClick={() => {
              setProfileOpen(!profileOpen)
              setNotificationsOpen(false)
            }}
            aria-expanded={profileOpen}
          >
            <div className="delivery-header-avatar">
              {userInitials}
            </div>

            <div className="delivery-header-user-info">
              <strong>{displayName}</strong>
              <span>Delivery Personnel</span>
            </div>

            <ChevronDown
              size={16}
              className={`delivery-profile-chevron ${
                profileOpen ? 'rotated' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="delivery-profile-dropdown">
              <div className="delivery-profile-dropdown-header">
                <div className="delivery-header-avatar">
                  {userInitials}
                </div>

                <div>
                  <strong>{displayName}</strong>
                  <span>Delivery Personnel</span>
                </div>
              </div>

              <div className="delivery-profile-dropdown-divider" />

              <button
                type="button"
                onClick={() => navigateToSection('My Profile')}
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => navigateToSection('Settings')}
              >
                <Settings size={17} />
                Account Settings
              </button>

              <div className="delivery-profile-dropdown-divider" />

              <button
                type="button"
                className="delivery-profile-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default DeliveryHeader
