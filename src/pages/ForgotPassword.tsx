
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail,
  ArrowLeft,
  CheckCircle,
  LockKeyhole,
} from 'lucide-react'

import { resetPassword } from '../services/authService'

import './ForgotPassword.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  // HANDLE PASSWORD RESET
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      await resetPassword(email.trim())

      setSuccess(true)
    } catch (err: any) {
      console.error(
        'Firebase Password Reset Error:',
        err.code,
        err.message
      )

      setError(`Firebase error: ${err.code || 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="forgot-page">
      <div className="forgot-decoration forgot-decoration-one" />
      <div className="forgot-decoration forgot-decoration-two" />

      <section className="forgot-card">

        {/* BACK TO LOGIN */}
        <Link to="/login" className="forgot-back">
          <ArrowLeft size={18} />
          Back to Login
        </Link>

        {/* ICON */}
        <div className="forgot-icon">
          <LockKeyhole size={30} />
        </div>

        <span className="forgot-eyebrow">
          ACCOUNT RECOVERY
        </span>

        <h1>Forgot Your Password?</h1>

        <p className="forgot-description">
          Don't worry! Enter the email address associated with
          your account and we'll send you a link to reset your password.
        </p>

        {/* SUCCESS MESSAGE */}
        {success ? (
          <div className="forgot-success">
            <CheckCircle size={35} />

            <h2>Check Your Email</h2>

            <p>
              If an account is associated with that email,
              a password reset link will be sent.
              Please check your inbox and spam folder.
            </p>

            <Link to="/login" className="forgot-submit">
              Return to Login
            </Link>
          </div>
        ) : (

          /* PASSWORD RESET FORM */
          <form onSubmit={handleSubmit} className="forgot-form">

            <label htmlFor="forgot-email">
              Email Address
            </label>

            <div className="forgot-input-wrap">
              <Mail size={19} />

              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p className="forgot-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

          </form>
        )}

        {/* FOOTER */}
        <div className="forgot-footer">
          Remember your password?{' '}
          <Link to="/login">Sign In</Link>
        </div>

      </section>
    </main>
  )
}

export default ForgotPassword
