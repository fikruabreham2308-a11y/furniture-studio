
import { useState, type FormEvent, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'

import {
  Store,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle,
  Sofa,
  TrendingUp,
  Users,
  Trophy,
  UploadCloud,
  FileText,
  LayoutGrid,
  ShieldCheck,
  LockKeyhole,
} from 'lucide-react'

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../config/firebase'

import heroImage from '../assets/furniture-hero.jpg'

import './SellerRegister.css'

function SellerRegister() {
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    location: '',
    category: 'Living Room Furniture',
    description: '',
  })

  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<File | null>(null)

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Validate and select the optional business document.
  const handleDocumentChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) return

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      alert('Please select a PDF, JPG, or PNG document.')
      event.target.value = ''
      setSelectedDocument(null)
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert('File size must not exceed 5MB.')
      event.target.value = ''
      setSelectedDocument(null)
      return
    }

    setSelectedDocument(selectedFile)
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (submitting) return

    try {
      setSubmitting(true)

      // Check the currently signed-in Firebase user.
      const currentUser = auth.currentUser

      if (!currentUser) {
        alert('Please log in before submitting your seller application.')
        return
      }

      // Get the Firestore user profile.
      const userRef = doc(db, 'users', currentUser.uid)
      const userSnapshot = await getDoc(userRef)

      let userProfile: Record<string, unknown>

      // Create a customer profile only when it does not exist.
      if (!userSnapshot.exists()) {
        const customerProfile = {
          uid: currentUser.uid,
          fullName:
            formData.ownerName.trim() ||
            currentUser.displayName ||
            'Customer',
          email: currentUser.email || formData.email.trim(),
          role: 'customer',
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }

        await setDoc(userRef, customerProfile)

        userProfile = {
          ...customerProfile,
        }

        console.log('Customer Firestore profile created.')
      } else {
        userProfile = userSnapshot.data() as Record<string, unknown>
      }

      // Normalize role and status before checking permissions.
      const role = String(userProfile.role ?? '')
        .trim()
        .toLowerCase()

      const status = String(userProfile.status ?? '')
        .trim()
        .toLowerCase()

      // Never automatically change an existing account's role.
      if (role !== 'customer' || status !== 'active') {
        alert(
          `Your account cannot submit a seller application.\n\nCurrent role: ${role || 'Not set'}\nCurrent status: ${status || 'Not set'}\n\nPlease contact the admin team to check your account.`
        )
        return
      }

      // Check whether this customer has already applied.
      const applicationRef = doc(
        db,
        'sellerApplications',
        currentUser.uid
      )

      const applicationSnapshot = await getDoc(applicationRef)

      if (applicationSnapshot.exists()) {
        alert(
          'You have already submitted a seller application. Please wait for the admin team to review it.'
        )
        return
      }

      // Upload the optional business document to Cloudinary.
      let documentName = ''
      let documentUrl = ''
      let documentStoragePath = ''

      if (selectedDocument) {
        const uploadData = new FormData()

        uploadData.append('file', selectedDocument)
        uploadData.append(
          'upload_preset',
          'furniture_seller_documents'
        )

        const uploadResponse = await fetch(
          'https://api.cloudinary.com/v1_1/ldo73lu3/auto/upload',
          {
            method: 'POST',
            body: uploadData,
          }
        )

        const uploadResult = await uploadResponse.json()

        if (!uploadResponse.ok) {
          throw new Error(
            uploadResult.error?.message || 'Document upload failed.'
          )
        }

        documentName = selectedDocument.name
        documentUrl = uploadResult.secure_url
        documentStoragePath = uploadResult.public_id
      }

      // Save the seller application to Firestore.
      await setDoc(applicationRef, {
        ownerUid: currentUser.uid,
        ownerName: formData.ownerName.trim(),
        businessName: formData.businessName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        category: formData.category,
        description: formData.description.trim(),

        documentName,
        documentUrl,
        documentStoragePath,

        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      setSubmitted(true)

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    } catch (error) {
      console.error('Seller application error:', error)

      alert(
        error instanceof Error
          ? error.message
          : 'Unable to submit your application. Please check your internet connection and try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <main className="seller-register-page seller-success-page">
        <div className="seller-success">
          <div className="seller-success-icon">
            <CheckCircle size={55} />
          </div>

          <span className="seller-success-label">
            FURNITURE STUDIO
          </span>

          <h1>Application Submitted!</h1>

          <p>
            Thank you for your interest in becoming a Furniture Studio
            seller. Your application has been submitted successfully.
          </p>

          <p className="seller-success-small">
            Our admin team will review your application and update
            its status after the review process.
          </p>

          <Link to="/" className="seller-submit-button">
            Return to Homepage
            <ArrowRight size={19} />
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="seller-register-page">

      {/* LEFT: HERO SECTION */}

      <section className="seller-register-hero">

        <img
          src={heroImage}
          alt="Beautiful modern furniture living room"
          className="seller-hero-image"
        />

        <div className="seller-hero-overlay" />

        <div className="seller-hero-content">

          <span className="seller-register-eyebrow">
            <Store size={17} />
            JOIN OUR MARKETPLACE
          </span>

          <h1>
            Turn Your Furniture
            <span>
              Into a <em>Business.</em>
            </span>
          </h1>

          <p className="seller-hero-description">
            Become a Furniture Studio seller and introduce your
            beautiful furniture collection to more customers.
          </p>

          <div className="seller-benefits">

            <div className="seller-benefit">
              <div className="seller-benefit-icon">
                <TrendingUp size={25} />
              </div>

              <h3>Showcase</h3>
              <p>Your products</p>
            </div>

            <div className="seller-benefit">
              <div className="seller-benefit-icon">
                <Users size={25} />
              </div>

              <h3>Reach more</h3>
              <p>Customers</p>
            </div>

            <div className="seller-benefit">
              <div className="seller-benefit-icon">
                <Trophy size={25} />
              </div>

              <h3>Grow your</h3>
              <p>Furniture business</p>
            </div>

          </div>

          <div className="seller-hero-bottom">
            <ShieldCheck size={18} />
            <span>
              Build your business with Furniture Studio.
            </span>
          </div>

        </div>
      </section>


      {/* RIGHT: REGISTRATION FORM */}

      <section className="seller-form-section">

        <div className="seller-form-heading">

          <div className="seller-form-icon">
            <Sofa size={29} />
          </div>

          <div className="seller-heading-label">
            <span />
            SELLER APPLICATION
            <span />
          </div>

          <h2>Register Your Business</h2>

          <p>
            Enter your business details to get started.
          </p>

        </div>


        <form className="seller-form" onSubmit={handleSubmit}>

          <div className="seller-form-grid">

            {/* BUSINESS NAME */}

            <label className="seller-field">
              <span>
                Business Name <b>*</b>
              </span>

              <div className="seller-input">
                <Store size={19} />

                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Enter your business name"
                  required
                />
              </div>
            </label>


            {/* OWNER NAME */}

            <label className="seller-field">
              <span>
                Owner's Full Name <b>*</b>
              </span>

              <div className="seller-input">
                <UserRound size={19} />

                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </label>


            {/* EMAIL */}

            <label className="seller-field">
              <span>
                Email Address <b>*</b>
              </span>

              <div className="seller-input">
                <Mail size={19} />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  required
                />
              </div>
            </label>


            {/* PHONE */}

            <label className="seller-field">
              <span>
                Phone Number <b>*</b>
              </span>

              <div className="seller-input">
                <Phone size={19} />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+251 9..."
                  required
                />
              </div>
            </label>


            {/* LOCATION */}

            <label className="seller-field">
              <span>
                Business Location <b>*</b>
              </span>

              <div className="seller-input">
                <MapPin size={19} />

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City and address"
                  required
                />
              </div>
            </label>


            {/* CATEGORY */}

            <label className="seller-field">
              <span>
                Furniture Category <b>*</b>
              </span>

              <div className="seller-input seller-select-wrapper">
                <LayoutGrid size={19} />

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option>Living Room Furniture</option>
                  <option>Bedroom Furniture</option>
                  <option>Office Furniture</option>
                  <option>Dining Furniture</option>
                  <option>Kitchen Furniture</option>
                  <option>Outdoor Furniture</option>
                  <option>Lighting</option>
                  <option>Home Decorations</option>
                  <option>Other Furniture</option>
                </select>
              </div>
            </label>

          </div>


          {/* BUSINESS DESCRIPTION */}

          <label className="seller-field seller-description-field">
            <span>Business Description</span>

            <div className="seller-input seller-textarea-wrapper">
              <FileText size={19} />

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell us about your furniture business..."
                rows={3}
              />
            </div>
          </label>


          {/* OPTIONAL DOCUMENT UPLOAD */}

          <div className="seller-field seller-upload-field">

            <span>
              Business Documents
              <small> (Optional)</small>
            </span>

            <label className="seller-upload-box">

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleDocumentChange}
              />

              <UploadCloud size={32} />

              <strong>
                Upload your business documents
              </strong>

              <span>
                Click to browse files
              </span>

              <small>Maximum file size: 5MB</small>

            </label>

          </div>


          {/* SUBMIT */}

          <button
            type="submit"
            className="seller-submit-button"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
            <ArrowRight size={19} />
          </button>

          <div className="seller-form-note">
            <LockKeyhole size={14} />

            <span>
              Your information is secure and will be reviewed by
              our admin team.
            </span>
          </div>

        </form>

      </section>

    </main>
  )
}

export default SellerRegister
