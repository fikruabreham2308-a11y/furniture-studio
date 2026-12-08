
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

import {
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from 'firebase/auth'

import {
  doc,
  getDoc,
} from 'firebase/firestore'

import { auth, db } from '../config/firebase'
import { loginWithEmail } from '../services/authService'

import './Login.css'

// =====================================
// ROLE-BASED REDIRECTION
// =====================================

const getDashboardPath = (role: string) => {
  switch (role) {
    case 'customer':
      return '/shop'

    case 'seller':
      return '/seller/dashboard'

    case 'employee':
      return '/employee/dashboard'

    case 'delivery':
      return '/Delivery/dashboard'

    case 'admin':
    case 'superAdmin':
      return '/admin'

    default:
      return null
  }
}

// =====================================
// LOGIN COMPONENT
// =====================================

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Get the page the user came from.
  const locationState = location.state as {
    from?: string | { pathname?: string }
  } | null

  const requestedPath = locationState?.from

  const requestedPathname =
    typeof requestedPath === 'string'
      ? requestedPath
      : requestedPath?.pathname

  const cameFromCheckout = requestedPathname === '/checkout'

  const cameFromSellerRegister =
    requestedPathname === '/seller/register'

  // =====================================
  // HANDLE LOGIN
  // =====================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')

    setError('')
    setSuccess('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setIsLoading(true)

    try {
      // STEP 1: Set login persistence.
      await setPersistence(
        auth,
        rememberMe
          ? browserLocalPersistence
          : browserSessionPersistence
      )

      // STEP 2: Authenticate with Firebase.
      const user = await loginWithEmail(email, password)

      // STEP 3: Retrieve Firestore profile.
      const userRef = doc(db, 'users', user.uid)
      const userSnapshot = await getDoc(userRef)

      if (!userSnapshot.exists()) {
        await auth.signOut()

        setError(
          'Your account profile could not be found. Please contact support.'
        )

        return
      }

      const userProfile = userSnapshot.data()

      const role = String(userProfile.role || '')
      const status = String(userProfile.status || '').toLowerCase()

      // STEP 4: Check account status.
      if (status !== 'active') {
        await auth.signOut()

        if (status === 'pending') {
          setError(
            'Your account is pending approval. Please wait for administrator approval.'
          )
        } else if (status === 'suspended') {
          setError(
            'Your account has been suspended. Please contact the administrator.'
          )
        } else {
          setError(
            'Your account is not active. Please contact the administrator.'
          )
        }

        return
      }

      // STEP 5: Determine role dashboard.
      const dashboardPath = getDashboardPath(role)

      if (!dashboardPath) {
        await auth.signOut()

        setError(
          'Your account role is not recognized. Please contact support.'
        )

        return
      }

      // STEP 6: Redirect after successful login.
      setSuccess('Login successful! Redirecting...')

      if (role === 'customer' && cameFromSellerRegister) {
        // Customer came from Seller Registration.
        navigate('/seller/register', { replace: true })
      } else if (role === 'customer' && cameFromCheckout) {
        // Customer came from Checkout.
        navigate('/checkout', { replace: true })
      } else {
        // Normal role-based dashboard redirect.
        navigate(dashboardPath, { replace: true })
      }

    } catch (err: unknown) {
      console.error('Login error:', err)

      const firebaseError = err as { code?: string }

      switch (firebaseError.code) {
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
        case 'auth/user-not-found':
          setError('Incorrect email or password.')
          break

        case 'auth/invalid-email':
          setError('Please enter a valid email address.')
          break

        case 'auth/user-disabled':
          setError('This account has been disabled.')
          break

        case 'auth/too-many-requests':
          setError(
            'Too many login attempts. Please try again later.'
          )
          break

        case 'permission-denied':
          setError(
            'Unable to access your account profile. Check your Firestore security rules.'
          )
          break

        default:
          setError(
            'Unable to log in. Please check your connection and try again.'
          )
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="login-page">

      {/* LEFT VISUAL SECTION */}

      <section className="login-visual">

        <div className="login-visual-overlay"></div>

        <Link to="/" className="login-brand">
          <span className="login-brand-mark">F</span>

          <span>
            <strong>FURNITURE</strong>
            <small>STUDIO</small>
          </span>
        </Link>

        <div className="login-visual-content">
          <span className="login-eyebrow">
            THE ART OF BETTER LIVING
          </span>

          <h1>
            Make Room
            <br />
            For <span>Beautiful</span>
            <br />
            Living.
          </h1>

          <p>
            Discover thoughtfully designed furniture that
            transforms your house into a home.
          </p>

          <Link to="/shop" className="login-explore-link">
            Explore our collection
            <span>↗</span>
          </Link>
        </div>

        <div className="login-visual-footer">
          <span>DESIGNED FOR BETTER LIVING</span>
          <span>01 — FURNITURE STUDIO</span>
        </div>

        <div className="login-floating-circle login-circle-one"></div>
        <div className="login-floating-circle login-circle-two"></div>

      </section>

      {/* RIGHT LOGIN SECTION */}

      <section className="login-form-section">

        <div className="login-top-link">
          <span>New to Furniture Studio?</span>

          <Link to="/register">
            Create Account
          </Link>
        </div>

        <div className="login-form-container">

          <div className="login-heading">
            <span className="login-small-label">
              WELCOME BACK
            </span>

            <h2>
              Sign in to
              <span> your account.</span>
            </h2>

            <p>
              Welcome back! Please enter your details to
              access your account.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>

            <div className="login-field">
              <label htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                autoComplete="email"
                required
              />
            </div>

            <div className="login-field">
              <div className="login-password-label">
                <label htmlFor="login-password">
                  Password
                </label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <div className="login-password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  className="login-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <label className="login-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(event.target.checked)
                }
              />

              <span className="login-custom-checkbox"></span>

              Remember me
            </label>

            {error && (
              <div className="login-message login-error">
                {error}
              </div>
            )}

            {success && (
              <div className="login-message login-success">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Please wait...' : 'Sign In'}
              <span>→</span>
            </button>

          </form>

          <div className="login-divider">
            <span></span>
            <small>YOUR SPACE, YOUR STYLE</small>
            <span></span>
          </div>

          <p className="login-register-text">
            Don't have an account?

            <Link to="/register">
              Create one
            </Link>
          </p>

          <Link to="/" className="login-back-home">
            ← Back to Furniture Studio
          </Link>

        </div>

        <div className="login-copyright">
          © 2026 Furniture Studio. All rights reserved.
        </div>

      </section>

    </main>
  )
}

export default Login
