
import { useEffect, useState, type FormEvent } from 'react'

import {
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Truck,
  Bike,
  Car,
  Contact,
  BriefcaseBusiness,
  Clock,
  Edit3,
  Save,
  X,
  CheckCircle2,
  BadgeCheck,
  Hash,
  Building2,
  AlertCircle,
} from 'lucide-react'

import './DeliveryProfile.css'

interface DeliveryProfileData {
  fullName: string
  employeeId: string
  email: string
  phone: string
  address: string
  region: string
  city: string
  subCity: string
  joinedDate: string
  employmentType: string
  accountStatus: string
  vehicleType: string
  vehicleRegistration: string
  vehicleModel: string
  emergencyName: string
  emergencyPhone: string
  emergencyRelationship: string
}

// =====================================
// EMPTY PROFILE
// =====================================

const emptyProfile: DeliveryProfileData = {
  fullName: '',
  employeeId: '',
  email: '',
  phone: '',
  address: '',
  region: '',
  city: '',
  subCity: '',
  joinedDate: 'Not available',
  employmentType: 'Not assigned',
  accountStatus: 'Unknown',
  vehicleType: '',
  vehicleRegistration: '',
  vehicleModel: '',
  emergencyName: '',
  emergencyPhone: '',
  emergencyRelationship: '',
}

// =====================================
// SAFE FIRESTORE VALUE CONVERSION
// =====================================

const getText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value)
}

// =====================================
// FORMAT FIRESTORE JOINED DATE
// =====================================

const formatJoinedDate = (value: unknown): string => {
  if (!value) {
    return 'Not available'
  }

  let date: Date

  if (value instanceof Date) {
    date = value
  } else if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    date = value.toDate()
  } else if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    date = new Date(value)
  } else {
    return 'Not available'
  }

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// =====================================
// FORMAT ACCOUNT STATUS
// =====================================

const formatStatus = (value: unknown): string => {
  const status = getText(value)

  if (!status) {
    return 'Unknown'
  }

  return status.charAt(0).toUpperCase() + status.slice(1)
}

// =====================================
// DELIVERY PROFILE COMPONENT
// =====================================

