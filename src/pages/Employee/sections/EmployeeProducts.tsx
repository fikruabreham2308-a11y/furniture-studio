import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Package,
  PackageCheck,
  AlertTriangle,
  ShoppingBag,
  Search,
  Eye,
  X,
  Plus,
  Minus,
  Filter,
  ChevronDown,
  Tag,
  CalendarDays,
  Boxes,
  PlusCircle,
  Upload,
} from 'lucide-react'
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, db } from '../../../config/firebase'
import './EmployeeProducts.css'

type ProductStatus = 'Available' | 'Low Stock' | 'Out of Stock'
type ApprovalStatus = 'pending' | 'approved' | 'rejected'

interface Product {
  id: number
  docId: string
  name: string
  category: string
  price: number
  stock: number
  sku: string
  image: string
  dateAdded: string
  status: ProductStatus
  approvalStatus: ApprovalStatus
}

const categories = [
  'All Categories',
  'Living Room',
  'Bedroom',
  'Dining Room',
  'Office Furniture',
  'Lighting',
  'Outdoor Furniture',
  'Home Decor',
  'Other',
]

const uploadCategories = categories.filter(
  (category) => category !== 'All Categories'
)

function getProductStatus(stock: number): ProductStatus {
  if (stock === 0) return 'Out of Stock'
  if (stock <= 5) return 'Low Stock'
  return 'Available'
}

function EmployeeProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [statusFilter, setStatusFilter] = useState('All')

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [stockInput, setStockInput] = useState('')
  const [savingStock, setSavingStock] = useState(false)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [newSubcategory, setNewSubcategory] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newStock, setNewStock] = useState('0')
  const [newDescription, setNewDescription] = useState('')
  const [newBadge, setNewBadge] = useState('')
  const [newFeatured, setNewFeatured] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [uploadingProduct, setUploadingProduct] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  // Load only this employee's Furniture Studio products.
  useEffect(() => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      setLoadError('Please sign in again to access product inventory.')
      setLoadingProducts(false)
      return
    }

    const productsQuery = query(
      collection(db, 'products'),
      where('ownerType', '==', 'platform'),
      where('uploadedBy', '==', currentUser.uid)
    )

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const loadedProducts: Product[] = snapshot.docs.map((productDoc) => {
          const data = productDoc.data()
          const stock = Math.max(0, Number(data.stock ?? 0))
          const createdAt = data.createdAt?.toDate?.()

          const approvalStatus: ApprovalStatus =
            data.status === 'approved'
              ? 'approved'
              : data.status === 'rejected'
                ? 'rejected'
                : 'pending'

          return {
            id: Number(data.id ?? productDoc.id) || 0,
            docId: productDoc.id,
            name: String(data.name ?? 'Untitled Product'),
            category: String(data.category ?? 'Other'),
            price: Number(data.price ?? 0),
            stock,
            sku: String(data.sku ?? `FS-PLT-${productDoc.id}`),
            image: String(data.image ?? ''),
            dateAdded: createdAt
              ? createdAt.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Recently added',
            status: getProductStatus(stock),
            approvalStatus,
          }
        })

        setProducts(loadedProducts)
        setLoadError('')
        setLoadingProducts(false)
      },
      (error) => {
        console.error('Employee products loading error:', error)
        setLoadError(error.message)
        setLoadingProducts(false)
      }
    )

    return unsubscribe
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search)

      const matchesCategory =
        categoryFilter === 'All Categories' ||
        product.category === categoryFilter

      const matchesStatus =
        statusFilter === 'All' || product.status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, searchTerm, categoryFilter, statusFilter])

  const totalProducts = products.length

  const availableProducts = products.filter(
    (product) => product.status === 'Available'
  ).length

  const lowStockProducts = products.filter(
    (product) => product.status === 'Low Stock'
  ).length

  const outOfStockProducts = products.filter(
    (product) => product.status === 'Out of Stock'
  ).length

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  )

  const formatCurrency = (amount: number) =>
    `ETB ${amount.toLocaleString('en-US')}`

  const openProductDetails = (product: Product) => {
    setSelectedProduct(product)
    setStockInput(String(product.stock))
  }

  // Save stock changes in Firestore.
  const updateStock = async () => {
    if (!selectedProduct) return

    const newStockValue = Number(stockInput)

    if (
      stockInput.trim() === '' ||
      !Number.isInteger(newStockValue) ||
      newStockValue < 0
    ) {
      window.alert('Please enter a valid stock quantity (0 or greater).')
      return
    }

    try {
      setSavingStock(true)

      await updateDoc(doc(db, 'products', selectedProduct.docId), {
        stock: newStockValue,
        updatedAt: serverTimestamp(),
      })

      window.alert('Product stock updated successfully.')
    } catch (error) {
      console.error('Stock update failed:', error)
      window.alert(
        error instanceof Error
          ? error.message
          : 'Unable to update product stock.'
      )
    } finally {
      setSavingStock(false)
    }
  }

  const resetAddForm = () => {
    setNewName('')
    setNewCategory('')
    setNewSubcategory('')
    setNewPrice('')
    setNewStock('0')
    setNewDescription('')
    setNewBadge('')
    setNewFeatured(false)
    setSelectedImage(null)

    const imageInput = document.getElementById(
      'employee-product-image'
    ) as HTMLInputElement | null

    if (imageInput) imageInput.value = ''
  }

  // Upload a new Furniture Studio product.
  const handleAddProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setFormError('')
    setFormSuccess('')

    const currentUser = auth.currentUser

    if (!currentUser) {
      setFormError('Your session has expired. Please sign in again.')
      return
    }

    const price = Number(newPrice)
    const stock = Number(newStock)

    if (!newName.trim() || !newCategory || !newSubcategory.trim()) {
      setFormError('Please complete the product name, category, and subcategory.')
      return
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Please enter a valid product price.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Please enter a valid stock quantity.')
      return
    }

    if (!newDescription.trim()) {
      setFormError('Please enter a product description.')
      return
    }

    if (!selectedImage) {
      setFormError('Please select a product image.')
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(selectedImage.type)) {
      setFormError('Only JPG, PNG, and WEBP images are allowed.')
      return
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setFormError('Image size must not exceed 5 MB.')
      return
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      setFormError('Cloudinary configuration is missing.')
      return
    }

    try {
      setUploadingProduct(true)

      const uploadData = new FormData()
      uploadData.append('file', selectedImage)
      uploadData.append('upload_preset', uploadPreset)

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: 'POST',
          body: uploadData,
        }
      )

      const uploadResult: {
        secure_url?: string
        error?: { message?: string }
      } = await uploadResponse.json()

      if (!uploadResponse.ok || !uploadResult.secure_url) {
        throw new Error(
          uploadResult.error?.message || 'Cloudinary image upload failed.'
        )
      }

      const productId = Date.now()
      const sku = `FS-PLT-${productId}`

      await setDoc(doc(db, 'products', String(productId)), {
        id: productId,
        name: newName.trim(),
        category: newCategory,
        subcategory: newSubcategory.trim(),
        price,
        rating: 0,
        reviews: 0,
        image: uploadResult.secure_url,
        description: newDescription.trim(),
        ...(newBadge ? { badge: newBadge } : {}),
        isFeatured: newFeatured,
        stock,
        sku,
        ownerType: 'platform',
        uploadedBy: currentUser.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
      })

      setFormSuccess('Product submitted successfully for Admin approval.')
      resetAddForm()
      setShowAddForm(false)
    } catch (error) {
      console.error('Product upload failed:', error)
      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to upload product. Please try again.'
      )
    } finally {
      setUploadingProduct(false)
    }
  }

  const stats = [
    {
      label: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'gold',
    },
    {
      label: 'Available',
      value: availableProducts,
      icon: PackageCheck,
      color: 'green',
    },
    {
      label: 'Low Stock',
      value: lowStockProducts,
      icon: AlertTriangle,
      color: 'orange',
    },
    {
      label: 'Out of Stock',
      value: outOfStockProducts,
      icon: ShoppingBag,
      color: 'red',
    },
  ]

  return (
    <section className="employee-products-section">
      <div className="employee-products-heading">
        <div>
          <span className="employee-products-eyebrow">
            WORKSPACE / PRODUCT MANAGEMENT
          </span>
          <h1>Product Management</h1>
          <p>
            Monitor furniture products, review inventory, and manage stock
            availability.
          </p>
        </div>

        <div className="employee-products-date">
          <CalendarDays size={17} />
          <span>{new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}</span>
        </div>
      </div>

      {formSuccess && (
        <div className="employee-product-feedback success">
          {formSuccess}
        </div>
      )}

      <div className="employee-products-stats">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article className="employee-product-stat" key={stat.label}>
              <div className={`employee-product-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
              </div>
            </article>
          )
        })}
      </div>

      <div className="employee-inventory-summary">
        <div className="employee-inventory-summary-icon">
          <Boxes size={23} />
        </div>

        <div>
          <span>Total Inventory Units</span>
          <h2>{totalStock.toLocaleString('en-US')} Units</h2>
          <p>Combined stock quantity across your Furniture Studio products</p>
        </div>
      </div>

      <div className="employee-products-panel">
        <div className="employee-products-panel-heading">
          <div>
            <h2>Product Inventory</h2>
            <p>Review products and update available stock quantities.</p>
          </div>

          <div className="employee-products-heading-actions">
            <span className="employee-products-count">
              {filteredProducts.length} Products
            </span>

            <button
              type="button"
              className="employee-product-add-button"
              onClick={() => {
                setShowAddForm((current) => !current)
                setFormError('')
              }}
            >
              <PlusCircle size={17} />
              Add Product
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            className="employee-product-add-form"
            onSubmit={handleAddProduct}
          >
            <h3>Add Furniture Studio Product</h3>
            <p>New products must be approved by Admin before appearing in the Shop.</p>

            {formError && (
              <div className="employee-product-feedback error">
                {formError}
              </div>
            )}

            <div className="employee-product-form-grid">
              <label>
                Product Name *
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Enter product name"
                  required
                />
              </label>

              <label>
                Category *
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {uploadCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Subcategory *
                <input
                  value={newSubcategory}
                  onChange={(e) => setNewSubcategory(e.target.value)}
                  placeholder="e.g. Sofa, Wardrobe, Desk"
                  required
                />
              </label>

              <label>
                Price (ETB) *
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  required
                />
              </label>

              <label>
                Initial Stock *
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  required
                />
              </label>

              <label>
                Badge
                <select
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                >
                  <option value="">No badge</option>
                  <option value="New Arrival">New Arrival</option>
                  <option value="Best Seller">Best Seller</option>
                  <option value="Sale">Sale</option>
                  <option value="Limited Edition">Limited Edition</option>
                </select>
              </label>

              <label className="employee-product-full-width">
                Description *
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe the furniture product..."
                  rows={4}
                  required
                />
              </label>

              <label className="employee-product-full-width">
                Product Image * (JPG, PNG, WEBP — max 5 MB)
                <input
                  id="employee-product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setSelectedImage(e.target.files?.[0] ?? null)
                  }
                  required
                />
              </label>

              <label className="employee-product-featured">
                <input
                  type="checkbox"
                  checked={newFeatured}
                  onChange={(e) => setNewFeatured(e.target.checked)}
                />
                Mark as Featured Product
              </label>
            </div>

            <div className="employee-product-form-actions">
              <button
                type="button"
                className="employee-product-cancel-button"
                onClick={() => {
                  setShowAddForm(false)
                  setFormError('')
                  resetAddForm()
                }}
                disabled={uploadingProduct}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="employee-product-submit-button"
                disabled={uploadingProduct}
              >
                <Upload size={17} />
                {uploadingProduct ? 'Uploading...' : 'Submit for Approval'}
              </button>
            </div>
          </form>
        )}

        <div className="employee-products-toolbar">
          <div className="employee-products-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="employee-products-filter">
            <Tag size={16} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>

          <div className="employee-products-filter">
            <Filter size={16} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {loadError && (
          <div className="employee-product-feedback error">
            {loadError}
          </div>
        )}

        <div className="employee-products-table-wrapper">
          {loadingProducts ? (
            <div className="employee-products-empty">
              <Package size={36} />
              <h3>Loading products...</h3>
              <p>Please wait while your inventory is loaded.</p>
            </div>
          ) : (
            <>
              <table className="employee-products-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>SKU</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>STOCK</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.docId}>
                      <td>
                        <div className="employee-product-identity">
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.style.visibility = 'hidden'
                            }}
                          />
                          <strong>{product.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="employee-product-sku">
                          {product.sku}
                        </span>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        <strong className="employee-product-price">
                          {formatCurrency(product.price)}
                        </strong>
                      </td>

                      <td>
                        <strong className="employee-product-stock">
                          {product.stock}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`employee-product-status ${product.status
                            .toLowerCase()
                            .replaceAll(' ', '-')}`}
                        >
                          <span />
                          {product.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="employee-product-view"
                          onClick={() => openProductDetails(product)}
                          title="View and update product"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <div className="employee-products-empty">
                  <Package size={36} />
                  <h3>No products found</h3>
                  <p>
                    {products.length === 0
                      ? 'You have not uploaded any Furniture Studio products yet.'
                      : 'Try changing your search or filter options.'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedProduct && (
        <div
          className="employee-product-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="employee-product-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="employee-product-modal-header">
              <div>
                <span>PRODUCT INFORMATION</span>
                <h2>Product Details</h2>
              </div>

              <button
                className="employee-product-modal-close"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="employee-product-modal-body">
              <img
                className="employee-product-modal-image"
                src={selectedProduct.image}
                alt={selectedProduct.name}
                onError={(e) => {
                  e.currentTarget.style.visibility = 'hidden'
                }}
              />

              <h3>{selectedProduct.name}</h3>

              <span className="employee-product-modal-category">
                {selectedProduct.category}
              </span>

              <div className="employee-product-modal-details">
                <div>
                  <span>Product SKU</span>
                  <strong>{selectedProduct.sku}</strong>
                </div>

                <div>
                  <span>Product Price</span>
                  <strong>{formatCurrency(selectedProduct.price)}</strong>
                </div>

                <div>
                  <span>Date Added</span>
                  <strong>{selectedProduct.dateAdded}</strong>
                </div>

                <div>
                  <span>Current Stock</span>
                  <strong>{selectedProduct.stock} Units</strong>
                </div>

                <div className="employee-product-full-width">
                  <span>Admin Approval Status</span>
                  <strong>
                    {selectedProduct.approvalStatus.toUpperCase()}
                  </strong>
                </div>
              </div>

              <div className="employee-product-stock-editor">
                <label htmlFor="employee-product-stock">
                  Update Stock Quantity
                </label>

                <div className="employee-product-stock-input">
                  <button
                    type="button"
                    onClick={() =>
                      setStockInput((current) =>
                        String(Math.max(0, Number(current || 0) - 1))
                      )
                    }
                    aria-label="Decrease stock"
                  >
                    <Minus size={16} />
                  </button>

                  <input
                    id="employee-product-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={stockInput}
                    onChange={(e) => setStockInput(e.target.value)}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setStockInput((current) =>
                        String(Number(current || 0) + 1)
                      )
                    }
                    aria-label="Increase stock"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <p>
                  Stock status updates automatically: 0 = Out of Stock,
                  1–5 = Low Stock, above 5 = Available.
                </p>

                <button
                  className="employee-product-save-stock"
                  onClick={updateStock}
                  disabled={savingStock}
                >
                  {savingStock ? 'Saving...' : 'Save Stock Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default EmployeeProducts