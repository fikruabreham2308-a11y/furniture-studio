
import { useState } from 'react'
import {
  User,
  Shield,
  Bell,
  Palette,
  Lock,
  Mail,
  Smartphone,
  Moon,
  Sun,
  Eye,
  EyeOff,
  Save,
  CheckCircle,
  AlertCircle,
  Globe,
  Monitor,
  KeyRound,
  Settings as SettingsIcon,
} from 'lucide-react'
import './EmployeeSettings.css'

type SettingsTab =
  | 'Account'
  | 'Security'
  | 'Notifications'
  | 'Appearance'
  | 'Privacy'

function EmployeeSettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('Account')

  const [account, setAccount] = useState({
    fullName: 'Abebe Kebede',
    email: 'abebe.kebede@furniturestudio.com',
    phone: '+251 911 234 567',
    language: 'English',
    timezone: 'Africa/Addis_Ababa',
  })

  const [notifications, setNotifications] = useState({
    email: true,
    dashboard: true,
    orderUpdates: true,
    taskAssignments: true,
    attendanceReminders: false,
    announcements: true,
  })

  const [appearance, setAppearance] = useState('Light')

  const [privacy, setPrivacy] = useState({
    showEmail: false,
    showPhone: false,
    activityStatus: true,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const tabs: {
    label: SettingsTab
    icon: typeof User
  }[] = [
    { label: 'Account', icon: User },
    { label: 'Security', icon: Shield },
    { label: 'Notifications', icon: Bell },
    { label: 'Appearance', icon: Palette },
    { label: 'Privacy', icon: Lock },
  ]

  const handleSave = () => {
    setMessage('Your settings have been saved successfully.')
    setTimeout(() => setMessage(''), 3000)
  }

  const updateNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const updatePrivacy = (key: keyof typeof privacy) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const renderAccountSettings = () => (
    <div className="employee-settings-panel-content">
      <div className="employee-settings-panel-heading">
        <h3>Account Information</h3>
        <p>Manage your personal information and account preferences.</p>
      </div>

      <div className="employee-settings-form-grid">
        <div className="employee-settings-field">
          <label>Full Name</label>
          <div className="employee-settings-input-wrapper">
            <User size={17} />
            <input
              type="text"
              value={account.fullName}
              onChange={e => setAccount({
                ...account,
                fullName: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="employee-settings-field">
          <label>Email Address</label>
          <div className="employee-settings-input-wrapper">
            <Mail size={17} />
            <input
              type="email"
              value={account.email}
              onChange={e => setAccount({
                ...account,
                email: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="employee-settings-field">
          <label>Phone Number</label>
          <div className="employee-settings-input-wrapper">
            <Smartphone size={17} />
            <input
              type="tel"
              value={account.phone}
              onChange={e => setAccount({
                ...account,
                phone: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="employee-settings-field">
          <label>Language</label>
          <div className="employee-settings-input-wrapper">
            <Globe size={17} />
            <select
              value={account.language}
              onChange={e => setAccount({
                ...account,
                language: e.target.value,
              })}
            >
              <option value="English">English</option>
              <option value="Amharic">Amharic</option>
            </select>
          </div>
        </div>

        <div className="employee-settings-field full-width">
          <label>Timezone</label>
          <div className="employee-settings-input-wrapper">
            <Globe size={17} />
            <select
              value={account.timezone}
              onChange={e => setAccount({
                ...account,
                timezone: e.target.value,
              })}
            >
              <option value="Africa/Addis_Ababa">
                Africa / Addis Ababa (EAT)
              </option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )

  const renderSecuritySettings = () => (
    <div className="employee-settings-panel-content">
      <div className="employee-settings-panel-heading">
        <h3>Security Settings</h3>
        <p>Keep your employee account secure.</p>
      </div>

      <div className="employee-settings-security-notice">
        <Shield size={22} />
        <div>
          <strong>Protect your account</strong>
          <p>Use a strong password and never share your login credentials.</p>
        </div>
      </div>

      <div className="employee-settings-field">
        <label>Current Password</label>
        <div className="employee-settings-input-wrapper">
          <KeyRound size={17} />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter current password"
          />
          <button
            type="button"
            className="employee-settings-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      <div className="employee-settings-security-actions">
        <div>
          <Lock size={19} />
          <div>
            <strong>Change Password</strong>
            <p>Update your password regularly.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => alert('Password update will be connected to Firebase Authentication later.')}
        >
          Change Password
        </button>
      </div>

      <div className="employee-settings-security-actions">
        <div>
          <Shield size={19} />
          <div>
            <strong>Two-Factor Authentication</strong>
            <p>Additional account protection.</p>
          </div>
        </div>

        <span className="employee-settings-coming-soon">Coming Soon</span>
      </div>
    </div>
  )

  const renderNotificationSettings = () => (
    <div className="employee-settings-panel-content">
      <div className="employee-settings-panel-heading">
        <h3>Notification Preferences</h3>
        <p>Choose which updates you want to receive.</p>
      </div>

      <div className="employee-settings-option-list">
        {[
          {
            key: 'email' as const,
            title: 'Email Notifications',
            description: 'Receive important updates through email.',
          },
          {
            key: 'dashboard' as const,
            title: 'Dashboard Notifications',
            description: 'Show notifications inside your dashboard.',
          },
          {
            key: 'orderUpdates' as const,
            title: 'Order Updates',
            description: 'Get notified about new and updated orders.',
          },
          {
            key: 'taskAssignments' as const,
            title: 'Task Assignments',
            description: 'Receive notifications when tasks are assigned.',
          },
          {
            key: 'attendanceReminders' as const,
            title: 'Attendance Reminders',
            description: 'Receive reminders about your attendance.',
          },
          {
            key: 'announcements' as const,
            title: 'Company Announcements',
            description: 'Stay informed about company announcements.',
          },
        ].map(item => (
          <div className="employee-settings-option" key={item.key}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={notifications[item.key]}
              className={`employee-settings-switch ${notifications[item.key] ? 'active' : ''}`}
              onClick={() => updateNotification(item.key)}
              aria-label={`Toggle ${item.title}`}
            >
              <span />
            </button>
          </div>
        ))}
      </div>
    </div>
  )

  const renderAppearanceSettings = () => (
    <div className="employee-settings-panel-content">
      <div className="employee-settings-panel-heading">
        <h3>Appearance Settings</h3>
        <p>Choose your preferred dashboard appearance.</p>
      </div>

      <div className="employee-settings-theme-options">
        <button
          type="button"
          className={`employee-settings-theme-card ${appearance === 'Light' ? 'selected' : ''}`}
          onClick={() => setAppearance('Light')}
        >
          <div className="employee-settings-theme-preview light-preview">
            <Sun size={25} />
            <div />
            <div />
            <div />
          </div>

          <div className="employee-settings-theme-label">
            <span>
              <Sun size={17} />
              Light Mode
            </span>
            {appearance === 'Light' && <CheckCircle size={17} />}
          </div>
        </button>

        <button
          type="button"
          className={`employee-settings-theme-card ${appearance === 'Dark' ? 'selected' : ''}`}
          onClick={() => setAppearance('Dark')}
        >
          <div className="employee-settings-theme-preview dark-preview">
            <Moon size={25} />
            <div />
            <div />
            <div />
          </div>

          <div className="employee-settings-theme-label">
            <span>
              <Moon size={17} />
              Dark Mode
            </span>
            {appearance === 'Dark' && <CheckCircle size={17} />}
          </div>
        </button>
      </div>

      <div className="employee-settings-appearance-note">
        <Monitor size={18} />
        <p>
          Your appearance preference is currently stored in this page's local
          state. We will connect it to the dashboard theme later.
        </p>
      </div>
    </div>
  )

  const renderPrivacySettings = () => (
    <div className="employee-settings-panel-content">
      <div className="employee-settings-panel-heading">
        <h3>Privacy Settings</h3>
        <p>Control the visibility of your employee information.</p>
      </div>

      <div className="employee-settings-option-list">
        {[
          {
            key: 'showEmail' as const,
            title: 'Show Email Address',
            description: 'Allow your email address to appear on your employee profile.',
          },
          {
            key: 'showPhone' as const,
            title: 'Show Phone Number',
            description: 'Allow your phone number to appear on your employee profile.',
          },
          {
            key: 'activityStatus' as const,
            title: 'Activity Status',
            description: 'Allow other authorized users to see your activity status.',
          },
        ].map(item => (
          <div className="employee-settings-option" key={item.key}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={privacy[item.key]}
              className={`employee-settings-switch ${privacy[item.key] ? 'active' : ''}`}
              onClick={() => updatePrivacy(item.key)}
              aria-label={`Toggle ${item.title}`}
            >
              <span />
            </button>
          </div>
        ))}
      </div>
    </div>
  )

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'Account':
        return renderAccountSettings()
      case 'Security':
        return renderSecuritySettings()
      case 'Notifications':
        return renderNotificationSettings()
      case 'Appearance':
        return renderAppearanceSettings()
      case 'Privacy':
        return renderPrivacySettings()
      default:
        return renderAccountSettings()
    }
  }

  return (
    <section className="employee-settings-section">

      {/* PAGE HEADING */}
      <div className="employee-settings-heading">
        <div>
          <span className="employee-settings-eyebrow">PREFERENCES & CONTROL</span>
          <h2>Settings</h2>
          <p>Manage your account, security, notifications, and preferences.</p>
        </div>

        <div className="employee-settings-heading-icon">
          <SettingsIcon size={23} />
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="employee-settings-success-message">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* SETTINGS LAYOUT */}
      <div className="employee-settings-layout">

        {/* SETTINGS SIDEBAR */}
        <aside className="employee-settings-navigation">
          <div className="employee-settings-navigation-title">
            <span>GENERAL SETTINGS</span>
          </div>

          {tabs.map(tab => {
            const Icon = tab.icon

            return (
              <button
                type="button"
                key={tab.label}
                className={`employee-settings-nav-item ${activeTab === tab.label ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.label)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            )
          })}

          <div className="employee-settings-sidebar-note">
            <Shield size={19} />
            <strong>Your account matters</strong>
            <p>Keep your information accurate and your account secure.</p>
          </div>
        </aside>

        {/* SETTINGS CONTENT */}
        <div className="employee-settings-main">
          {renderActivePanel()}

          <div className="employee-settings-footer">
            <div>
              <AlertCircle size={16} />
              <span>Remember to save your changes.</span>
            </div>

            <button
              type="button"
              className="employee-settings-save-btn"
              onClick={handleSave}
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}

export default EmployeeSettings
