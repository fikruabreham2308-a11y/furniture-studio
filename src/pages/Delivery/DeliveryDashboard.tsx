
import { useEffect, useState } from 'react'
import './DeliveryDashboard.css'

import DeliverySidebar from './components/DeliverySidebar'
import DeliveryHeader from './components/DeliveryHeader'

import DeliveryOverview from './sections/DeliveryOverview'
import MyDeliveries from './sections/MyDeliveries'
import PickupManagement from './sections/PickupManagement'
import DeliveryManagement from './sections/DeliveryManagement'
import CustomerInformation from './sections/CustomerInformation'
import RouteLocation from './sections/RouteLocation'
import DeliveryHistory from './sections/DeliveryHistory'
import DeliveryEarnings from './sections/DeliveryEarnings'
import DeliveryProfile from './sections/DeliveryProfile'
import DeliverySettings from './sections/DeliverySettings'

export type DeliverySection =
  | 'Overview'
  | 'My Deliveries'
  | 'Pickup Management'
  | 'Delivery Management'
  | 'Customer Information'
  | 'Route & Location'
  | 'Delivery History'
  | 'My Earnings'
  | 'My Profile'
  | 'Settings'

function DeliveryDashboard() {
  const [activeSection, setActiveSection] =
    useState<DeliverySection>('Overview')

  const [darkMode, setDarkMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Listen for navigation events from the header profile dropdown
  useEffect(() => {
    const handleNavigate = (event: Event) => {
      const customEvent = event as CustomEvent<DeliverySection>
      const section = customEvent.detail

      setActiveSection(section)
      setSidebarOpen(false)
    }

    window.addEventListener('delivery:navigate', handleNavigate)

    return () => {
      window.removeEventListener('delivery:navigate', handleNavigate)
    }
  }, [])

  // Logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      window.location.href = '/login'
    }
  }

  // Render dashboard section
  const renderSection = () => {
    switch (activeSection) {
      case 'Overview':
        return <DeliveryOverview />

      case 'My Deliveries':
        return <MyDeliveries />

      case 'Pickup Management':
        return <PickupManagement />

      case 'Delivery Management':
        return <DeliveryManagement />

      case 'Customer Information':
        return <CustomerInformation />

      case 'Route & Location':
        return <RouteLocation />

      case 'Delivery History':
        return <DeliveryHistory />

      case 'My Earnings':
        return <DeliveryEarnings />

      case 'My Profile':
        return <DeliveryProfile />

      case 'Settings':
        return <DeliverySettings />

      default:
        return <DeliveryOverview />
    }
  }

  return (
    <div
      className={`delivery-dashboard ${
        darkMode ? 'delivery-dark' : 'delivery-light'
      }`}
    >
      <DeliverySidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      <main className="delivery-main">
        <DeliveryHeader
          activeSection={activeSection}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="delivery-content">
          {renderSection()}
        </div>
      </main>
    </div>
  )
}

export default DeliveryDashboard
