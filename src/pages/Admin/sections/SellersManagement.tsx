
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Users,
  Check,
  X,
  Eye,
  Ban,
  Trash2,
  Package,
  TrendingUp,
  Wallet,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Store,
  XCircle,
} from 'lucide-react'

import {
  collection,
  doc,
  getDoc,
  getDocs,
  
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'



import './SellersManagement.css'

import { auth, db } from '../../../config/firebase'
import './SellersManagement.css'

type SellerStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended'

interface Seller {
  id: string
  storeName: string
  ownerName: string
  email: string
  phone: string
  location: string
  category: string
  status: SellerStatus
  totalProducts: number
  totalSales: number
  totalEarnings: number
  joinedAt: string
  description: string
}

const formatETB = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US')}`

const formatDate = (value: any): string => {
  if (!value) return 'Not available'

  const date = value.toDate
    ? value.toDate()
    : new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleDateString()
}

export default function SellersManagement() {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // LOAD SELLER APPLICATIONS FROM FIRESTORE
  const loadSellers = async () => {
    setLoading(true)
    setError('')

    try {
      const applicationsSnapshot = await getDocs(
        collection(db, 'sellerApplications')
      )

      const sellerRecords = await Promise.all(
        applicationsSnapshot.docs.map(async (applicationDocument) => {
          const application = applicationDocument.data()
          const uid = application.ownerUid || applicationDocument.id

          const userSnapshot = await getDoc(
            doc(db, 'users', uid)
          )

          const user = userSnapshot.exists()
            ? userSnapshot.data()
            : {}

          let status: SellerStatus = 'Pending'

          if (user.status === 'suspended') {
            status = 'Suspended'
          } else if (application.status === 'approved') {
            status = 'Approved'
          } else if (application.status === 'rejected') {
            status = 'Rejected'
          }

          return {
            id: uid,
            storeName: application.businessName || 'Unnamed Store',
            ownerName: application.ownerName || user.fullName || 'Unknown',
            email: application.email || user.email || '',
            phone: application.phone || user.phone || '',
            location: application.location || '',
            category: application.category || '',
            status,
            totalProducts: 0,
            totalSales: 0,
            totalEarnings: 0,
            joinedAt: formatDate(application.createdAt),
            description: application.description || '',
          } satisfies Seller
        })
      )

      setSellers(sellerRecords)
    } catch (err) {
      console.error('Error loading seller applications:', err)
      setError(
        'Unable to load seller applications. Check your internet connection and Firestore permissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadSellers()
  }, [])

  // SELLER STATISTICS
  const stats = useMemo(() => ({
    total: sellers.length,
    pending: sellers.filter((seller) => seller.status === 'Pending').length,
    approved: sellers.filter((seller) => seller.status === 'Approved').length,
    rejected: sellers.filter((seller) => seller.status === 'Rejected').length,
    suspended: sellers.filter((seller) => seller.status === 'Suspended').length,
  }), [sellers])

  // SEARCH AND FILTER
  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const searchText = [
        seller.storeName,
        seller.ownerName,
        seller.email,
      ].join(' ').toLowerCase()

      const matchesSearch = searchText.includes(search.toLowerCase())
      const matchesFilter = filter === 'All' || seller.status === filter

      return matchesSearch && matchesFilter
    })
  }, [sellers, search, filter])

  // UPDATE SELLER STATUS IN FIRESTORE
  const updateStatus = async (
    seller: Seller,
    status: SellerStatus
  ) => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      setError('You must be logged in to manage seller accounts.')
      return
    }

    try {
      setError('')

      const applicationRef = doc(db, 'sellerApplications', seller.id)
      const userRef = doc(db, 'users', seller.id)

      const userSnapshot = await getDoc(userRef)

      if (!userSnapshot.exists()) {
        throw new Error('The seller user profile could not be found.')
      }

      const batch = writeBatch(db)

      // A suspended seller keeps the approved application.
      // Suspension is stored on the user account.
      if (status !== 'Suspended') {
        const applicationStatus =
          status === 'Approved'
            ? 'approved'
            : status === 'Rejected'
              ? 'rejected'
              : 'pending'

        batch.update(applicationRef, {
          status: applicationStatus,
          reviewedAt: serverTimestamp(),
          reviewedBy: currentUser.uid,
        })
      }

      batch.update(userRef, {
        role:
          status === 'Approved' || status === 'Suspended'
            ? 'seller'
            : 'customer',
        status: status === 'Suspended' ? 'suspended' : 'active',
        updatedAt: serverTimestamp(),
      })

      await batch.commit()

      // Refresh from Firestore after successful update.
      await loadSellers()

      setSelectedSeller((current) =>
        current?.id === seller.id
          ? { ...current, status }
          : current
      )
    } catch (err) {
      console.error('Error updating seller:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update seller status.'
      )
    }
  }

  // CONFIRM AND CHANGE STATUS
  const handleStatusChange = (
    seller: Seller,
    status: SellerStatus
  ) => {
    const messages: Record<SellerStatus, string> = {
      Approved: `Approve ${seller.storeName}? The seller will be allowed to operate their store.`,
      Rejected: `Reject the application from ${seller.storeName}?`,
      Suspended: `Suspend ${seller.storeName}? The seller will temporarily lose store access.`,
      Pending: `Move ${seller.storeName} back to pending review? Their account will return to customer status.`,
    }

    if (window.confirm(messages[status])) {
      void updateStatus(seller, status)
    }
  }

  // REMOVE APPLICATION WITHOUT DELETING AUTHENTICATION ACCOUNT
  const deleteSeller = async (seller: Seller) => {
    const confirmed = window.confirm(
      `Remove ${seller.storeName}'s seller application? The Firebase Authentication account will not be deleted. The account will return to customer status.`
    )

    if (!confirmed) return

    try {
      setError('')

      const userRef = doc(db, 'users', seller.id)
      const applicationRef = doc(db, 'sellerApplications', seller.id)

      const userSnapshot = await getDoc(userRef)
      const batch = writeBatch(db)

      batch.delete(applicationRef)

      if (userSnapshot.exists()) {
        batch.update(userRef, {
          role: 'customer',
          status: 'active',
          updatedAt: serverTimestamp(),
        })
      }

      await batch.commit()

      setSelectedSeller(null)
      await loadSellers()
    } catch (err) {
      console.error('Error removing seller application:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove seller application.'
      )
    }
  }

  return (
    <div className="admin-section-page sellers-management">

      {/* Page heading */}
      <div className="admin-page-intro sellers-page-intro">
        <div>
          <h2>Seller Management</h2>
          <p>
            Review seller applications, manage store accounts and monitor
            marketplace performance.
          </p>
        </div>

        <span className="admin-count-label">
          {sellers.length} Sellers
        </span>
      </div>

      {error && (
        <div role="alert" className="admin-error-message">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="seller-stats-grid">
        <div className="seller-stat-card">
          <div className="seller-stat-icon total">
            <Users size={21} />
          </div>
          <div>
            <span>Total Sellers</span>
            <strong>{stats.total}</strong>
            <small>Registered applications</small>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon pending">
            <Calendar size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{stats.pending}</strong>
            <small>Awaiting review</small>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon approved">
            <Check size={21} />
          </div>
          <div>
            <span>Approved</span>
            <strong>{stats.approved}</strong>
            <small>Active sellers</small>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon rejected">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <strong>{stats.rejected}</strong>
            <small>Rejected applications</small>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon suspended">
            <Ban size={21} />
          </div>
          <div>
            <span>Suspended</span>
            <strong>{stats.suspended}</strong>
            <small>Restricted accounts</small>
          </div>
        </div>
      </div>

      {/* Seller table */}
      <div className="admin-panel sellers-table-panel">
        <div className="sellers-toolbar">
          <div>
            <h3>All Sellers</h3>
            <p>Manage and review marketplace seller accounts.</p>
          </div>

          <div className="admin-toolbar sellers-toolbar-controls">
            <div className="admin-search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search store, owner or email..."
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter sellers by status"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table sellers-table">
            <thead>
              <tr>
                <th>Seller / Store</th>
                <th>Contact</th>
                <th>Products</th>
                <th>Sales</th>
                <th>Earnings</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    Loading seller applications...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredSellers.map((seller) => (
                    <tr key={seller.id}>
                      <td>
                        <div className="seller-name-cell">
                          <div className="seller-avatar">
                            {seller.storeName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{seller.storeName}</strong>
                            <small>{seller.ownerName}</small>
                            <small className="admin-table-subtext">
                              {seller.id}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="seller-contact-cell">
                          <span>{seller.email}</span>
                          <small>{seller.phone}</small>
                        </div>
                      </td>

                      <td>
                        <span className="seller-number">
                          <Package size={15} />
                          {seller.totalProducts}
                        </span>
                      </td>

                      <td>{seller.totalSales.toLocaleString()}</td>

                      <td className="seller-earnings">
                        {formatETB(seller.totalEarnings)}
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${seller.status.toLowerCase()}`}
                        >
                          {seller.status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-table-actions seller-actions">
                          <button
                            type="button"
                            title="View seller details"
                            aria-label={`View ${seller.storeName}`}
                            onClick={() => setSelectedSeller(seller)}
                          >
                            <Eye size={16} />
                          </button>

                          {seller.status !== 'Approved' && (
                            <button
                              type="button"
                              className="seller-action-approve"
                              title="Approve seller"
                              aria-label={`Approve ${seller.storeName}`}
                              onClick={() =>
                                handleStatusChange(seller, 'Approved')
                              }
                            >
                              <Check size={16} />
                            </button>
                          )}

                          {seller.status !== 'Rejected' && (
                            <button
                              type="button"
                              className="seller-action-reject"
                              title="Reject seller"
                              aria-label={`Reject ${seller.storeName}`}
                              onClick={() =>
                                handleStatusChange(seller, 'Rejected')
                              }
                            >
                              <X size={16} />
                            </button>
                          )}

                          {seller.status !== 'Suspended' &&
                            seller.status !== 'Rejected' && (
                              <button
                                type="button"
                                className="seller-action-suspend"
                                title="Suspend seller"
                                aria-label={`Suspend ${seller.storeName}`}
                                onClick={() =>
                                  handleStatusChange(seller, 'Suspended')
                                }
                              >
                                <Ban size={16} />
                              </button>
                            )}

                          <button
                            type="button"
                            className="seller-action-delete"
                            title="Remove seller application"
                            aria-label={`Remove ${seller.storeName}`}
                            onClick={() => void deleteSeller(seller)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredSellers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="admin-table-empty">
                        No sellers found. Try another search or status filter.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="sellers-table-footer">
          Showing {filteredSellers.length} of {sellers.length} sellers
        </div>
      </div>

      {/* Seller details modal */}
      {selectedSeller && (
        <div
          className="seller-modal-overlay"
          onClick={() => setSelectedSeller(null)}
        >
          <div
            className="seller-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="seller-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="seller-modal-header">
              <div>
                <span className="seller-modal-eyebrow">SELLER PROFILE</span>
                <h3 id="seller-modal-title">Store Details</h3>
              </div>

              <button
                type="button"
                className="seller-modal-close"
                onClick={() => setSelectedSeller(null)}
                aria-label="Close seller details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="seller-profile-heading">
              <div className="seller-profile-avatar">
                {selectedSeller.storeName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h4>{selectedSeller.storeName}</h4>
                <p>{selectedSeller.ownerName}</p>
                <span
                  className={`admin-status-badge ${selectedSeller.status.toLowerCase()}`}
                >
                  {selectedSeller.status}
                </span>
              </div>
            </div>

            <div className="seller-detail-grid">
              <div className="seller-detail-item">
                <Mail size={17} />
                <div>
                  <small>Email Address</small>
                  <strong>{selectedSeller.email}</strong>
                </div>
              </div>

              <div className="seller-detail-item">
                <Phone size={17} />
                <div>
                  <small>Phone Number</small>
                  <strong>{selectedSeller.phone}</strong>
                </div>
              </div>

              <div className="seller-detail-item">
                <MapPin size={17} />
                <div>
                  <small>Business Location</small>
                  <strong>{selectedSeller.location}</strong>
                </div>
              </div>

              <div className="seller-detail-item">
                <Store size={17} />
                <div>
                  <small>Business Category</small>
                  <strong>{selectedSeller.category}</strong>
                </div>
              </div>

              <div className="seller-detail-item">
                <Calendar size={17} />
                <div>
                  <small>Registration Date</small>
                  <strong>{selectedSeller.joinedAt}</strong>
                </div>
              </div>
            </div>

            <div className="seller-profile-description">
              <small>About the business</small>
              <p>{selectedSeller.description}</p>
            </div>

            <div className="seller-performance-grid">
              <div>
                <Package size={19} />
                <span>Products</span>
                <strong>{selectedSeller.totalProducts}</strong>
              </div>

              <div>
                <TrendingUp size={19} />
                <span>Total Sales</span>
                <strong>{selectedSeller.totalSales}</strong>
              </div>

              <div>
                <Wallet size={19} />
                <span>Total Earnings</span>
                <strong>{formatETB(selectedSeller.totalEarnings)}</strong>
              </div>
            </div>

            <div className="seller-modal-footer">
              <button
                type="button"
                className="seller-modal-secondary"
                onClick={() => setSelectedSeller(null)}
              >
                Close
              </button>

              {selectedSeller.status !== 'Approved' && (
                <button
                  type="button"
                  className="seller-modal-primary"
                  onClick={() =>
                    handleStatusChange(selectedSeller, 'Approved')
                  }
                >
                  <Check size={16} />
                  Approve Seller
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
