
import {
  User,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  ShieldCheck,
  Edit3,
  Camera,
  Building2,
  Clock,
  BadgeCheck,
  Contact,
} from 'lucide-react'
import './EmployeeProfile.css'

function EmployeeProfile() {
  const employee = {
    name: 'Abebe Kebede',
    id: 'EMP-2026-001',
    role: 'Sales & Operations Employee',
    department: 'Sales Department',
    email: 'abebe.kebede@furniturestudio.com',
    phone: '+251 911 234 567',
    location: 'Addis Ababa, Ethiopia',
    joinDate: 'January 15, 2025',
    employmentType: 'Full Time',
    manager: 'Admin Manager',
    status: 'Active',
    address: 'Bole, Addis Ababa, Ethiopia',
    bio: 'Dedicated employee focused on customer satisfaction, order management, and maintaining accurate product information.',
  }

  return (
    <section className="employee-profile-section">

      {/* PAGE HEADING */}
      <div className="employee-profile-heading">
        <div>
          <span className="employee-profile-eyebrow">ACCOUNT MANAGEMENT</span>
          <h2>My Profile</h2>
          <p>View your personal information and employment details.</p>
        </div>

        <button
          className="employee-profile-edit-btn"
          onClick={() => alert('Profile editing will be available after backend integration.')}
        >
          <Edit3 size={16} />
          Edit Profile
        </button>
      </div>

      {/* PROFILE BANNER */}
      <div className="employee-profile-banner">
        <div className="employee-profile-cover">
          <div className="employee-profile-cover-pattern" />
        </div>

        <div className="employee-profile-banner-content">
          <div className="employee-profile-avatar-wrapper">
            <div className="employee-profile-avatar">
              <User size={45} />
            </div>

            <button
              className="employee-profile-camera-btn"
              title="Change profile photo"
              onClick={() => alert('Profile photo upload will be available later.')}
            >
              <Camera size={15} />
            </button>
          </div>

          <div className="employee-profile-identity">
            <div className="employee-profile-name-row">
              <h3>{employee.name}</h3>
              <span className="employee-profile-verified">
                <BadgeCheck size={15} />
                Verified Employee
              </span>
            </div>

            <p>{employee.role}</p>

            <div className="employee-profile-identity-meta">
              <span>
                <BriefcaseBusiness size={14} />
                {employee.department}
              </span>

              <span>
                <MapPin size={14} />
                {employee.location}
              </span>
            </div>
          </div>

          <div className="employee-profile-status">
            <span className="employee-profile-status-dot" />
            {employee.status}
          </div>
        </div>
      </div>

      {/* PROFILE CONTENT */}
      <div className="employee-profile-grid">

        {/* PERSONAL INFORMATION */}
        <div className="employee-profile-card employee-profile-personal">
          <div className="employee-profile-card-heading">
            <div className="employee-profile-card-icon gold">
              <User size={19} />
            </div>

            <div>
              <h3>Personal Information</h3>
              <p>Your basic personal details</p>
            </div>
          </div>

          <div className="employee-profile-information-list">

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <User size={17} />
              </div>
              <div>
                <span>Full Name</span>
                <strong>{employee.name}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <Mail size={17} />
              </div>
              <div>
                <span>Email Address</span>
                <strong>{employee.email}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <Phone size={17} />
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{employee.phone}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <MapPin size={17} />
              </div>
              <div>
                <span>Address</span>
                <strong>{employee.address}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <Contact size={17} />
              </div>
              <div>
                <span>Employee ID</span>
                <strong>{employee.id}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* EMPLOYMENT INFORMATION */}
        <div className="employee-profile-card employee-profile-employment">
          <div className="employee-profile-card-heading">
            <div className="employee-profile-card-icon green">
              <BriefcaseBusiness size={19} />
            </div>

            <div>
              <h3>Employment Information</h3>
              <p>Your company and job details</p>
            </div>
          </div>

          <div className="employee-profile-information-list">

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <BriefcaseBusiness size={17} />
              </div>
              <div>
                <span>Job Position</span>
                <strong>{employee.role}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <Building2 size={17} />
              </div>
              <div>
                <span>Department</span>
                <strong>{employee.department}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <CalendarDays size={17} />
              </div>
              <div>
                <span>Joining Date</span>
                <strong>{employee.joinDate}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <Clock size={17} />
              </div>
              <div>
                <span>Employment Type</span>
                <strong>{employee.employmentType}</strong>
              </div>
            </div>

            <div className="employee-profile-information-item">
              <div className="employee-profile-information-icon">
                <ShieldCheck size={17} />
              </div>
              <div>
                <span>Reporting Manager</span>
                <strong>{employee.manager}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* ABOUT EMPLOYEE */}
        <div className="employee-profile-card employee-profile-about">
          <div className="employee-profile-card-heading">
            <div className="employee-profile-card-icon blue">
              <Contact size={19} />
            </div>

            <div>
              <h3>About Me</h3>
              <p>Professional introduction</p>
            </div>
          </div>

          <p className="employee-profile-bio">
            {employee.bio}
          </p>
        </div>

        {/* ACCOUNT SUMMARY */}
        <div className="employee-profile-card employee-profile-account">
          <div className="employee-profile-card-heading">
            <div className="employee-profile-card-icon gold">
              <ShieldCheck size={19} />
            </div>

            <div>
              <h3>Account Summary</h3>
              <p>Your account information</p>
            </div>
          </div>

          <div className="employee-profile-account-list">
            <div>
              <span>Account Status</span>
              <strong className="employee-profile-account-active">
                <span />
                Active
              </strong>
            </div>

            <div>
              <span>Employee ID</span>
              <strong>{employee.id}</strong>
            </div>

            <div>
              <span>Department</span>
              <strong>Sales</strong>
            </div>

            <div>
              <span>Account Type</span>
              <strong>Employee</strong>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

export default EmployeeProfile
