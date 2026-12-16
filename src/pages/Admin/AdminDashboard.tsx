
import { useState } from 'react'
import './AdminDashboard.css'

import { useAuth } from '../../context/AuthContext'
import DeliveryTaskAssignment from './sections/DeliveryTaskAssignment'
import AdminSidebar from './components/AdminSidebar'
import AdminHeader from './components/AdminHeader'
import AdminOverview from './components/AdminOverview'

import ProductsManagement from './sections/ProductsManagement'
import SellersManagement from './sections/SellersManagement'
import CustomersManagement from './sections/CustomersManagement'
import OrdersManagement from './sections/OrdersManagement'
import PaymentsManagement from './sections/PaymentsManagement'
import AnalyticsReports from './sections/AnalyticsReports'
import UserManagement from './sections/UserManagement'
import SuperAdmin from './sections/SuperAdmin'
import AdminSettings from './sections/AdminSettings'
import EarningsManagement from './sections/EarningsManagement'
import EmployeeTaskAssignment from './sections/EmployeeTaskAssignment'

import type { AdminSection } from './types/admin.types'

interface AdminDashboardProps {
  onLogout?: () => void
}

function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const { profile, loading } = useAuth()

  const [activeSection, setActiveSection] =
    useState<AdminSection>('Overview')

  const [darkMode, setDarkMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Read the real role from Firebase.
  const isSuperAdmin = profile?.role === 'superAdmin'

  const isAuthorized =
    profile?.status === 'active' &&
    (profile.role === 'admin' || isSuperAdmin)

  // Wait until Firebase has loaded the user's profile.
  if (loading) {
    return <div>Loading administrator account...</div>
  }

  // Prevent inactive or unauthorized accounts from opening this dashboard.
  if (!isAuthorized) {
    return (
      <div className="admin-panel">
        <h2>Access Denied</h2>
        <p>
          Your account is not authorized to access the Admin Dashboard.
        </p>
      </div>
    )
  }

  const toggleDarkMode = () => {
    setDarkMode((previous) => !previous)
  }

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
    } else {
      window.location.assign('/login')
    }
  }

  const handleApproveSeller = (id: string) => {
    window.alert(`Seller ${id} approved successfully in this demo.`)
  }

  const handleRejectSeller = (id: string) => {
    window.alert(`Seller ${id} rejected in this demo.`)
  }

  const handleNavigate = (section: AdminSection) => {
    // Only Super Admin can open the Super Admin section.
    if (section === 'Super Admin' && !isSuperAdmin) {
      return
    }

    setActiveSection(section)
  }

  const sectionDescriptions: Partial<Record<AdminSection, string>> = {
    'Product Management':
      'Review, approve, edit, reject and manage all marketplace products.',

    'Seller Management':
      'Review seller applications, manage seller accounts and monitor performance.',

    'Customer Management':
      'View customer profiles, order histories, complaints and account status.',

    'Order Management':
      'Monitor marketplace orders, cancellations, refunds and delivery progress.',

    'Payments & Earnings':
      'Manage transactions, seller earnings, commissions, payouts and refunds.',

    'Analytics & Reports':
      'Analyze sales, revenue, products, sellers and customer growth.',

    'User Management':
      'Manage employee, seller, delivery and other user accounts.',

    'Super Admin':
      'Manage administrator accounts, permissions, security and platform controls.',

    'Admin Settings':
      'Manage your administrator profile, security and dashboard preferences.',
    'Employee Task Assignment':
       'Assign tasks to employees, set priorities and deadlines, and monitor task progress.',
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'Overview':
        return (
          <AdminOverview
            onNavigate={handleNavigate}
            onApproveSeller={handleApproveSeller}
            onRejectSeller={handleRejectSeller}
          />
        )

      case 'Product Management':
        return <ProductsManagement />

      case 'Seller Management':
        return <SellersManagement />

      case 'Customer Management':
        return <CustomersManagement />

      case 'Order Management':
        return <OrdersManagement />

      case 'Payments & Earnings':
        return <PaymentsManagement />

      case 'Analytics & Reports':
        return <AnalyticsReports />

      case 'User Management':
        return <UserManagement />

      case 'Super Admin':
        return isSuperAdmin ? <SuperAdmin /> : null

      case 'Admin Settings':
        return <AdminSettings />
        case 'Delivery Task Assignment':
       return <DeliveryTaskAssignment />
       case 'Delivery Earnings Management':
        return <EarningsManagement />
        case 'Employee Task Assignment':
        return <EmployeeTaskAssignment />

      default:
        return (
          <div className="admin-panel admin-coming-soon">
            <div className="admin-coming-icon">
              <span>⚙</span>
            </div>

            <h2>{activeSection}</h2>

            <p>
              {sectionDescriptions[activeSection] ||
                'Manage this area of Furniture Studio.'}
            </p>

            <span>
              This section is prepared for implementation.
              Its management functions will be added next.
            </span>
          </div>
        )
    }
  }

  return (
    <div className={`admin-dashboard ${darkMode ? 'admin-dark' : ''}`}>

      {/* Sidebar */}
      <AdminSidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isSuperAdmin={isSuperAdmin}
      />

      {/* Main dashboard content */}
      <main className="admin-main admin-main-content">

        {/* Header */}
        <AdminHeader
          title={activeSection}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Selected page content */}
        <section className="admin-page-content">
          {renderContent()}
        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
