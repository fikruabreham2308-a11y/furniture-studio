
import { useMemo, useState } from 'react'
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

const initialSellers: Seller[] = [
  {
    id: 'SEL-001',
    storeName: 'Modern Living',
    ownerName: 'Abebe Kebede',
    email: 'modernliving@example.com',
    phone: '+251 911 234 567',
    location: 'Addis Ababa, Ethiopia',
    category: 'Living Room Furniture',
    status: 'Approved',
    totalProducts: 24,
    totalSales: 156,
    totalEarnings: 485000,
    joinedAt: '2026-08-12',
    description: 'Modern and comfortable furniture for contemporary homes.',
  },
  {
    id: 'SEL-002',
    storeName: 'WoodCraft Store',
    ownerName: 'Mekdes Alemu',
    email: 'woodcraft@example.com',
    phone: '+251 922 345 678',
    location: 'Hawassa, Ethiopia',
    category: 'Wooden Furniture',
    status: 'Pending',
    totalProducts: 12,
    totalSales: 0,
    totalEarnings: 0,
    joinedAt: '2026-11-18',
    description: 'Handcrafted wooden furniture made with quality materials.',
  },
  {
    id: 'SEL-003',
    storeName: 'Elegant Furniture',
    ownerName: 'Dawit Tesfaye',
    email: 'elegant@example.com',
    phone: '+251 933 456 789',
    location: 'Adama, Ethiopia',
    category: 'Bedroom Furniture',
    status: 'Approved',
    totalProducts: 36,
    totalSales: 214,
    totalEarnings: 720500,
    joinedAt: '2026-07-05',
    description: 'Elegant bedroom furniture and interior solutions.',
  },
  {
    id: 'SEL-004',
    storeName: 'Office Design',
    ownerName: 'Sara Bekele',
    email: 'officedesign@example.com',
    phone: '+251 944 567 890',
    location: 'Addis Ababa, Ethiopia',
    category: 'Office Furniture',
    status: 'Rejected',
    totalProducts: 8,
    totalSales: 0,
    totalEarnings: 0,
    joinedAt: '2026-10-22',
    description: 'Office desks, chairs and professional workspace furniture.',
  },
  {
    id: 'SEL-005',
    storeName: 'Comfort Home',
    ownerName: 'Samuel Girma',
    email: 'comforthome@example.com',
    phone: '+251 955 678 901',
    location: 'Jimma, Ethiopia',
    category: 'Home Furniture',
    status: 'Suspended',
    totalProducts: 19,
    totalSales: 87,
    totalEarnings: 198000,
    joinedAt: '2026-06-15',
    description: 'Affordable furniture for comfortable family living.',
  },
  {
    id: 'SEL-006',
    storeName: 'Luxury Interiors',
    ownerName: 'Hana Worku',
    email: 'luxury@example.com',
    phone: '+251 966 789 012',
    location: 'Bahir Dar, Ethiopia',
    category: 'Luxury Furniture',
    status: 'Approved',
    totalProducts: 31,
    totalSales: 132,
    totalEarnings: 610000,
    joinedAt: '2026-09-01',
    description: 'Premium furniture and luxury interior collections.',
  },
]

const formatETB = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US')}`

export default function SellersManagement() {
  const [sellers, setSellers] = useState<Seller[]>(initialSellers)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null)

  const stats = useMemo(() => ({
    total: sellers.length,
    pending: sellers.filter((seller) => seller.status === 'Pending').length,
    approved: sellers.filter((seller) => seller.status === 'Approved').length,
    rejected: sellers.filter((seller) => seller.status === 'Rejected').length,
    suspended: sellers.filter((seller) => seller.status === 'Suspended').length,
  }), [sellers])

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

  const updateStatus = (id: string, status: SellerStatus) => {
    setSellers((current) =>
      current.map((seller) =>
        seller.id === id ? { ...seller, status } : seller
      )
    )

    setSelectedSeller((current) =>
      current?.id === id ? { ...current, status } : current
    )
  }

  const deleteSeller = (seller: Seller) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${seller.storeName}? This action cannot be undone.`
    )

    if (!confirmed) return

    setSellers((current) =>
      current.filter((item) => item.id !== seller.id)
    )

    setSelectedSeller(null)
  }

  const handleStatusChange = (seller: Seller, status: SellerStatus) => {
    const messages: Record<SellerStatus, string> = {
      Approved: `Approve ${seller.storeName}? The seller will be allowed to operate their store.`,
      Rejected: `Reject the application from ${seller.storeName}?`,
      Suspended: `Suspend ${seller.storeName}? The seller will temporarily lose store access.`,
      Pending: `Move ${seller.storeName} back to pending review?`,
    }

    if (window.confirm(messages[status])) {
      updateStatus(seller.id, status)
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

      {/* Statistics */}
      <div className="seller-stats-grid">
        <div className="seller-stat-card">
          <div className="seller-stat-icon total">
            <Users size={21} />
          </div>
          <div>
            <span>Total Sellers</span>
            <strong>{stats.total}</strong>
            <small>Registered accounts</small>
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
                        title="Delete seller"
                        aria-label={`Delete ${seller.storeName}`}
                        onClick={() => deleteSeller(seller)}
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
