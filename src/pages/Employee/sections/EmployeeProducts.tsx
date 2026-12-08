
import { useMemo, useState } from 'react'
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
  Armchair,
  Tag,
  CalendarDays,
  Boxes,
} from 'lucide-react'
import './EmployeeProducts.css'

type ProductStatus = 'Available' | 'Low Stock' | 'Out of Stock'

interface Product {
  id: number
  name: string
  category: string
  price: number
  stock: number
  sku: string
  image: string
  dateAdded: string
  status: ProductStatus
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'Modern Luxury Sofa',
    category: 'Living Room',
    price: 28500,
    stock: 12,
    sku: 'FS-SOF-001',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500',
    dateAdded: 'Nov 10, 2026',
    status: 'Available',
  },
  {
    id: 2,
    name: 'Wooden Dining Table',
    category: 'Dining Room',
    price: 18500,
    stock: 4,
    sku: 'FS-DIN-002',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500',
    dateAdded: 'Nov 12, 2026',
    status: 'Low Stock',
  },
  {
    id: 3,
    name: 'Luxury Bedroom Set',
    category: 'Bedroom',
    price: 45000,
    stock: 8,
    sku: 'FS-BED-003',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500',
    dateAdded: 'Nov 14, 2026',
    status: 'Available',
  },
  {
    id: 4,
    name: 'Office Executive Chair',
    category: 'Home Office',
    price: 6000,
    stock: 0,
    sku: 'FS-OFC-004',
    image: 'https://images.unsplash.com/photo-1505843490701-5be5d6a1a3a4?w=500',
    dateAdded: 'Nov 16, 2026',
    status: 'Out of Stock',
  },
  {
    id: 5,
    name: 'Minimalist Coffee Table',
    category: 'Living Room',
    price: 8500,
    stock: 3,
    sku: 'FS-LIV-005',
    image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=500',
    dateAdded: 'Nov 18, 2026',
    status: 'Low Stock',
  },
  {
    id: 6,
    name: 'Premium Wooden Wardrobe',
    category: 'Bedroom',
    price: 32000,
    stock: 15,
    sku: 'FS-BED-006',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500',
    dateAdded: 'Nov 20, 2026',
    status: 'Available',
  },
  {
    id: 7,
    name: 'Outdoor Garden Chair',
    category: 'Outdoor',
    price: 4500,
    stock: 0,
    sku: 'FS-OUT-007',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=500',
    dateAdded: 'Nov 22, 2026',
    status: 'Out of Stock',
  },
  {
    id: 8,
    name: 'Modern Study Desk',
    category: 'Home Office',
    price: 12500,
    stock: 9,
    sku: 'FS-OFC-008',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=500',
    dateAdded: 'Nov 24, 2026',
    status: 'Available',
  },
]

const categories = [
  'All Categories',
  'Living Room',
  'Bedroom',
  'Dining Room',
  'Home Office',
  'Outdoor',
]

function getProductStatus(stock: number): ProductStatus {
  if (stock === 0) return 'Out of Stock'
  if (stock <= 5) return 'Low Stock'
  return 'Available'
}

function EmployeeProducts() {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [stockInput, setStockInput] = useState('')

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

  const updateStock = () => {
    if (!selectedProduct) return

    const newStock = Number(stockInput)

    if (
      stockInput.trim() === '' ||
      !Number.isInteger(newStock) ||
      newStock < 0
    ) {
      window.alert('Please enter a valid stock quantity (0 or greater).')
      return
    }

    const updatedProduct = {
      ...selectedProduct,
      stock: newStock,
      status: getProductStatus(newStock),
    }

    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === selectedProduct.id ? updatedProduct : product
      )
    )

    setSelectedProduct(updatedProduct)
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
      {/* Page Header */}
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
          <span>November 27, 2026</span>
        </div>
      </div>

      {/* Statistics */}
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

      {/* Inventory Summary */}
      <div className="employee-inventory-summary">
        <div className="employee-inventory-summary-icon">
          <Boxes size={23} />
        </div>

        <div>
          <span>Total Inventory Units</span>
          <h2>{totalStock.toLocaleString('en-US')} Units</h2>
          <p>Combined stock quantity across all demonstration products</p>
        </div>
      </div>

      {/* Products Panel */}
      <div className="employee-products-panel">
        <div className="employee-products-panel-heading">
          <div>
            <h2>Product Inventory</h2>
            <p>Review products and update available stock quantities.</p>
          </div>

          <span className="employee-products-count">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* Search and Filters */}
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

        {/* Product Table */}
        <div className="employee-products-table-wrapper">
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
                <tr key={product.id}>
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
              <p>Try changing your search or filter options.</p>
            </div>
          )}
        </div>
      </div>

      {/* Product Details Modal */}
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
                >
                  Save Stock Changes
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
