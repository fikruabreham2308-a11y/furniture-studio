
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// CUSTOMER PAGES
const Shop = lazy(() => import('./pages/Shop'))
const Contact = lazy(() => import('./pages/Contact'))
const Gallery = lazy(() => import('./pages/Gallery'))
const About = lazy(() => import('./pages/About'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Home = lazy(() => import('./pages/Home'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const SellerRegister = lazy(() => import('./pages/SellerRegister'))
const Login = lazy(() => import('./pages/login'))
const Register = lazy(() => import('./pages/register'))
const Profile = lazy(() => import('./pages/Profile'))
const Orders = lazy(() => import('./pages/Orders'))
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const CartPage = lazy(() => import('./pages/CartPage'))
const Checkout = lazy(() => import('./pages/Checkout'))

// DASHBOARDS
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'))
const EmployeeDashboard = lazy(() => import('./pages/Employee/EmployeeDashboard'))
const SellerDashboard = lazy(() => import('./pages/SellerDashboard'))
const DeliveryDashboard = lazy(() => import('./pages/Delivery/DeliveryDashboard'))

// LAYOUT
const MainLayout = lazy(() => import('./layouts/MainLayout'))

// CONTEXT PROVIDERS
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'

// GLOBAL CSS
import './App.css'

// =====================================
// LOADING FALLBACK
// =====================================

function PageLoading() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      Loading...
    </div>
  )
}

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
              <Suspense fallback={<PageLoading />}>
                <Routes>

                  {/* SUPER ADMIN DASHBOARD */}
                  <Route
                    path="/admin"
                    element={<AdminDashboard />}
                  />

                  {/* SELLER DASHBOARD */}
                  <Route
                    path="/seller/dashboard"
                    element={<SellerDashboard />}
                  />

                  {/* EMPLOYEE DASHBOARD */}
                  <Route
                    path="/employee/dashboard"
                    element={<EmployeeDashboard />}
                  />

                  {/* DELIVERY DASHBOARD */}
                  <Route
                    path="/Delivery/dashboard"
                    element={<DeliveryDashboard />}
                  />

                  {/* CUSTOMER WEBSITE */}
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />

                    {/* CART AND CHECKOUT */}
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/wishlist" element={<Wishlist />} />

                    {/* AUTHENTICATION */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                      path="/forgot-password"
                      element={<ForgotPassword />}
                    />

                    {/* CUSTOMER ACCOUNT */}
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/orders" element={<Orders />} />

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
              </Suspense>
            </div>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
