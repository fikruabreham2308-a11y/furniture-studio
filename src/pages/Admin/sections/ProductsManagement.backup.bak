
import { useMemo, useState } from 'react'
import { Search, Check, X, Trash2, Star } from 'lucide-react'
import type { AdminProduct } from '../types/admin.types'
import './ProductsManagement.css'
const initialProducts: AdminProduct[] = [
  { id: 'PRD-001', name: 'Modern Luxury Sofa', seller: 'Modern Living', category: 'Living Room', price: 45000, status: 'Pending' },
  { id: 'PRD-002', name: 'Wooden Dining Table', seller: 'WoodCraft Store', category: 'Dining Room', price: 28000, status: 'Approved' },
  { id: 'PRD-003', name: 'Classic Office Chair', seller: 'Office Design', category: 'Office', price: 12500, status: 'Pending' },
  { id: 'PRD-004', name: 'King Size Bed', seller: 'Elegant Furniture', category: 'Bedroom', price: 52000, status: 'Rejected' },
]

export default function ProductsManagement() {
  const [products, setProducts] = useState(initialProducts)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const filtered = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.seller} ${product.category}`
      .toLowerCase().includes(search.toLowerCase())

    return matchesSearch && (filter === 'All' || product.status === filter)
  }), [products, search, filter])

  const updateStatus = (id: string, status: AdminProduct['status']) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, status } : product
      )
    )
  }

  const deleteProduct = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts((current) => current.filter((product) => product.id !== id))
    }
  }

  return (
    <div className="admin-section-page">
      <div className="admin-page-intro">
        <div>
          <h2>Product Management</h2>
          <p>Review, approve, and manage products listed by marketplace sellers.</p>
        </div>
        <span className="admin-count-label">{products.length} Products</span>
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, seller, category..."
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Seller</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small className="admin-table-subtext">{product.id}</small>
                  </td>
                  <td>{product.seller}</td>
                  <td>{product.category}</td>
                  <td>ETB {product.price.toLocaleString()}</td>
                  <td>
                    <span className={`admin-status-badge ${product.status.toLowerCase()}`}>
                      {product.status}
                    </span>
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      {product.status !== 'Approved' && (
                        <button title="Approve" onClick={() => updateStatus(product.id, 'Approved')}>
                          <Check size={16} />
                        </button>
                      )}
                      {product.status !== 'Rejected' && (
                        <button title="Reject" onClick={() => updateStatus(product.id, 'Rejected')}>
                          <X size={16} />
                        </button>
                      )}
                      <button title="Feature product" onClick={() => window.alert(`${product.name} selected for featuring.`)}>
                        <Star size={16} />
                      </button>
                      <button title="Delete product" onClick={() => deleteProduct(product.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="admin-table-empty">No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
