
import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import {
  User,
  Lock,
  Bell,
  Palette,
  Globe,
  Monitor,
  Settings,
  ShieldCheck,
  Save,
  Eye,
  EyeOff,
  LogOut,
  Smartphone,
  Laptop,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

import './AdminSettings.css'

/* =========================================
   TYPES
========================================= */

type SettingsTab =
  | 'Profile'
  | 'Security'
  | 'Notifications'
  | 'Appearance'
  | 'Regional'
  | 'Sessions'
  | 'Privacy'

interface NotificationPreferences {
  emailOrders: boolean
  emailPayments: boolean
  emailCustomers: boolean
  emailSecurity: boolean
  dashboardOrders: boolean
  dashboardPayments: boolean
  dashboardMessages: boolean
  marketingEmails: boolean
}

interface Session {
  id: string
  device: string
  browser: string
  location: string
  lastActive: string
  current: boolean
}

/* =========================================
   NAVIGATION
========================================= */

const navigation: {
  label: SettingsTab
  icon: typeof User
}[] = [
  { label: 'Profile', icon: User },
  { label: 'Security', icon: Lock },
  { label: 'Notifications', icon: Bell },
  { label: 'Appearance', icon: Palette },
  { label: 'Regional', icon: Globe },
  { label: 'Sessions', icon: Monitor },
  { label: 'Privacy', icon: ShieldCheck },
]

/* =========================================
   ADMIN SETTINGS COMPONENT
========================================= */

function AdminSettings() {

  const [activeTab, setActiveTab] = useState<SettingsTab>('Profile')

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] =
    useState<'success' | 'error'>('success')

  /* PROFILE */

  const [profile, setProfile] = useState({
    name: 'Furniture Studio Admin',
    email: 'admin@furniturestudio.com',
    phone: '+251 911 000 000',
    position: 'Platform Administrator',
    bio: 'Managing the Furniture Studio marketplace.',
  })

  /* PASSWORD */

  const [password, setPassword] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  })

  const [showPasswords, setShowPasswords] = useState(false)

  /* NOTIFICATIONS */

  const [notifications, setNotifications] =
    useState<NotificationPreferences>({
      emailOrders: true,
      emailPayments: true,
      emailCustomers: false,
      emailSecurity: true,
      dashboardOrders: true,
      dashboardPayments: true,
      dashboardMessages: true,
      marketingEmails: false,
    })

  /* APPEARANCE */

  const [appearance, setAppearance] = useState({
    theme: 'System',
    density: 'Comfortable',
    sidebar: 'Expanded',
  })

  /* REGIONAL */

  const [regional, setRegional] = useState({
    language: 'English',
    timezone: 'Africa/Addis_Ababa',
    currency: 'ETB',
    dateFormat: 'DD/MM/YYYY',
  })

  /* PRIVACY */

  const [privacy, setPrivacy] = useState({
    profileVisibility: true,
    activityStatus: true,
    loginAlerts: true,
    rememberDevice: false,
  })

  /* SESSIONS */

  const [sessions, setSessions] = useState<Session[]>([
    {
      id: 'SESSION-001',
      device: 'Windows Desktop',
      browser: 'Chrome',
      location: 'Current session',
      lastActive: 'Active now',
      current: true,
    },
    {
      id: 'SESSION-002',
      device: 'Android Mobile',
      browser: 'Chrome Mobile',
      location: 'Addis Ababa, Ethiopia',
      lastActive: '2 hours ago',
      current: false,
    },
    {
      id: 'SESSION-003',
      device: 'Windows Laptop',
      browser: 'Microsoft Edge',
      location: 'Addis Ababa, Ethiopia',
      lastActive: 'Yesterday',
      current: false,
    },
  ])

  /* =========================================
     FEEDBACK
  ========================================= */

  const showFeedback = (
    text: string,
    type: 'success' | 'error' = 'success'
  ) => {
    setMessage(text)
    setMessageType(type)
  }

  /* =========================================
     PROFILE
  ========================================= */

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!profile.name.trim() || !profile.email.trim()) {
      showFeedback('Name and email are required.', 'error')
      return
    }

    showFeedback('Profile information saved successfully.')
  }

  /* =========================================
     PASSWORD
  ========================================= */

  const changePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!password.current || !password.newPassword || !password.confirm) {
      showFeedback('Please complete all password fields.', 'error')
      return
    }

    if (password.newPassword.length < 8) {
      showFeedback(
        'Your new password must contain at least 8 characters.',
        'error'
      )
      return
    }

    if (password.newPassword !== password.confirm) {
      showFeedback('The new passwords do not match.', 'error')
      return
    }

    if (password.current === password.newPassword) {
      showFeedback('Your new password must be different.', 'error')
      return
    }

    setPassword({
      current: '',
      newPassword: '',
      confirm: '',
    })

    showFeedback('Password updated in this frontend demonstration.')
  }

  /* =========================================
     NOTIFICATIONS
  ========================================= */

  const toggleNotification = (key: keyof NotificationPreferences) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }))
  }

  const saveNotifications = () => {
    showFeedback('Notification preferences saved successfully.')
  }

  /* =========================================
     PRIVACY
  ========================================= */

  const togglePrivacy = (key: keyof typeof privacy) => {
    setPrivacy((previous) => ({
      ...previous,
      [key]: !previous[key],
    }))
  }

  const savePrivacy = () => {
    showFeedback('Privacy preferences saved successfully.')
  }

  /* =========================================
     APPEARANCE
  ========================================= */

  const saveAppearance = () => {
    showFeedback(
      'Appearance preferences saved in this demo. Global theme integration is still required.'
    )
  }

  /* =========================================
     REGIONAL
  ========================================= */

  const saveRegional = () => {
    showFeedback('Language and regional preferences saved in this demo.')
  }

  /* =========================================
     SESSIONS
  ========================================= */

  const terminateSession = (id: string) => {
    const selectedSession = sessions.find(
      (session) => session.id === id
    )

    if (!selectedSession || selectedSession.current) {
      showFeedback('You cannot remove your current session.', 'error')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to sign out this device?'
    )

    if (!confirmed) return

    setSessions((previous) =>
      previous.filter((session) => session.id !== id)
    )

    showFeedback('The selected demo session has been removed.')
  }

  const terminateOtherSessions = () => {
    const confirmed = window.confirm(
      'Sign out all other devices? Your current session will remain active.'
    )

    if (!confirmed) return

    setSessions((previous) =>
      previous.filter((session) => session.current)
    )

    showFeedback('All other demo sessions have been removed.')
  }

  /* =========================================
     REUSABLE SWITCH
  ========================================= */

  const renderSwitch = (
    checked: boolean,
    onChange: () => void,
    label: string
  ) => (
    <button
      type="button"
      className={`settings-switch ${checked ? 'on' : ''}`}
      onClick={onChange}
      aria-label={`Toggle ${label}`}
      aria-pressed={checked}
    >
      <span />
    </button>
  )

  /* =========================================
     MAIN RENDER
  ========================================= */

  return (
    <div className="admin-section-page admin-settings-page">

      {/* PAGE INTRODUCTION */}

      <div className="admin-page-intro settings-intro">
        <div>
          <span className="settings-eyebrow">
            <Settings size={14} /> ACCOUNT CONTROL
          </span>

          <h2>Admin Settings</h2>

          <p>
            Manage your administrator profile, security, notifications,
            and dashboard preferences.
          </p>
        </div>
      </div>

      {/* FEEDBACK */}

      {message && (
        <div className={`settings-feedback ${messageType}`}>
          {messageType === 'success' ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage('')}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* SETTINGS LAYOUT */}

      <div className="settings-layout">

        {/* NAVIGATION */}

        <aside className="settings-navigation">

          <div className="settings-nav-heading">
            <strong>Preferences</strong>
            <span>Manage your account</span>
          </div>

          {navigation.map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              className={`settings-nav-item ${
                activeTab === label ? 'active' : ''
              }`}
              onClick={() => {
                setActiveTab(label)
                setMessage('')
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}

          <div className="settings-nav-note">
            <ShieldCheck size={19} />

            <p>
              Your account settings help protect your administrator access.
            </p>
          </div>

        </aside>

        {/* SETTINGS CONTENT */}

        <main className="settings-main">

          {/* =====================================
              PROFILE TAB
          ===================================== */}

          {activeTab === 'Profile' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Profile Information</h3>
                  <p>Update your administrator account information.</p>
                </div>
                <User size={21} />
              </div>

              <div className="settings-profile-banner">
                <div className="settings-profile-avatar">
                  {profile.name.charAt(0).toUpperCase() || 'A'}
                </div>

                <div>
                  <strong>{profile.name || 'Administrator'}</strong>
                  <span>{profile.position}</span>
                  <small>Administrator Account</small>
                </div>
              </div>

              <form className="settings-form" onSubmit={saveProfile}>

                <div className="settings-form-grid">

                  <label>
                    Full Name
                    <input
                      value={profile.name}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          name: event.target.value,
                        })
                      }
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          email: event.target.value,
                        })
                      }
                      placeholder="Enter your email"
                      required
                    />
                  </label>

                  <label>
                    Phone Number
                    <input
                      value={profile.phone}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          phone: event.target.value,
                        })
                      }
                      placeholder="+251..."
                    />
                  </label>

                  <label>
                    Position
                    <input
                      value={profile.position}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          position: event.target.value,
                        })
                      }
                      placeholder="Your position"
                    />
                  </label>

                </div>

                <label>
                  About
                  <textarea
                    rows={4}
                    value={profile.bio}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        bio: event.target.value,
                      })
                    }
                    placeholder="Write a short profile description"
                  />
                </label>

                <div className="settings-form-actions">
                  <button className="settings-save-button" type="submit">
                    <Save size={16} /> Save Profile
                  </button>
                </div>

              </form>
            </section>
          )}

          {/* =====================================
              SECURITY TAB
          ===================================== */}

          {activeTab === 'Security' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Password & Security</h3>
                  <p>Keep your administrator account secure.</p>
                </div>
                <Lock size={21} />
              </div>

              <div className="settings-security-banner">
                <ShieldCheck size={25} />

                <div>
                  <strong>Protect your administrator account</strong>
                  <p>
                    Use a unique password and enable additional verification
                    when the authentication backend is connected.
                  </p>
                </div>
              </div>

              <form className="settings-form" onSubmit={changePassword}>

                <div className="settings-password-heading">
                  <h4>Change Password</h4>
                  <span>Minimum 8 characters</span>
                </div>

                {[
                  { key: 'current', label: 'Current Password' },
                  { key: 'newPassword', label: 'New Password' },
                  { key: 'confirm', label: 'Confirm New Password' },
                ].map((field) => (
                  <label
                    className="settings-password-field"
                    key={field.key}
                  >
                    {field.label}

                    <div>
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        value={password[field.key as keyof typeof password]}
                        onChange={(event) =>
                          setPassword({
                            ...password,
                            [field.key]: event.target.value,
                          })
                        }
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowPasswords(!showPasswords)}
                        aria-label={
                          showPasswords ? 'Hide passwords' : 'Show passwords'
                        }
                      >
                        {showPasswords ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </label>
                ))}

                <button className="settings-save-button" type="submit">
                  <Lock size={16} /> Update Password
                </button>

              </form>

              <div className="settings-divider" />

              <div className="settings-option-row">
                <div>
                  <strong>Two-Factor Authentication</strong>
                  <p>
                    Configure additional verification for administrator login.
                    This requires backend authentication support.
                  </p>
                </div>

                <span className="settings-coming-soon">
                  Backend required
                </span>
              </div>

            </section>
          )}

          {/* =====================================
              NOTIFICATIONS TAB
          ===================================== */}

          {activeTab === 'Notifications' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Notification Preferences</h3>
                  <p>Choose which updates you want to receive.</p>
                </div>
                <Bell size={21} />
              </div>

              <div className="settings-preference-group">
                <h4>Email Notifications</h4>
                <p>Notifications delivered to your registered email address.</p>

                <PreferenceRow
                  title="New Orders"
                  description="Receive notifications when customers place orders."
                  checked={notifications.emailOrders}
                  onChange={() => toggleNotification('emailOrders')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Payments & Earnings"
                  description="Receive important payment and earnings updates."
                  checked={notifications.emailPayments}
                  onChange={() => toggleNotification('emailPayments')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Customer Activity"
                  description="Receive updates about customer account activity."
                  checked={notifications.emailCustomers}
                  onChange={() => toggleNotification('emailCustomers')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Security Alerts"
                  description="Receive alerts about important account security events."
                  checked={notifications.emailSecurity}
                  onChange={() => toggleNotification('emailSecurity')}
                  renderSwitch={renderSwitch}
                />
              </div>

              <div className="settings-divider" />

              <div className="settings-preference-group">
                <h4>Dashboard Notifications</h4>
                <p>Choose which alerts appear inside your admin dashboard.</p>

                <PreferenceRow
                  title="Order Alerts"
                  description="Show new order notifications in the dashboard."
                  checked={notifications.dashboardOrders}
                  onChange={() => toggleNotification('dashboardOrders')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Payment Alerts"
                  description="Show payment and payout notifications."
                  checked={notifications.dashboardPayments}
                  onChange={() => toggleNotification('dashboardPayments')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Messages"
                  description="Show new support and marketplace messages."
                  checked={notifications.dashboardMessages}
                  onChange={() => toggleNotification('dashboardMessages')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Marketing Emails"
                  description="Receive product updates and platform announcements."
                  checked={notifications.marketingEmails}
                  onChange={() => toggleNotification('marketingEmails')}
                  renderSwitch={renderSwitch}
                />
              </div>

              <div className="settings-form-actions">
                <button
                  type="button"
                  className="settings-save-button"
                  onClick={saveNotifications}
                >
                  <Save size={16} /> Save Preferences
                </button>
              </div>

            </section>
          )}

          {/* =====================================
              APPEARANCE TAB
          ===================================== */}

          {activeTab === 'Appearance' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Appearance & Display</h3>
                  <p>Customize how your admin dashboard is displayed.</p>
                </div>
                <Palette size={21} />
              </div>

              <div className="settings-preference-group">
                <h4>Color Theme</h4>
                <p>Choose your preferred dashboard color scheme.</p>

                <div className="settings-choice-grid">
                  {['Light', 'Dark', 'System'].map((theme) => (
                    <button
                      type="button"
                      key={theme}
                      className={`settings-choice-card ${
                        appearance.theme === theme ? 'selected' : ''
                      }`}
                      onClick={() =>
                        setAppearance({ ...appearance, theme })
                      }
                    >
                      <span
                        className={`settings-theme-preview ${theme.toLowerCase()}`}
                      >
                        <i />
                        <i />
                        <i />
                      </span>

                      <strong>{theme}</strong>

                      {appearance.theme === theme && (
                        <CheckCircle size={17} />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-divider" />

              <div className="settings-select-row">
                <div>
                  <strong>Display Density</strong>
                  <p>Control the spacing between dashboard elements.</p>
                </div>

                <select
                  value={appearance.density}
                  onChange={(event) =>
                    setAppearance({
                      ...appearance,
                      density: event.target.value,
                    })
                  }
                >
                  <option>Comfortable</option>
                  <option>Compact</option>
                  <option>Spacious</option>
                </select>
              </div>

              <div className="settings-select-row">
                <div>
                  <strong>Sidebar Display</strong>
                  <p>Choose how the admin navigation sidebar appears.</p>
                </div>

                <select
                  value={appearance.sidebar}
                  onChange={(event) =>
                    setAppearance({
                      ...appearance,
                      sidebar: event.target.value,
                    })
                  }
                >
                  <option>Expanded</option>
                  <option>Collapsed</option>
                </select>
              </div>

              <div className="settings-form-actions">
                <button
                  type="button"
                  className="settings-save-button"
                  onClick={saveAppearance}
                >
                  <Save size={16} /> Save Appearance
                </button>
              </div>

            </section>
          )}

          {/* =====================================
              REGIONAL TAB
          ===================================== */}

          {activeTab === 'Regional' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Language & Regional Preferences</h3>
                  <p>Configure language, timezone, and currency display.</p>
                </div>
                <Globe size={21} />
              </div>

              <div className="settings-form-grid">

                <label>
                  Dashboard Language
                  <select
                    value={regional.language}
                    onChange={(event) =>
                      setRegional({
                        ...regional,
                        language: event.target.value,
                      })
                    }
                  >
                    <option>English</option>
                    <option>Amharic</option>
                    <option>Afaan Oromo</option>
                    <option>Tigrinya</option>
                  </select>
                </label>

                <label>
                  Time Zone
                  <select
                    value={regional.timezone}
                    onChange={(event) =>
                      setRegional({
                        ...regional,
                        timezone: event.target.value,
                      })
                    }
                  >
                    <option value="Africa/Addis_Ababa">
                      East Africa Time (Addis Ababa)
                    </option>
                    <option value="UTC">UTC</option>
                    <option value="Europe/London">London</option>
                    <option value="America/New_York">New York</option>
                  </select>
                </label>

                <label>
                  Display Currency
                  <select
                    value={regional.currency}
                    onChange={(event) =>
                      setRegional({
                        ...regional,
                        currency: event.target.value,
                      })
                    }
                  >
                    <option value="ETB">ETB - Ethiopian Birr</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </label>

                <label>
                  Date Format
                  <select
                    value={regional.dateFormat}
                    onChange={(event) =>
                      setRegional({
                        ...regional,
                        dateFormat: event.target.value,
                      })
                    }
                  >
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </label>

              </div>

              <div className="settings-regional-note">
                <Globe size={18} />
                <span>
                  Regional preferences affect display formatting after they
                  are connected to the application configuration.
                </span>
              </div>

              <div className="settings-form-actions">
                <button
                  type="button"
                  className="settings-save-button"
                  onClick={saveRegional}
                >
                  <Save size={16} /> Save Regional Settings
                </button>
              </div>

            </section>
          )}

          {/* =====================================
              SESSIONS TAB
          ===================================== */}

          {activeTab === 'Sessions' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Active Sessions</h3>
                  <p>Review devices that have accessed this account.</p>
                </div>
                <Monitor size={21} />
              </div>

              <div className="settings-session-warning">
                <ShieldCheck size={20} />
                <span>
                  Demo session records only. Real session tracking requires
                  backend authentication.
                </span>
              </div>

              <div className="settings-session-list">

                {sessions.map((session) => (
                  <div
                    className="settings-session-item"
                    key={session.id}
                  >
                    <div className="settings-session-icon">
                      {session.device.includes('Android') ? (
                        <Smartphone size={22} />
                      ) : (
                        <Laptop size={22} />
                      )}
                    </div>

                    <div className="settings-session-info">
                      <strong>
                        {session.device}

                        {session.current && (
                          <span className="settings-current-badge">
                            Current
                          </span>
                        )}
                      </strong>

                      <span>
                        {session.browser} · {session.location}
                      </span>

                      <small>{session.lastActive}</small>
                    </div>

                    {!session.current && (
                      <button
                        type="button"
                        className="settings-session-remove"
                        onClick={() => terminateSession(session.id)}
                      >
                        <LogOut size={15} /> Sign Out
                      </button>
                    )}
                  </div>
                ))}

                {sessions.length === 0 && (
                  <p className="settings-empty">
                    No active demo sessions.
                  </p>
                )}

              </div>

              {sessions.some((session) => !session.current) && (
                <button
                  type="button"
                  className="settings-danger-button"
                  onClick={terminateOtherSessions}
                >
                  <LogOut size={16} /> Sign Out Other Devices
                </button>
              )}

            </section>
          )}

          {/* =====================================
              PRIVACY TAB
          ===================================== */}

          {activeTab === 'Privacy' && (
            <section className="settings-panel">

              <div className="settings-section-heading">
                <div>
                  <h3>Privacy Preferences</h3>
                  <p>
                    Manage how your administrator account information is used.
                  </p>
                </div>
                <ShieldCheck size={21} />
              </div>

              <div className="settings-preference-group">

                <PreferenceRow
                  title="Profile Visibility"
                  description="Allow your administrator profile to be visible to authorized staff."
                  checked={privacy.profileVisibility}
                  onChange={() => togglePrivacy('profileVisibility')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Activity Status"
                  description="Show your online or active status to authorized administrators."
                  checked={privacy.activityStatus}
                  onChange={() => togglePrivacy('activityStatus')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Login Alerts"
                  description="Receive an alert when your account signs in from a new device."
                  checked={privacy.loginAlerts}
                  onChange={() => togglePrivacy('loginAlerts')}
                  renderSwitch={renderSwitch}
                />

                <PreferenceRow
                  title="Remember Trusted Device"
                  description="Allow this device to be remembered after successful verification."
                  checked={privacy.rememberDevice}
                  onChange={() => togglePrivacy('rememberDevice')}
                  renderSwitch={renderSwitch}
                />

              </div>

              <div className="settings-divider" />

              <div className="settings-privacy-note">
                <ShieldCheck size={20} />

                <div>
                  <strong>Administrator privacy</strong>
                  <p>
                    These preferences are local demonstrations. Actual access
                    to personal information must be controlled by backend
                    authorization rules.
                  </p>
                </div>
              </div>

              <div className="settings-form-actions">
                <button
                  type="button"
                  className="settings-save-button"
                  onClick={savePrivacy}
                >
                  <Save size={16} /> Save Privacy Settings
                </button>
              </div>

            </section>
          )}

        </main>
      </div>
    </div>
  )
}

/* =========================================
   REUSABLE PREFERENCE ROW
========================================= */

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
  renderSwitch,
}: {
  title: string
  description: string
  checked: boolean
  onChange: () => void
  renderSwitch: (
    checked: boolean,
    onChange: () => void,
    label: string
  ) => ReactNode
}) {
  return (
    <div className="settings-option-row">
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      {renderSwitch(checked, onChange, title)}
    </div>
  )
}

export default AdminSettings