function DeliveryProfile() {
  const {
    firebaseUser,
    profile: authProfile,
    refreshProfile,
  } = useAuth()

  const [profile, setProfile] =
    useState<DeliveryProfileData>(emptyProfile)

  const [formData, setFormData] =
    useState<DeliveryProfileData>(emptyProfile)

  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  // =====================================
  // LOAD PROFILE FROM AUTH CONTEXT
  // =====================================

  useEffect(() => {
    if (!authProfile) {
      return
    }

    const data = authProfile as unknown as Record<string, unknown>

    const loadedProfile: DeliveryProfileData = {
      fullName:
        getText(data.fullName) ||
        firebaseUser?.displayName ||
        '',

      employeeId: getText(data.employeeId),

      email:
        firebaseUser?.email ||
        authProfile.email ||
        '',

      phone: getText(data.phone),

      address: getText(data.address),

      region: getText(data.region),

      city: getText(data.city),

      subCity: getText(data.subCity),

      joinedDate: formatJoinedDate(data.createdAt),

      employmentType:
        getText(data.employmentType) || 'Not assigned',

      accountStatus: formatStatus(data.status),

      vehicleType: getText(data.vehicleType),

      vehicleRegistration: getText(data.vehicleRegistration),

      vehicleModel: getText(data.vehicleModel),

      emergencyName: getText(data.emergencyName),

      emergencyPhone: getText(data.emergencyPhone),

      emergencyRelationship: getText(data.emergencyRelationship),
    }

    setProfile(loadedProfile)

    if (!isEditing) {
      setFormData(loadedProfile)
    }
  }, [authProfile, firebaseUser, isEditing])

  // =====================================
  // UPDATE FORM FIELDS
  // =====================================

  const updateField = (
    field: keyof DeliveryProfileData,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // =====================================
  // GET PROFILE INITIALS
  // =====================================

  const getInitials = (name: string) => {
    if (!name.trim()) {
      return 'DP'
    }

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('')
  }

  // =====================================
  // EDIT PROFILE
  // =====================================

  const handleEdit = () => {
    setFormData(profile)
    setSaveMessage('')
    setSaveError('')
    setIsEditing(true)
  }

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancel = () => {
    setFormData(profile)
    setIsEditing(false)
    setSaveMessage('')
    setSaveError('')
  }

  // =====================================
  // SAVE PROFILE TO FIRESTORE
  // =====================================

  const handleSave = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (!firebaseUser || !authProfile) {
      setSaveError(
        'Please sign in again before saving your profile.',
      )
      return
    }

    if (authProfile.role !== 'delivery') {
      setSaveError(
        'Only delivery personnel can update this profile.',
      )
      return
    }

    setIsSaving(true)
    setSaveMessage('')
    setSaveError('')

    try {
      const userRef = doc(db, 'users', firebaseUser.uid)

      await updateDoc(userRef, {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),

        address: formData.address.trim(),
        region: formData.region.trim(),
        city: formData.city.trim(),
        subCity: formData.subCity.trim(),

        vehicleType: formData.vehicleType,
        vehicleRegistration:
          formData.vehicleRegistration.trim(),
        vehicleModel: formData.vehicleModel.trim(),

        emergencyName: formData.emergencyName.trim(),
        emergencyPhone: formData.emergencyPhone.trim(),
        emergencyRelationship:
          formData.emergencyRelationship.trim(),

        updatedAt: serverTimestamp(),
      })

      // Refresh the user's Firestore profile.
      await refreshProfile()

      setIsEditing(false)

      setSaveMessage(
        'Your profile has been successfully saved to Firebase.',
      )
    } catch (error) {
      console.error(
        'Failed to save delivery profile:',
        error,
      )

      setSaveError(
        'Unable to save your profile. Please check your connection and try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  // =====================================
  // RENDER PROFILE
  // =====================================

  return (
    <section className="delivery-profile-section">

      {/* PAGE HEADER */}
      <div className="delivery-profile-header">

        <div className="delivery-profile-heading">
          <div className="delivery-profile-heading-icon">
            <UserRound size={23} />
          </div>

          <div>
            <h2>My Profile</h2>
            <p>
              Manage your personal information and delivery account details.
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="delivery-profile-edit-btn"
            onClick={handleEdit}
          >
            <Edit3 size={16} />
            Edit Profile
          </button>
        )}

      </div>

      {/* SUCCESS MESSAGE */}
      {saveMessage && (
        <div className="delivery-profile-success">
          <CheckCircle2 size={18} />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {saveError && (
        <div
          className="delivery-profile-success"
          role="alert"
        >
          <AlertCircle size={18} />
          <span>{saveError}</span>
        </div>
      )}

      {/* PROFILE HERO */}
      <div className="delivery-profile-hero">

        <div className="delivery-profile-avatar-area">

          <div className="delivery-profile-avatar">
            <span>{getInitials(profile.fullName)}</span>
            <div className="delivery-profile-avatar-status" />
          </div>

          <div className="delivery-profile-identity">
            <h3>{profile.fullName || 'Delivery Personnel'}</h3>

            <p>
              <Bike size={15} />
              Delivery Personnel
            </p>

            <div className="delivery-profile-identity-tags">
              <span>
                <BadgeCheck size={13} />
                {profile.employeeId || 'Not assigned'}
              </span>

              <span
                className={
                  profile.accountStatus.toLowerCase() === 'active'
                    ? 'delivery-profile-active-tag'
                    : ''
                }
              >
                <span />
                {profile.accountStatus}
              </span>
            </div>
          </div>

        </div>

        <div className="delivery-profile-hero-details">

          <div>
            <span>EMPLOYMENT TYPE</span>
            <strong>{profile.employmentType}</strong>
          </div>

          <div>
            <span>JOINED DATE</span>
            <strong>{profile.joinedDate}</strong>
          </div>

        </div>

      </div>

      {/* PROFILE FORM */}
      <form
        className="delivery-profile-form"
        onSubmit={handleSave}
      >

        {/* PERSONAL INFORMATION */}
        <div className="delivery-profile-card">

          <div className="delivery-profile-card-header">
            <div className="delivery-profile-card-title">
              <div className="delivery-profile-card-icon">
                <UserRound size={18} />
              </div>

              <div>
                <h3>Personal Information</h3>
                <p>Your basic identity and contact information.</p>
              </div>
            </div>

            <span className="delivery-profile-section-label">
              PERSONAL DETAILS
            </span>
          </div>

          <div className="delivery-profile-fields">

            <div className="delivery-profile-field">
              <label htmlFor="delivery-full-name">Full Name</label>

              <div className="delivery-profile-input-wrap">
                <UserRound size={16} />

                <input
                  id="delivery-full-name"
                  type="text"
                  value={
                    isEditing
                      ? formData.fullName
                      : profile.fullName
                  }
                  onChange={(event) =>
                    updateField('fullName', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-employee-id">Employee ID</label>

              <div className="delivery-profile-input-wrap">
                <Hash size={16} />

                <input
                  id="delivery-employee-id"
                  type="text"
                  value={profile.employeeId || 'Not assigned'}
                  disabled
                />
              </div>

              <small>Employee ID is managed by Super Admin.</small>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-email">Email Address</label>

              <div className="delivery-profile-input-wrap">
                <Mail size={16} />

                <input
                  id="delivery-email"
                  type="email"
                  value={profile.email}
                  disabled
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-phone">Phone Number</label>

              <div className="delivery-profile-input-wrap">
                <Phone size={16} />

                <input
                  id="delivery-phone"
                  type="tel"
                  value={
                    isEditing
                      ? formData.phone
                      : profile.phone
                  }
                  onChange={(event) =>
                    updateField('phone', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

          </div>

        </div>

        {/* ADDRESS INFORMATION */}
        <div className="delivery-profile-card">

          <div className="delivery-profile-card-header">
            <div className="delivery-profile-card-title">
              <div className="delivery-profile-card-icon">
                <MapPin size={18} />
              </div>

              <div>
                <h3>Address Information</h3>
                <p>Your current residential address.</p>
              </div>
            </div>

            <span className="delivery-profile-section-label">
              LOCATION
            </span>
          </div>

          <div className="delivery-profile-fields">

            <div className="delivery-profile-field">
              <label htmlFor="delivery-region">Region</label>

              <div className="delivery-profile-input-wrap">
                <MapPin size={16} />

                <input
                  id="delivery-region"
                  type="text"
                  value={
                    isEditing
                      ? formData.region
                      : profile.region
                  }
                  onChange={(event) =>
                    updateField('region', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-city">City</label>

              <div className="delivery-profile-input-wrap">
                <Building2 size={16} />

                <input
                  id="delivery-city"
                  type="text"
                  value={
                    isEditing
                      ? formData.city
                      : profile.city
                  }
                  onChange={(event) =>
                    updateField('city', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-subcity">Sub City</label>

              <div className="delivery-profile-input-wrap">
                <MapPin size={16} />

                <input
                  id="delivery-subcity"
                  type="text"
                  value={
                    isEditing
                      ? formData.subCity
                      : profile.subCity
                  }
                  onChange={(event) =>
                    updateField('subCity', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-address">Street / Full Address</label>

              <div className="delivery-profile-input-wrap">
                <MapPin size={16} />

                <input
                  id="delivery-address"
                  type="text"
                  value={
                    isEditing
                      ? formData.address
                      : profile.address
                  }
                  onChange={(event) =>
                    updateField('address', event.target.value)
                  }
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

          </div>

        </div>

        {/* VEHICLE INFORMATION */}
        <div className="delivery-profile-card">

          <div className="delivery-profile-card-header">
            <div className="delivery-profile-card-title">
              <div className="delivery-profile-card-icon">
                <Truck size={18} />
              </div>

              <div>
                <h3>Vehicle Information</h3>
                <p>Vehicle details used for delivery assignments.</p>
              </div>
            </div>

            <span className="delivery-profile-section-label">
              TRANSPORT
            </span>
          </div>

          <div className="delivery-profile-fields">

            <div className="delivery-profile-field">
              <label htmlFor="delivery-vehicle-type">Vehicle Type</label>

              <div className="delivery-profile-input-wrap">
                <Truck size={16} />

                <select
                  id="delivery-vehicle-type"
                  value={
                    isEditing
                      ? formData.vehicleType
                      : profile.vehicleType
                  }
                  onChange={(event) =>
                    updateField('vehicleType', event.target.value)
                  }
                  disabled={!isEditing}
                >
                  <option value="">Select Vehicle Type</option>
                  <option value="Motorcycle">Motorcycle</option>
                  <option value="Bicycle">Bicycle</option>
                  <option value="Car">Car</option>
                  <option value="Van">Van</option>
                  <option value="Pickup Truck">Pickup Truck</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-vehicle-model">Vehicle Model</label>

              <div className="delivery-profile-input-wrap">
                <Car size={16} />

                <input
                  id="delivery-vehicle-model"
                  type="text"
                  value={
                    isEditing
                      ? formData.vehicleModel
                      : profile.vehicleModel
                  }
                  onChange={(event) =>
                    updateField('vehicleModel', event.target.value)
                  }
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-registration">
                Registration Number
              </label>

              <div className="delivery-profile-input-wrap">
                <Hash size={16} />

                <input
                  id="delivery-registration"
                  type="text"
                  value={
                    isEditing
                      ? formData.vehicleRegistration
                      : profile.vehicleRegistration
                  }
                  onChange={(event) =>
                    updateField(
                      'vehicleRegistration',
                      event.target.value,
                    )
                  }
                  disabled={!isEditing}
                />
              </div>
            </div>

          </div>

          <div className="delivery-profile-info-note">
            <AlertCircle size={16} />
            <span>
              Vehicle registration and type may require Super Admin
              verification before they are used for assignments.
            </span>
          </div>

        </div>

        {/* EMERGENCY CONTACT */}
        <div className="delivery-profile-card">

          <div className="delivery-profile-card-header">
            <div className="delivery-profile-card-title">
              <div className="delivery-profile-card-icon">
                <Contact size={18} />
              </div>

              <div>
                <h3>Emergency Contact</h3>
                <p>Person to contact in case of an emergency.</p>
              </div>
            </div>

            <span className="delivery-profile-section-label">
              EMERGENCY
            </span>
          </div>

          <div className="delivery-profile-fields">

            <div className="delivery-profile-field">
              <label htmlFor="delivery-emergency-name">
                Contact Full Name
              </label>

              <div className="delivery-profile-input-wrap">
                <UserRound size={16} />

                <input
                  id="delivery-emergency-name"
                  type="text"
                  value={
                    isEditing
                      ? formData.emergencyName
                      : profile.emergencyName
                  }
                  onChange={(event) =>
                    updateField('emergencyName', event.target.value)
                  }
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-emergency-phone">
                Contact Phone
              </label>

              <div className="delivery-profile-input-wrap">
                <Phone size={16} />

                <input
                  id="delivery-emergency-phone"
                  type="tel"
                  value={
                    isEditing
                      ? formData.emergencyPhone
                      : profile.emergencyPhone
                  }
                  onChange={(event) =>
                    updateField('emergencyPhone', event.target.value)
                  }
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="delivery-profile-field">
              <label htmlFor="delivery-emergency-relationship">
                Relationship
              </label>

              <div className="delivery-profile-input-wrap">
                <Contact size={16} />

                <input
                  id="delivery-emergency-relationship"
                  type="text"
                  value={
                    isEditing
                      ? formData.emergencyRelationship
                      : profile.emergencyRelationship
                  }
                  onChange={(event) =>
                    updateField(
                      'emergencyRelationship',
                      event.target.value,
                    )
                  }
                  disabled={!isEditing}
                />
              </div>
            </div>

          </div>

        </div>

        {/* ACCOUNT INFORMATION */}
        <div className="delivery-profile-card">

          <div className="delivery-profile-card-header">
            <div className="delivery-profile-card-title">
              <div className="delivery-profile-card-icon">
                <ShieldCheck size={18} />
              </div>

              <div>
                <h3>Account Information</h3>
                <p>Your employment and account status.</p>
              </div>
            </div>

            <span className="delivery-profile-section-label">
              ACCOUNT
            </span>
          </div>

          <div className="delivery-profile-account-grid">

            <div className="delivery-profile-account-item">
              <div className="delivery-profile-account-icon">
                <ShieldCheck size={17} />
              </div>

              <div>
                <span>Account Status</span>
                <strong className="delivery-profile-account-active">
                  {profile.accountStatus}
                </strong>
              </div>
            </div>

            <div className="delivery-profile-account-item">
              <div className="delivery-profile-account-icon">
                <BriefcaseBusiness size={17} />
              </div>

              <div>
                <span>Employment Type</span>
                <strong>{profile.employmentType}</strong>
              </div>
            </div>

            <div className="delivery-profile-account-item">
              <div className="delivery-profile-account-icon">
                <CalendarDays size={17} />
              </div>

              <div>
                <span>Joined Date</span>
                <strong>{profile.joinedDate}</strong>
              </div>
            </div>

            <div className="delivery-profile-account-item">
              <div className="delivery-profile-account-icon">
                <Clock size={17} />
              </div>

              <div>
                <span>Account Role</span>
                <strong>Delivery Personnel</strong>
              </div>
            </div>

          </div>

          <div className="delivery-profile-security-note">
            <ShieldCheck size={17} />

            <div>
              <strong>Protected Account Information</strong>

              <p>
                Employee ID, account status, employment type and joined date
                are managed by Super Admin. Contact your administrator if
                any of these details are incorrect.
              </p>
            </div>
          </div>

        </div>

        {/* FORM ACTIONS */}
        {isEditing && (
          <div className="delivery-profile-form-actions">

            <button
              type="button"
              className="delivery-profile-cancel-btn"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="submit"
              className="delivery-profile-save-btn"
              disabled={isSaving}
            >
              <Save size={16} />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>

          </div>
        )}

      </form>

      {/* FOOTER NOTE */}
      <div className="delivery-profile-footer-note">
        <ShieldCheck size={16} />

        <span>
          Your personal information should only be accessible to authorized
          Furniture Studio administrators.
        </span>
      </div>

    </section>
  )
}

export default DeliveryProfile
