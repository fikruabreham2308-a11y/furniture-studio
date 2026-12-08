
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  onAuthStateChanged,
  updateProfile,
  type User,
} from 'firebase/auth'

import {
  UserRound,
  Mail,
  ShieldCheck,
  Package,
  Settings,
  LogOut,
  Edit3,
  Save,
  X,
  ArrowRight,
  LockKeyhole,
  CircleUserRound,
  CheckCircle,
  Camera,
} from 'lucide-react'

import { auth } from '../config/firebase'
import { logoutUser } from '../services/authService'

import './Profile.css'

function Profile() {
  const navigate = useNavigate()

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [photoError, setPhotoError] = useState(false)

  const [fullName, setFullName] = useState('')
  const [photoURL, setPhotoURL] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // =====================================
  // FIREBASE AUTHENTICATION LISTENER
  // =====================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)

      if (currentUser) {
        setFullName(currentUser.displayName || '')
        setPhotoURL(currentUser.photoURL || '')
        setPhotoError(false)
      } else {
        navigate('/login', { replace: true })
      }
    })

    return () => unsubscribe()
  }, [navigate])

  // =====================================
  // EDIT PROFILE
  // =====================================

  const handleEdit = () => {
    if (!user) return

    setFullName(user.displayName || '')
    setPhotoURL(user.photoURL || '')
    setError('')
    setSuccess('')
    setEditing(true)
  }

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancel = () => {
    setFullName(user?.displayName || '')
    setPhotoURL(user?.photoURL || '')
    setError('')
    setEditing(false)
  }

  // =====================================
  // SAVE PROFILE TO FIREBASE
  // =====================================

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!user) return

    const cleanedName = fullName.trim()
    const cleanedPhoto = photoURL.trim()

    if (!cleanedName) {
      setError('Please enter your full name.')
      return
    }

    if (cleanedPhoto) {
      try {
        const parsedURL = new URL(cleanedPhoto)

        if (
          !['http:', 'https:'].includes(parsedURL.protocol)
        ) {
          throw new Error('Invalid URL')
        }
      } catch {
        setError('Please enter a valid profile image URL.')
        return
      }
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await updateProfile(user, {
        displayName: cleanedName,
        photoURL: cleanedPhoto || null,
      })

      // Refresh local profile information
      await user.reload()

      const updatedUser = auth.currentUser

      if (updatedUser) {
        setUser(updatedUser)
        setFullName(updatedUser.displayName || '')
        setPhotoURL(updatedUser.photoURL || '')
      }

      setPhotoError(false)
      setEditing(false)
      setSuccess('Your profile was updated successfully.')

    } catch (err) {
      console.error('Profile update error:', err)
      setError(
        'Unable to update your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // =====================================
  // LOG OUT
  // =====================================

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      setError('')

      await logoutUser()

      navigate('/login', { replace: true })

    } catch (err) {
      console.error('Logout error:', err)

      setError('Unable to sign out. Please try again.')
      setLoggingOut(false)
    }
  }

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <main className="profile-loading">
        <div className="profile-loader" />
        <p>Loading your account...</p>
      </main>
    )
  }

  if (!user) {
    return null
  }

  // =====================================
  // CUSTOMER ACCOUNT INFORMATION
  // =====================================

  const providerName = user.providerData.some(
    (provider) => provider.providerId === 'google.com'
  )
    ? 'Google'
    : 'Email and Password'

  const initials = (
    user.displayName || user.email || 'U'
  )
    .trim()
    .charAt(0)
    .toUpperCase()

  const displayName = user.displayName || 'Welcome, Customer'

  return (
    <main className="customer-profile-page">

      {/* =================================
          PROFILE HERO
      ================================== */}

      <section className="profile-hero">
        <div className="profile-hero-inner">

          <div className="profile-hero-text">

            <span className="profile-eyebrow">
              YOUR PERSONAL SPACE
            </span>

            <h1>
              My <span>Account</span>
            </h1>

            <p>
              Manage your personal information and enjoy
              a more personalized Furniture Studio experience.
            </p>

            <div className="profile-breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>My Account</span>
            </div>

          </div>

          <div className="profile-hero-decoration">
            <CircleUserRound size={105} strokeWidth={0.8} />
          </div>

        </div>
      </section>

      {/* =================================
          PROFILE CONTENT
      ================================== */}

      <section className="profile-main-container">

        {/* CUSTOMER SUMMARY */}

        <div className="profile-summary-card">

          <div className="profile-avatar-wrapper">

            {user.photoURL && !photoError ? (
              <img
                src={user.photoURL}
                alt={`${displayName}'s profile`}
                className="profile-avatar"
                referrerPolicy="no-referrer"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <div className="profile-avatar-placeholder">
                {initials}
              </div>
            )}

            <span className="profile-online-indicator" />

          </div>

          <div className="profile-summary-info">

            <span className="profile-member-label">
              FURNITURE STUDIO CUSTOMER
            </span>

            <h2>{displayName}</h2>

            <p>{user.email || 'No email available'}</p>

            <div className="profile-verified">
              <CheckCircle size={15} />

              {user.emailVerified
                ? 'Verified email'
                : 'Email not verified'}
            </div>

          </div>

          <button
            type="button"
            className="profile-edit-button"
            onClick={handleEdit}
          >
            <Edit3 size={17} />
            Edit Profile
          </button>

        </div>

        {/* SUCCESS AND ERROR MESSAGES */}

        {error && (
          <div className="profile-alert profile-alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="profile-alert profile-alert-success">
            <CheckCircle size={17} />
            {success}
          </div>
        )}

        {/* =================================
            DASHBOARD GRID
        ================================== */}

        <div className="profile-dashboard-grid">

          {/* PERSONAL INFORMATION */}

          <section className="profile-information-card">

            <div className="profile-card-heading">

              <div>
                <span className="profile-card-eyebrow">
                  ACCOUNT DETAILS
                </span>

                <h2>Personal Information</h2>
              </div>

              <div className="profile-heading-icon">
                <UserRound size={21} />
              </div>

            </div>

            {editing ? (

              <form
                onSubmit={handleSave}
                className="profile-edit-form"
              >

                <div className="profile-form-group">
                  <label htmlFor="profile-name">
                    Full Name
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                    placeholder="Enter your full name"
                    maxLength={80}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="profile-email">
                    Email Address
                  </label>

                  <input
                    id="profile-email"
                    type="email"
                    value={user.email || ''}
                    disabled
                  />

                  <small>
                    Your email is managed by Firebase Authentication.
                  </small>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="profile-photo">
                    <Camera size={15} />
                    Profile Image URL
                  </label>

                  <input
                    id="profile-photo"
                    type="url"
                    value={photoURL}
                    onChange={(event) => {
                      setPhotoURL(event.target.value)
                      setPhotoError(false)
                    }}
                    placeholder="https://example.com/photo.jpg"
                  />

                  <small>
                    Enter a publicly accessible image URL.
                  </small>
                </div>

                <div className="profile-form-actions">

                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    <Save size={17} />

                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>

                </div>

              </form>

            ) : (

              <div className="profile-details-list">

                <div className="profile-detail-item">

                  <div className="profile-detail-icon">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <span>Full Name</span>
                    <strong>
                      {user.displayName || 'Not provided'}
                    </strong>
                  </div>

                </div>

                <div className="profile-detail-item">

                  <div className="profile-detail-icon">
                    <Mail size={19} />
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>
                      {user.email || 'Not available'}
                    </strong>
                  </div>

                </div>

                <div className="profile-detail-item">

                  <div className="profile-detail-icon">
                    <ShieldCheck size={19} />
                  </div>

                  <div>
                    <span>Account Provider</span>
                    <strong>{providerName}</strong>
                  </div>

                </div>

                <div className="profile-detail-item">

                  <div className="profile-detail-icon">
                    <LockKeyhole size={19} />
                  </div>

                  <div>
                    <span>Account ID</span>
                    <strong className="profile-user-id">
                      {user.uid}
                    </strong>
                  </div>

                </div>

              </div>

            )}

          </section>

          {/* =================================
              ACCOUNT MENU
          ================================== */}

          <aside className="profile-side-column">

            <div className="profile-quick-card">

              <span className="profile-card-eyebrow">
                QUICK ACCESS
              </span>

              <h2>My Account</h2>

              <Link
                to="/orders"
                className="profile-menu-link"
              >
                <span className="profile-menu-icon">
                  <Package size={19} />
                </span>

                <span>
                  <strong>My Orders</strong>
                  <small>
                    Track your furniture purchases
                  </small>
                </span>

                <ArrowRight size={17} />
              </Link>

              <Link
                to="/forgot-password"
                className="profile-menu-link"
              >
                <span className="profile-menu-icon">
                  <LockKeyhole size={19} />
                </span>

                <span>
                  <strong>Reset Password</strong>
                  <small>
                    Manage your account security
                  </small>
                </span>

                <ArrowRight size={17} />
              </Link>

              <button
                type="button"
                className="profile-menu-link"
                onClick={handleEdit}
              >
                <span className="profile-menu-icon">
                  <Settings size={19} />
                </span>

                <span>
                  <strong>Account Settings</strong>
                  <small>
                    Update your personal details
                  </small>
                </span>

                <ArrowRight size={17} />
              </button>

            </div>

            {/* SIGN OUT */}

            <div className="profile-logout-card">

              <div className="profile-logout-icon">
                <LogOut size={21} />
              </div>

              <div>
                <h3>Leaving so soon?</h3>
                <p>
                  You can safely sign out of your account.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="profile-logout-button"
              >
                <LogOut size={17} />

                {loggingOut ? 'Signing out...' : 'Sign Out'}
              </button>

            </div>

          </aside>

        </div>

        {/* SECURITY MESSAGE */}

        <div className="profile-bottom-message">
          <ShieldCheck size={21} />

          <p>
            Your account information is managed securely
            through Firebase Authentication.
          </p>
        </div>

      </section>

    </main>
  )
}

export default Profile
