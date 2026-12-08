
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// CUSTOMER PAGES
import Shop from './pages/Shop'
import Contact from './pages/Contact'
import Gallery from './pages/Gallery'
import About from './pages/About'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Wishlist from './pages/Wishlist'
import SellerRegister from './pages/SellerRegister'
import Login from './pages/login'
import Register from './pages/register'
import Profile from './pages/Profile'
import Orders from './pages/Orders'
import CategoryPage from './pages/CategoryPage'
import ProductDetails from './pages/ProductDetails'
import CartPage from './pages/CartPage'
import Checkout from './pages/Checkout'

// DASHBOARDS
import AdminDashboard from './pages/Admin/AdminDashboard'
import EmployeeDashboard from './pages/Employee/EmployeeDashboard'
import SellerDashboard from './pages/SellerDashboard'
import DeliveryDashboard from './pages/Delivery/DeliveryDashboard'

// LAYOUT
import MainLayout from './layouts/MainLayout'

// CONTEXT PROVIDERS
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'

// GLOBAL CSS
import './App.css'

// =====================================
// PLACEHOLDER PAGE
// =====================================

function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="placeholder-page">
      <h1>{title}</h1>
      <p>This section of Furniture Studio is coming soon.</p>
    </main>
  )
}

// =====================================
// MAIN APPLICATION
// =====================================

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <div className="app">

              <Routes>

                {/* =========================
                    SUPER ADMIN DASHBOARD
                ========================= */}

                <Route
                  path="/admin"
                  element={<AdminDashboard />}
                />

                {/* =========================
                    SELLER DASHBOARD
                ========================= */}

                <Route
                  path="/seller/dashboard"
                  element={<SellerDashboard />}
                />

                {/* =========================
                    EMPLOYEE DASHBOARD
                ========================= */}

                <Route
                  path="/employee/dashboard"
                  element={<EmployeeDashboard />}
                />

                {/* =========================
                    DELIVERY DASHBOARD
                ========================= */}

                <Route
                  path="/Delivery/dashboard"
                  element={<DeliveryDashboard />}
                />

                {/* =========================
                    CUSTOMER WEBSITE
                ========================= */}

                <Route element={<MainLayout />}>

                  <Route
                    path="/"
                    element={<Home />}
                  />

                  <Route
                    path="/shop"
                    element={<Shop />}
                  />

                  <Route
                    path="/gallery"
                    element={<Gallery />}
                  />

                  <Route
                    path="/about"
                    element={<About />}
                  />

                  <Route
                    path="/contact"
                    element={<Contact />}
                  />

                  {/* CART AND CHECKOUT */}

                  <Route
                    path="/cart"
                    element={<CartPage />}
                  />

                  <Route
                    path="/checkout"
                    element={<Checkout />}
                  />

                  <Route
                    path="/wishlist"
                    element={<Wishlist />}
                  />

                  {/* AUTHENTICATION */}

                  <Route
                    path="/login"
                    element={<Login />}
                  />

                  <Route
                    path="/register"
                    element={<Register />}
                  />

                  <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                  />

                  {/* CUSTOMER ACCOUNT */}

                  <Route
                    path="/profile"
                    element={<Profile />}
                  />

                  <Route
                    path="/orders"
                    element={<Orders />}
                  />

                  {/* PRODUCT CATEGORY */}

                  <Route
                    path="/category/:categoryName"
                    element={<CategoryPage />}
                  />

                  {/* SELLER REGISTRATION */}

                  <Route
                    path="/seller/register"
                    element={<SellerRegister />}
                  />

                  {/* PRODUCT DETAILS */}

                  <Route
                    path="/product/:productId"
                    element={<ProductDetails />}
                  />

                  {/* 404 PAGE */}

                  <Route
                    path="*"
                    element={
                      <PlaceholderPage title="404 - Page Not Found" />
                    }
                  />

                </Route>

              </Routes>

            </div>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
