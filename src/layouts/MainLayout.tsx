
import { Outlet } from 'react-router-dom'

import Header from '../components/Header/Header'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'

function MainLayout() {
  return (
    <>
      <div className="site-topbar">
        <Header />
        <Navbar />
      </div>

      <main className="main-content">
        <Outlet />
      </main>

      <Footer />
    </>
  )
}

export default MainLayout
