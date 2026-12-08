
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  registerWithEmail,
  signInWithGoogle,
} from '../services/authService'

import './Register.css'

function Register() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // REGISTER WITH EMAIL AND PASSWORD
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const fullName = String(formData.get('fullName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    setError('')
    setSuccess('')

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match. Please try again.')
      return
    }

    setIsLoading(true)

    try {
      await registerWithEmail(fullName, email, password)

      setSuccess('Your account has been created successfully!')
      form.reset()
      setShowPassword(false)
      setShowConfirmPassword(false)
    } catch (err: any) {
      console.error('Registration Error:', err.code, err.message)

      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('This email already has an account. Please sign in.')
          break

        case 'auth/invalid-email':
          setError('Please enter a valid email address.')
          break

        case 'auth/weak-password':
          setError('Please choose a stronger password.')
          break

        case 'auth/network-request-failed':
          setError('Network error. Please check your internet connection.')
          break

        default:
          setError('Unable to create your account. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // REGISTER OR SIGN IN WITH GOOGLE
  const handleGoogleSignIn = async () => {
    setError('')
    setSuccess('')
    setGoogleLoading(true)

    try {
      await signInWithGoogle()

      // Firebase creates a new account for a new Google user
      // or signs in an existing Google user.
      navigate('/')
    } catch (err: any) {
      console.error('Google Sign-In Error:', err.code, err.message)

      switch (err.code) {
        case 'auth/popup-closed-by-user':
          setError('Google sign-in was cancelled.')
          break

        case 'auth/popup-blocked':
          setError('Your browser blocked the Google sign-in window. Allow pop-ups and try again.')
          break

        case 'auth/unauthorized-domain':
          setError('This website domain is not authorized in Firebase.')
          break

        case 'auth/account-exists-with-different-credential':
          setError('An account already exists with this email using another sign-in method.')
          break

        case 'auth/network-request-failed':
          setError('Network error. Please check your internet connection.')
          break

        default:
          setError('Google sign-in failed. Please try again.')
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <main className="register-page">

      {/* DECORATIVE BACKGROUND */}
      <div className="register-decoration register-decoration-one"></div>
      <div className="register-decoration register-decoration-two"></div>
      <div className="register-decoration register-decoration-three"></div>

      {/* HEADER */}
      <header className="register-header">

        <Link to="/" className="register-brand">
          <span className="register-brand-mark">F</span>

          <span>
            <strong>FURNITURE</strong>
            <small>STUDIO</small>
          </span>
        </Link>

        <div className="register-header-login">
          <span>Already have an account?</span>

          <Link to="/login">
            Sign In
          </Link>
        </div>

      </header>

      {/* REGISTRATION CONTENT */}
      <section className="register-content">

        <div className="register-intro">

          <span className="register-eyebrow">
            YOUR JOURNEY STARTS HERE
          </span>

          <h1>
            Create Your
            <span> Beautiful Space.</span>
          </h1>

          <p>
            Join Furniture Studio and discover furniture,
            inspiration, and ideas designed for better living.
          </p>

          {/* FURNITURE IMAGE */}
          <div className="register-hero-image">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85"
              alt="Elegant modern living room with beautiful furniture"
            />

            <div className="register-image-caption">
              <span>FURNITURE STUDIO</span>
              <strong>Designed for Better Living</strong>
            </div>
          </div>

          {/* REGISTRATION BENEFITS */}
          <div className="register-benefits">

            <div>
              <span>01</span>
              <p>Discover beautiful furniture collections</p>
            </div>

            <div>
              <span>02</span>
              <p>Save your favorite furniture designs</p>
            </div>

            <div>
              <span>03</span>
              <p>Manage your orders in one place</p>
            </div>

          </div>

        </div>

        {/* REGISTER FORM CARD */}
        <div className="register-card">

          <div className="register-card-heading">
            <span>JOIN OUR COMMUNITY</span>

            <h2>Create Account</h2>

            <p>
              Enter your details to get started.
            </p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>

            <div className="register-field">
              <label htmlFor="register-name">
                Full Name
              </label>

              <input
                id="register-name"
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-email">
                Email Address
              </label>

              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="example@gmail.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-phone">
                Phone Number
              </label>

              <input
                id="register-phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                autoComplete="tel"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-password">
                Password
              </label>

              <div className="register-password-wrapper">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="register-confirm-password">
                Confirm Password
              </label>

              <div className="register-password-wrapper">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showConfirmPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <label className="register-terms">
              <input type="checkbox" name="terms" required />

              <span>
                I agree to the
                <Link to="/terms"> Terms & Conditions</Link>
                and
                <Link to="/privacy"> Privacy Policy</Link>.
              </span>
            </label>

            {error && (
              <div className="register-message register-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="register-message register-success" role="status">
                {success}
              </div>
            )}

            {/* EMAIL REGISTRATION */}
            <button
              type="submit"
              className="register-submit"
              disabled={isLoading || googleLoading}
            >
              {isLoading ? 'Creating Account...' : 'Create My Account'}
              <span>→</span>
            </button>

          </form>

          {/* DIVIDER */}
          <div className="register-divider">
            <span></span>
            <small>OR</small>
            <span></span>
          </div>

          {/* GOOGLE REGISTRATION */}
          <button
            type="button"
            className="register-google"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || isLoading}
          >
            <span className="register-google-icon">G</span>

            {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="register-card-footer">
            <span>ALREADY A MEMBER?</span>

            <Link to="/login">
              Sign in to your account
            </Link>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="register-footer">
        <span>© 2026 FURNITURE STUDIO</span>
        <span>DESIGNED FOR BETTER LIVING</span>
      </footer>

    </main>
  )
}

export default Register
