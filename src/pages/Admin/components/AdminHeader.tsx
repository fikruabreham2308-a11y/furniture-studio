
import { useState } from 'react'

import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  CheckCheck,
  ShoppingBag,
  UserPlus,
  Package,
  Wallet,
  X,
} from 'lucide-react'

interface AdminHeaderProps {
  title: string
  darkMode: boolean
  onToggleDarkMode: () => void
  onOpenSidebar: () => void
}

interface Notification {
  id: number
  title: string
  message: string
  time: string
  type: 'order' | 'seller' | 'product' | 'payment'
  read: boolean
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: 'New Order Received',
    message: 'A new customer order has been placed.',
    time: '5 minutes ago',
    type: 'order',
    read: false,
  },
  {
    id: 2,
    title: 'New Seller Registration',
    message: 'A seller has submitted a registration request.',
    time: '20 minutes ago',
    type: 'seller',
    read: false,
  },
  {
    id: 3,
    title: 'Product Pending Approval',
    message: 'A new furniture product needs your review.',
    time: '1 hour ago',
    type: 'product',
    read: false,
  },
  {
    id: 4,
    title: 'Payment Received',
    message: 'A marketplace payment has been recorded.',
    time: '2 hours ago',
    type: 'payment',
    read: true,
  },
]

export default function AdminHeader({
  title,
  darkMode,
  onToggleDarkMode,
  onOpenSidebar,
}: AdminHeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications)

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    )
  }

  const markAsRead = (id: number) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    )
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'order':
        return <ShoppingBag size={18} />

      case 'seller':
        return <UserPlus size={18} />

      case 'product':
        return <Package size={18} />

      case 'payment':
        return <Wallet size={18} />

      default:
        return <Bell size={18} />
    }
  }

  return (
    <header className="admin-header">

      {/* Left side */}
      <div className="admin-header-left">

        <button
          className="admin-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <span>FURNITURE STUDIO</span>
          <h1>{title}</h1>
        </div>

      </div>

      {/* Right side */}
      <div className="admin-header-actions">

        {/* Search */}
        <div className="admin-header-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search dashboard..."
            aria-label="Search dashboard"
          />
        </div>

        {/* Dark / Light Mode */}
        <button
          className="admin-icon-btn"
          onClick={onToggleDarkMode}
          aria-label="Toggle dark mode"
          title="Toggle theme"
        >
          {darkMode ? (
            <Sun size={20} />
          ) : (
            <Moon size={20} />
          )}
        </button>

        {/* Notifications */}
        <div className="admin-notification-wrapper">

          <button
            type="button"
            className="admin-icon-btn admin-notification-button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            title="Notifications"
            onClick={() =>
              setNotificationsOpen((previous) => !previous)
            }
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="admin-notification-count">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notificationsOpen && (
            <div className="admin-notification-dropdown">

              <div className="admin-notification-heading">

                <div>
                  <h3>Notifications</h3>
                  <span>
                    {unreadCount} unread notifications
                  </span>
                </div>

                <button
                  type="button"
                  className="admin-notification-close"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                >
                  <X size={18} />
                </button>

              </div>

              <div className="admin-notification-actions">

                <button
                  type="button"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>

              </div>

              <div className="admin-notification-list">

                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      className={`admin-notification-item ${
                        notification.read ? 'read' : 'unread'
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >

                      <div className={`admin-notification-icon ${notification.type}`}>
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="admin-notification-content">

                        <strong>{notification.title}</strong>

                        <p>{notification.message}</p>

                        <span>{notification.time}</span>

                      </div>

                      {!notification.read && (
                        <span className="admin-notification-dot" />
                      )}

                    </button>
                  ))
                ) : (
                  <div className="admin-notification-empty">
                    <Bell size={30} />
                    <strong>No notifications</strong>
                    <span>You're all caught up!</span>
                  </div>
                )}

              </div>

              <div className="admin-notification-footer">
                <span>Furniture Studio Admin</span>
                <span>Demo notifications</span>
              </div>

            </div>
          )}

        </div>

        {/* Admin Profile */}
        <div className="admin-header-profile">

          <div className="admin-avatar">
            SA
          </div>

          <div>
            <strong>Super Admin</strong>
            <span>Administrator</span>
          </div>

          <ChevronDown size={16} />

        </div>

      </div>

    </header>
  )
}
