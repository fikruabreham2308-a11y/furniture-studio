
import { useState } from 'react'
import {
  Settings,
  UserRound,
  Bell,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Globe,
  Mail,
  MessageSquare,
  Smartphone,
  Volume2,
  MapPin,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  KeyRound,
  LogOut,
  Monitor,
} from 'lucide-react'

import './DeliverySettings.css'

type SettingsTab =
  | 'Account'
  | 'Notifications'
  | 'Appearance'
  | 'Language'
  | 'Security'
  | 'Privacy'

interface NotificationSettings {
  email: boolean
  sms: boolean
  push: boolean
  deliveryAssignments: boolean
  pickupRequests: boolean
  customerMessages: boolean
  paymentUpdates: boolean
  dailySummary: boolean
}

interface PrivacySettings {
  showProfile: boolean
  shareLocation: boolean
  allowCustomerCalls: boolean
}

interface DeliverySettingsData {
  language: string
  theme: 'light' | 'dark' | 'system'
  soundEnabled: boolean
  compactMode: boolean
  notifications: NotificationSettings
  privacy: PrivacySettings
}

const initialSettings: DeliverySettingsData = {
  language: 'English',
  theme: 'light',
  soundEnabled: true,
  compactMode: false,

  notifications: {
    email: true,
    sms: true,
    push: true,
    deliveryAssignments: true,
    pickupRequests: true,
    customerMessages: true,
    paymentUpdates: true,
    dailySummary: false,
  },

  privacy: {
    showProfile: false,
    shareLocation: false,
    allowCustomerCalls: true,
  },
}

function DeliverySettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('Account')

  const [settings, setSettings] =
    useState<DeliverySettingsData>(initialSettings)

  const [savedSettings, setSavedSettings] =
    useState<DeliverySettingsData>(initialSettings)

  const [saveMessage, setSaveMessage] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const tabs: {
    label: SettingsTab
    icon: typeof UserRound
    description: string
  }[] = [
    {
      label: 'Account',
      icon: UserRound,
      description: 'Manage your account preferences.',
    },
    {
      label: 'Notifications',
      icon: Bell,
      description: 'Control how you receive updates.',
    },
    {
      label: 'Appearance',
      icon: Sun,
      description: 'Customize your dashboard appearance.',
    },
    {
      label: 'Language',
      icon: Globe,
      description: 'Choose your preferred language.',
    },
    {
      label: 'Security',
      icon: ShieldCheck,
      description: 'Manage password and account security.',
    },
    {
      label: 'Privacy',
      icon: Lock,
      description: 'Control your personal information.',
    },
  ]

  const updateNotification = (
    field: keyof NotificationSettings,
    value: boolean,
  ) => {
    setSettings((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [field]: value,
      },
    }))
  }

  const updatePrivacy = (
    field: keyof PrivacySettings,
    value: boolean,
  ) => {
    setSettings((previous) => ({
      ...previous,
      privacy: {
        ...previous.privacy,
        [field]: value,
      },
    }))
  }

  const handleSaveSettings = () => {
    setSavedSettings(settings)
    setSaveMessage('Your settings have been saved for this session.')

    window.setTimeout(() => {
      setSaveMessage('')
    }, 3500)
  }

  const handleResetSettings = () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset your settings to the default values?',
    )

    if (!confirmed) return

    setSettings(initialSettings)
    setSavedSettings(initialSettings)
    setSaveMessage('Your settings have been reset.')

    window.setTimeout(() => {
      setSaveMessage('')
    }, 3500)
  }

  const handleCancelChanges = () => {
    setSettings(savedSettings)
    setSaveMessage('')
  }

  const handlePasswordChange = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (newPassword.length < 8) {
      setPasswordError('Your new password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setPasswordMessage(
      'Password validation passed. Connect Firebase Authentication to update your real password.',
    )

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const renderToggle = (
    checked: boolean,
    onChange: (value: boolean) => void,
    label: string,
    description: string,
  ) => (
    <div className="delivery-setting-toggle-row">
      <div className="delivery-setting-toggle-text">
        <strong>{label}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`delivery-setting-switch ${checked ? 'active' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )

  return (
    <section className="delivery-settings-section">

      {/* PAGE HEADER */}
      <div className="delivery-settings-header">

        <div className="delivery-settings-heading">
          <div className="delivery-settings-heading-icon">
            <Settings size={23} />
          </div>

          <div>
            <h2>Settings</h2>
            <p>
              Manage your delivery account preferences and security.
            </p>
          </div>
        </div>

        <div className="delivery-settings-header-actions">
          <button
            type="button"
            className="delivery-settings-reset-btn"
            onClick={handleResetSettings}
          >
            <RotateCcw size={15} />
            Reset
          </button>

          <button
            type="button"
            className="delivery-settings-save-btn"
            onClick={handleSaveSettings}
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>

      </div>

      {/* SUCCESS MESSAGE */}
      {saveMessage && (
        <div className="delivery-settings-success">
          <CheckCircle2 size={18} />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* SETTINGS LAYOUT */}
      <div className="delivery-settings-layout">

        {/* SIDEBAR TABS */}
        <aside className="delivery-settings-sidebar">

          <div className="delivery-settings-sidebar-heading">
            <span>SETTINGS MENU</span>
          </div>

          <nav className="delivery-settings-tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon

              return (
                <button
                  key={tab.label}
                  type="button"
                  className={`delivery-settings-tab ${
                    activeTab === tab.label ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab(tab.label)}
                >
                  <Icon size={18} />

                  <span>{tab.label}</span>

                  <ChevronRight size={15} className="tab-arrow" />
                </button>
              )
            })}
          </nav>

          <div className="delivery-settings-help-card">
            <div className="delivery-settings-help-icon">
              <ShieldCheck size={20} />
            </div>

            <strong>Need Assistance?</strong>

            <p>
              Contact your administrator if you need help with account
              settings or security.
            </p>
          </div>

        </aside>

        {/* SETTINGS CONTENT */}
        <div className="delivery-settings-content">

          {/* ACCOUNT SETTINGS */}
          {activeTab === 'Account' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Account Preferences</h3>
                  <p>Manage your basic account experience.</p>
                </div>

                <UserRound size={21} />
              </div>

              <div className="delivery-settings-info-card">
                <div className="delivery-settings-info-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <strong>Delivery Personnel Account</strong>
                  <p>
                    Your account is managed by Furniture Studio
                    administration.
                  </p>
                </div>
              </div>

              <div className="delivery-settings-option-group">

                {renderToggle(
                  settings.soundEnabled,
                  (value) =>
                    setSettings((previous) => ({
                      ...previous,
                      soundEnabled: value,
                    })),
                  'Interface Sounds',
                  'Enable sound effects for dashboard interactions.',
                )}

                {renderToggle(
                  settings.compactMode,
                  (value) =>
                    setSettings((previous) => ({
                      ...previous,
                      compactMode: value,
                    })),
                  'Compact Layout',
                  'Use a more compact layout for dashboard content.',
                )}

              </div>

              <div className="delivery-settings-account-note">
                <AlertCircle size={17} />

                <p>
                  Your email address, employee ID and account role are
                  managed through your registered account.
                </p>
              </div>

            </div>
          )}

          {/* NOTIFICATION SETTINGS */}
          {activeTab === 'Notifications' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Notification Preferences</h3>
                  <p>Choose how you receive delivery updates.</p>
                </div>

                <Bell size={21} />
              </div>

              <div className="delivery-settings-subheading">
                <h4>Notification Channels</h4>
                <p>Choose your preferred notification methods.</p>
              </div>

              <div className="delivery-settings-option-group">

                {renderToggle(
                  settings.notifications.email,
                  (value) => updateNotification('email', value),
                  'Email Notifications',
                  'Receive important updates through email.',
                )}

                {renderToggle(
                  settings.notifications.sms,
                  (value) => updateNotification('sms', value),
                  'SMS Notifications',
                  'Receive important updates through text messages.',
                )}

                {renderToggle(
                  settings.notifications.push,
                  (value) => updateNotification('push', value),
                  'Push Notifications',
                  'Receive notifications from the delivery dashboard.',
                )}

              </div>

              <div className="delivery-settings-subheading">
                <h4>Delivery Activities</h4>
                <p>Select the activities you want to receive updates about.</p>
              </div>

              <div className="delivery-settings-option-group">

                {renderToggle(
                  settings.notifications.deliveryAssignments,
                  (value) =>
                    updateNotification('deliveryAssignments', value),
                  'New Delivery Assignments',
                  'Get notified when a delivery is assigned to you.',
                )}

                {renderToggle(
                  settings.notifications.pickupRequests,
                  (value) =>
                    updateNotification('pickupRequests', value),
                  'Pickup Requests',
                  'Receive updates about seller pickup requests.',
                )}

                {renderToggle(
                  settings.notifications.customerMessages,
                  (value) =>
                    updateNotification('customerMessages', value),
                  'Customer Updates',
                  'Get notified about customer messages and instructions.',
                )}

                {renderToggle(
                  settings.notifications.paymentUpdates,
                  (value) =>
                    updateNotification('paymentUpdates', value),
                  'Payment Updates',
                  'Receive updates about delivery fees and earnings.',
                )}

                {renderToggle(
                  settings.notifications.dailySummary,
                  (value) => updateNotification('dailySummary', value),
                  'Daily Summary',
                  'Receive a summary of your daily delivery activities.',
                )}

              </div>

            </div>
          )}

          {/* APPEARANCE SETTINGS */}
          {activeTab === 'Appearance' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Appearance Settings</h3>
                  <p>Customize the look of your dashboard.</p>
                </div>

                <Monitor size={21} />
              </div>

              <div className="delivery-settings-subheading">
                <h4>Dashboard Theme</h4>
                <p>Select the appearance you prefer.</p>
              </div>

              <div className="delivery-settings-theme-options">

                <button
                  type="button"
                  className={`delivery-settings-theme-card ${
                    settings.theme === 'light' ? 'selected' : ''
                  }`}
                  onClick={() =>
                    setSettings((previous) => ({
                      ...previous,
                      theme: 'light',
                    }))
                  }
                >
                  <div className="delivery-settings-theme-preview light-preview">
                    <div />
                    <span />
                    <span />
                  </div>

                  <div className="delivery-settings-theme-label">
                    <Sun size={17} />
                    <strong>Light Mode</strong>
                  </div>

                  {settings.theme === 'light' && (
                    <CheckCircle2 size={17} className="theme-check" />
                  )}
                </button>

                <button
                  type="button"
                  className={`delivery-settings-theme-card ${
                    settings.theme === 'dark' ? 'selected' : ''
                  }`}
                  onClick={() =>
                    setSettings((previous) => ({
                      ...previous,
                      theme: 'dark',
                    }))
                  }
                >
                  <div className="delivery-settings-theme-preview dark-preview">
                    <div />
                    <span />
                    <span />
                  </div>

                  <div className="delivery-settings-theme-label">
                    <Moon size={17} />
                    <strong>Dark Mode</strong>
                  </div>

                  {settings.theme === 'dark' && (
                    <CheckCircle2 size={17} className="theme-check" />
                  )}
                </button>

                <button
                  type="button"
                  className={`delivery-settings-theme-card ${
                    settings.theme === 'system' ? 'selected' : ''
                  }`}
                  onClick={() =>
                    setSettings((previous) => ({
                      ...previous,
                      theme: 'system',
                    }))
                  }
                >
                  <div className="delivery-settings-theme-preview system-preview">
                    <div />
                    <span />
                    <span />
                  </div>

                  <div className="delivery-settings-theme-label">
                    <Monitor size={17} />
                    <strong>System Default</strong>
                  </div>

                  {settings.theme === 'system' && (
                    <CheckCircle2 size={17} className="theme-check" />
                  )}
                </button>

              </div>

              <div className="delivery-settings-appearance-note">
                <AlertCircle size={17} />
                <p>
                  Your dashboard theme is currently controlled by the
                  header theme switch. The selected preference will be
                  connected to it during integration.
                </p>
              </div>

            </div>
          )}

          {/* LANGUAGE SETTINGS */}
          {activeTab === 'Language' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Language & Region</h3>
                  <p>Choose your preferred dashboard language.</p>
                </div>

                <Globe size={21} />
              </div>

              <div className="delivery-settings-language-card">

                <div className="delivery-settings-language-icon">
                  <Globe size={22} />
                </div>

                <div>
                  <strong>Dashboard Language</strong>
                  <p>Select the language used throughout your dashboard.</p>
                </div>

              </div>

              <div className="delivery-settings-language-select">
                <label htmlFor="delivery-language">
                  Preferred Language
                </label>

                <select
                  id="delivery-language"
                  value={settings.language}
                  onChange={(event) =>
                    setSettings((previous) => ({
                      ...previous,
                      language: event.target.value,
                    }))
                  }
                >
                  <option value="English">English</option>
                  <option value="Amharic">አማርኛ (Amharic)</option>
                  <option value="Oromo">Afaan Oromoo</option>
                  <option value="Tigrinya">ትግርኛ (Tigrinya)</option>
                </select>
              </div>

              <div className="delivery-settings-language-note">
                <AlertCircle size={17} />
                <p>
                  Language selection is currently a saved preference only.
                  Full translation will be connected when multilingual
                  support is implemented.
                </p>
              </div>

            </div>
          )}

          {/* SECURITY SETTINGS */}
          {activeTab === 'Security' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Security Settings</h3>
                  <p>Protect your delivery account.</p>
                </div>

                <ShieldCheck size={21} />
              </div>

              <div className="delivery-settings-security-banner">
                <div>
                  <ShieldCheck size={24} />
                </div>

                <section>
                  <strong>Keep Your Account Secure</strong>
                  <p>
                    Use a strong password and never share your login
                    information with another person.
                  </p>
                </section>
              </div>

              <div className="delivery-settings-subheading">
                <h4>Change Password</h4>
                <p>Update the password associated with your account.</p>
              </div>

              <form
                className="delivery-settings-password-form"
                onSubmit={handlePasswordChange}
              >

                <div className="delivery-settings-password-field">
                  <label htmlFor="delivery-current-password">
                    Current Password
                  </label>

                  <div>
                    <Lock size={16} />

                    <input
                      id="delivery-current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(event) =>
                        setCurrentPassword(event.target.value)
                      }
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showCurrentPassword
                          ? 'Hide current password'
                          : 'Show current password'
                      }
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                    >
                      {showCurrentPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="delivery-settings-password-field">
                  <label htmlFor="delivery-new-password">
                    New Password
                  </label>

                  <div>
                    <KeyRound size={16} />

                    <input
                      id="delivery-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(event) =>
                        setNewPassword(event.target.value)
                      }
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showNewPassword
                          ? 'Hide new password'
                          : 'Show new password'
                      }
                      onClick={() =>
                        setShowNewPassword(!showNewPassword)
                      }
                    >
                      {showNewPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>
                  </div>

                  <small>Password must contain at least 8 characters.</small>
                </div>

                <div className="delivery-settings-password-field">
                  <label htmlFor="delivery-confirm-password">
                    Confirm New Password
                  </label>

                  <div>
                    <KeyRound size={16} />

                    <input
                      id="delivery-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirmation password'
                          : 'Show confirmation password'
                      }
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <div className="delivery-settings-error">
                    <AlertCircle size={16} />
                    {passwordError}
                  </div>
                )}

                {passwordMessage && (
                  <div className="delivery-settings-success">
                    <CheckCircle2 size={16} />
                    {passwordMessage}
                  </div>
                )}

                <button
                  type="submit"
                  className="delivery-settings-password-btn"
                >
                  <Lock size={15} />
                  Validate Password Change
                </button>

              </form>

              <div className="delivery-settings-security-footer">
                <Lock size={16} />
                <p>
                  Actual password changes must be processed through
                  Firebase Authentication.
                </p>
              </div>

            </div>
          )}

          {/* PRIVACY SETTINGS */}
          {activeTab === 'Privacy' && (
            <div className="delivery-settings-panel">

              <div className="delivery-settings-panel-header">
                <div>
                  <h3>Privacy Settings</h3>
                  <p>Manage how your information is shared.</p>
                </div>

                <Lock size={21} />
              </div>

              <div className="delivery-settings-privacy-banner">
                <ShieldCheck size={23} />

                <div>
                  <strong>Your Privacy Matters</strong>
                  <p>
                    Your information should only be shared when required
                    for authorized delivery operations.
                  </p>
                </div>
              </div>

              <div className="delivery-settings-option-group">

                {renderToggle(
                  settings.privacy.showProfile,
                  (value) => updatePrivacy('showProfile', value),
                  'Profile Visibility',
                  'Allow authorized users to view your delivery profile.',
                )}

                {renderToggle(
                  settings.privacy.shareLocation,
                  (value) => updatePrivacy('shareLocation', value),
                  'Location Sharing',
                  'Allow location sharing during active delivery assignments.',
                )}

                {renderToggle(
                  settings.privacy.allowCustomerCalls,
                  (value) => updatePrivacy('allowCustomerCalls', value),
                  'Customer Contact',
                  'Allow customers to contact you for assigned deliveries.',
                )}

              </div>

              <div className="delivery-settings-privacy-note">
                <MapPin size={17} />
                <p>
                  Location sharing is a preference only. Actual GPS tracking
                  will require location permission and a connected tracking
                  service.
                </p>
              </div>

            </div>
          )}

          {/* PANEL FOOTER */}
          <div className="delivery-settings-panel-footer">

            <div>
              <span>Last settings update</span>
              <strong>Current session</strong>
            </div>

            <button
              type="button"
              className="delivery-settings-cancel-btn"
              onClick={handleCancelChanges}
            >
              <RotateCcw size={15} />
              Discard Changes
            </button>

          </div>

        </div>

      </div>

      {/* SECURITY FOOTER */}
      <div className="delivery-settings-bottom-note">
        <ShieldCheck size={17} />
        <span>
          Furniture Studio protects delivery personnel account information.
          Contact Super Admin for account-level changes.
        </span>
      </div>

    </section>
  )
}

export default DeliverySettings
