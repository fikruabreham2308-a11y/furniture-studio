
import { useEffect, useMemo, useState } from 'react'
import { Search, Check, X, Trash2, Star } from 'lucide-react'
import type { AdminProduct } from '../types/admin.types'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../../../config/firebase'
import './ProductsManagement.css'

type ProductSourceFilter = 'All' | 'Seller' | 'Employee' | 'Unknown'

export default function ProductsManagement() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sourceFilter, setSourceFilter] =
    useState<ProductSourceFilter>('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // LOAD PRODUCTS FROM FIRESTORE
  useEffect(() => {
    const productsRef = collection(db, 'products')

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const loadedProducts: AdminProduct[] = snapshot.docs.map((item) => {
          const data = item.data()

          const rawStatus = String(data.status ?? 'pending').toLowerCase()

          const status: AdminProduct['status'] =
            rawStatus === 'approved'
              ? 'Approved'
              : rawStatus === 'rejected'
                ? 'Rejected'
                : rawStatus === 'suspended'
                  ? 'Suspended'
                  : 'Pending'

          // IDENTIFY PRODUCT SOURCE
          const source: AdminProduct['source'] =
            data.ownerType === 'platform' || Boolean(data.uploadedBy)
              ? 'Employee'
              : data.sellerId
                ? 'Seller'
                : 'Unknown'

          // IDENTIFY PRODUCT UPLOADER
          const uploaderId = String(
            data.uploadedBy ?? data.sellerId ?? ''
          )

          const seller = String(
            data.sellerName ??
              data.seller ??
              data.employeeName ??
              (source === 'Employee'
                ? 'Platform Employee'
                : source === 'Seller'
                  ? data.sellerId
                  : 'Unknown Uploader')
          )

          return {
            id: item.id,
            name: String(data.name ?? 'Unnamed Product'),
            seller,
            source,
            uploaderId,
            category: String(data.category ?? 'Uncategorized'),
            price: Number(data.price ?? 0),
            status,
            image: data.image,
            featured: Boolean(data.isFeatured ?? data.featured),
          }
        })

        setProducts(loadedProducts)
        setError('')
        setLoading(false)
      },
      (firebaseError) => {
        console.error('Failed to load products:', firebaseError)
        setError('Unable to load products. Please check your permissions.')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // SEARCH AND FILTER PRODUCTS
  const filtered = useMemo(
    () =>
      products.filter((product) => {
        const searchText =
          `${product.name} ${product.seller} ${product.category} ${product.source} ${product.id}`
            .toLowerCase()

        const matchesSearch = searchText.includes(search.toLowerCase())

        const matchesStatus =
          statusFilter === 'All' || product.status === statusFilter

        const matchesSource =
          sourceFilter === 'All' || product.source === sourceFilter

        return matchesSearch && matchesStatus && matchesSource
      }),
    [products, search, statusFilter, sourceFilter]
  )

  // APPROVE OR REJECT PRODUCT
  const updateStatus = async (
    id: string,
    status: AdminProduct['status']
  ) => {
    if (status === 'Suspended') return

    try {
      await updateDoc(doc(db, 'products', id), {
        status: status.toLowerCase(),
        reviewedAt: serverTimestamp(),
      })
    } catch (firebaseError) {
      console.error('Failed to update product status:', firebaseError)
      window.alert('Unable to update product status. Please try again.')
    }
  }

  // FEATURE OR UNFEATURE PRODUCT
  const toggleFeatured = async (product: AdminProduct) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isFeatured: !product.featured,
        updatedAt: serverTimestamp(),
      })
    } catch (firebaseError) {
      console.error('Failed to update featured product:', firebaseError)
      window.alert('Unable to update featured product. Please try again.')
    }
  }

  // DELETE PRODUCT
  const deleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      await deleteDoc(doc(db, 'products', id))
    } catch (firebaseError) {
      console.error('Failed to delete product:', firebaseError)
      window.alert('Unable to delete product. Please try again.')
    }
  }

  return (
    <div className="admin-section-page">
      <div className="admin-page-intro">
        <div>
          <h2>Product Management</h2>
          <p>
            Review and manage products uploaded by marketplace sellers and
            Furniture Studio employees.
          </p>
        </div>

        <span className="admin-count-label">
          {products.length} Products
        </span>
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, uploader, category..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as ProductSourceFilter)
            }
          >
            <option value="All">All product sources</option>
            <option value="Seller">Seller Products</option>
            <option value="Employee">Employee Products</option>
            <option value="Unknown">Unknown / Legacy</option>
          </select>
        </div>

        {error && <p role="alert">{error}</p>}

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Uploaded By</th>
                  <th>Product Source</th>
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
                      <small className="admin-table-subtext">
                        {product.id}
                      </small>
                    </td>

                    <td>
                      {product.seller}
                      {product.uploaderId && (
                        <small className="admin-table-subtext">
                          ID: {product.uploaderId}
                        </small>
                      )}
                    </td>

                    <td>
                      <strong>{product.source} Product</strong>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ETB {product.price.toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`admin-status-badge ${product.status.toLowerCase()}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-table-actions">
                        {product.status !== 'Approved' && (
                          <button
                            title="Approve"
                            onClick={() =>
                              updateStatus(product.id, 'Approved')
                            }
                          >
                            <Check size={16} />
                          </button>
                        )}

                        {product.status !== 'Rejected' && (
                          <button
                            title="Reject"
                            onClick={() =>
                              updateStatus(product.id, 'Rejected')
                            }
                          >
                            <X size={16} />
                          </button>
                        )}

                        <button
                          title={
                            product.featured
                              ? 'Remove featured status'
                              : 'Feature product'
                          }
                          onClick={() => toggleFeatured(product)}
                        >
                          <Star
                            size={16}
                            fill={product.featured ? 'currentColor' : 'none'}
                          />
                        </button>

                        <button
                          title="Delete product"
                          onClick={() => deleteProduct(product.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="admin-table-empty">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
