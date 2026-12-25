import {
  useState,
  useEffect,
  type FormEvent,
  type ChangeEvent,
} from 'react'

import { useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  Moon,
  Sun,
  Package,
  PlusCircle,
  ShoppingBag,
  Warehouse,
  ChartNoAxesCombined,
  Wallet,
  FileBarChart,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ArrowUpRight,
  TrendingUp,
  Clock3,
  Sofa,
  ChevronDown,
  CircleDollarSign,
  Users,
  CalendarDays,
  BarChart3,
  UploadCloud,
  Trash2,
  Eye,
  Star,
  CheckCircle2,
  ImagePlus,
  Save,
  MapPin,
  Mail,
  Phone,
  AlertTriangle,
  Download,
  PackageCheck,
} from 'lucide-react'

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'

import { auth, db } from '../config/firebase'

import { logoutUser } from '../services/authService'

import type { Product } from '../types'

import './SellerDashboard.css'

// TYPES
type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'

interface SellerOrder {
  id: string
  orderNumber: string
  customerId: string
  customer: string
  product: string
  date: string
  amount: number
  quantity?: number
  status: OrderStatus
}

interface ProductFormData {
  name: string
  category: string
  subcategory: string
  price: string
  description: string
  badge: string
  isFeatured: boolean
  image: string
}

interface StoreForm {
  storeName: string
  description: string
  email: string
  phone: string
  location: string
}

// NAVIGATION
const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'My Products', icon: Package },
  { name: 'Add New Product', icon: PlusCircle },
  { name: 'My Orders', icon: ShoppingBag },
  { name: 'Inventory', icon: Warehouse },
  { name: 'Sales & Analytics', icon: ChartNoAxesCombined },
]

const businessNavigation = [
  { name: 'Earnings', icon: Wallet },
  { name: 'Reports', icon: FileBarChart },
  { name: 'Store Settings', icon: Settings },
]

// SAMPLE SALES
const weeklySales = [
  { day: 'Mon', value: 42 },
  { day: 'Tue', value: 65 },
  { day: 'Wed', value: 48 },
  { day: 'Thu', value: 82 },
  { day: 'Fri', value: 58 },
  { day: 'Sat', value: 95 },
  { day: 'Sun', value: 72 },
]

const initialFormData: ProductFormData = {
  name: '',
  category: '',
  subcategory: '',
  price: '',
  description: '',
  badge: '',
  isFeatured: false,
  image: '',
}

const initialStoreForm: StoreForm = {
  storeName: 'Furniture Studio Store',
  description: 'Quality furniture for beautiful living spaces.',
  email: '',
  phone: '',
  location: '',
}

// FORMATTERS
function formatPrice(price: number) {
  return `ETB ${price.toLocaleString('en-US')}`
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function SellerDashboard() {
  const navigate = useNavigate()

  // GENERAL STATE
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [reportPeriod, setReportPeriod] = useState('week')

  // DARK MODE STATE
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('seller-dashboard-theme') === 'dark'
  })

  // SAVE THE SELECTED THEME
  useEffect(() => {
    localStorage.setItem(
      'seller-dashboard-theme',
      isDarkMode ? 'dark' : 'light'
    )
  }, [isDarkMode])

  // PRODUCTS
  const [products, setProducts] = useState<Product[]>([])
  const [inventoryStocks, setInventoryStocks] = useState<Record<number, number>>({})
  const [editingStockId, setEditingStockId] = useState<number | null>(null)
  const [stockInput, setStockInput] = useState('')
  const [, setLoadingProducts] = useState(true)
  const [, setProductsError] = useState('')

  // LOAD SELLER PRODUCTS FROM FIRESTORE
  useEffect(() => {
    let isMounted = true

    const loadProducts = async () => {
      const currentUser = auth.currentUser

      if (!currentUser) {
        if (isMounted) {
          setProducts([])
          setInventoryStocks({})
          setLoadingProducts(false)
        }
        return
      }

      try {
        setLoadingProducts(true)
        setProductsError('')

        const productsQuery = query(
          collection(db, 'products'),
          where('sellerId', '==', currentUser.uid)
        )

        const snapshot = await getDocs(productsQuery)

        const loadedStocks: Record<number, number> = {}

        const loadedProducts: Product[] = snapshot.docs.map((item) => {
          const data = item.data()
          const productId = Number(data.id ?? item.id)

          const savedStock = Number(
            data.stock ?? data.inventory ?? 0
          )

          loadedStocks[productId] =
            Number.isFinite(savedStock) && savedStock >= 0
              ? savedStock
              : 0

          return {
            id: productId,
            name: String(data.name ?? ''),
            category: String(data.category ?? ''),
            subcategory: String(data.subcategory ?? ''),
            price: Number(data.price ?? 0),
            rating: Number(data.rating ?? 0),
            reviews: Number(data.reviews ?? 0),
            image: String(data.image ?? ''),
            description: String(data.description ?? ''),
            ...(data.badge ? { badge: String(data.badge) } : {}),
            isFeatured: Boolean(data.isFeatured),
          }
        })

        if (isMounted) {
          setProducts(loadedProducts)
          setInventoryStocks(loadedStocks)
        }
      } catch (error) {
        console.error('Failed to load seller products:', error)

        if (isMounted) {
          setProductsError(
            'Unable to load your products. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoadingProducts(false)
        }
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [])

  // PRODUCT FORM
  const [formData , setFormData] =
  useState<ProductFormData>(initialFormData)
  const [imageName, setImageName] = useState('')
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [savingProduct, setSavingProduct] = useState(false)

  // ORDERS
  const [orders, setOrders] = useState<SellerOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [ordersError, setOrdersError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [orderStatusFilter, setOrderStatusFilter] = useState('All')
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

  // STORE SETTINGS STATE
  const [storeForm, setStoreForm] = useState<StoreForm>(() => ({
    ...initialStoreForm,
    email: auth.currentUser?.email ?? '',
  }))
  const [storeSaved, setStoreSaved] = useState(false)
  const [storeError, setStoreError] = useState('')
  const [loadingStore, setLoadingStore] = useState(true)
  const [savingStore, setSavingStore] = useState(false)

 
  // LOAD SELLER ORDERS FROM FIRESTORE IN REAL TIME
  useEffect(() => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      setOrders([])
      setOrdersError('Please sign in again to load your orders.')
      setLoadingOrders(false)
      return
    }

    setLoadingOrders(true)
    setOrdersError('')

    const ordersQuery = query(
      collection(db, 'sellerOrders'),
      where('sellerId', '==', currentUser.uid)
    )

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const validStatuses: OrderStatus[] = [
          'Processing',
          'Shipped',
          'Delivered',
          'Cancelled',
        ]

        const loadedOrders: SellerOrder[] = snapshot.docs.map((item) => {
          const data = item.data()

          const status = validStatuses.includes(data.status)
            ? (data.status as OrderStatus)
            : 'Processing'

          const createdAt = data.createdAt?.toDate?.()

          const orderDate =
            data.date ??
            (createdAt instanceof Date
              ? createdAt.toLocaleDateString('en-US')
              : 'Date unavailable')

          return {
            id: item.id,
            orderNumber: String(data.orderId ?? item.id),
            customerId: String(data.customerId ?? ''),
            customer: String(data.customer ?? 'Customer'),
            product: String(data.product ?? 'Product'),
            date: String(orderDate),
            amount: Number(data.amount ?? 0),
            quantity: Number(data.quantity ?? 1),
            status,
          }
        })

        setOrders(loadedOrders)
        setLoadingOrders(false)
        setOrdersError('')
      },
      (error) => {
        console.error('Failed to listen to seller orders:', error)
        setOrdersError('Unable to load your orders. Please try again.')
        setLoadingOrders(false)
      }
    )

    return () => {
      unsubscribe()
    }
  }, [])


  // LOAD SELLER STORE SETTINGS FROM FIRESTORE
  useEffect(() => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      setLoadingStore(false)
      return
    }

    let isMounted = true
    setLoadingStore(true)

    const loadStore = async () => {
      try {
        const storeSnapshot = await getDoc(
          doc(db, 'stores', currentUser.uid)
        )

        if (!isMounted) return

        if (storeSnapshot.exists()) {
          const data = storeSnapshot.data()

          setStoreForm({
            storeName: String(data.storeName ?? initialStoreForm.storeName),
            description: String(data.description ?? initialStoreForm.description),
            email: String(data.email ?? currentUser.email ?? ''),
            phone: String(data.phone ?? ''),
            location: String(data.location ?? ''),
          })
        } else {
          setStoreForm({
            ...initialStoreForm,
            email: currentUser.email ?? '',
          })
        }
      } catch (error) {
        console.error('Failed to load store settings:', error)

        if (isMounted) {
          setStoreError('Unable to load your store settings.')
        }
      } finally {
        if (isMounted) {
          setLoadingStore(false)
        }
      }
    }

    void loadStore()

    return () => {
      isMounted = false
    }
  }, [])

  // SELLER INFORMATION
  const sellerName =
    auth.currentUser?.displayName || 'Furniture Seller'

  const initials = sellerName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  // NAVIGATION
  const handleNavigation = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
    setSearchTerm('')
    setFormError('')
    setFormSuccess('')
    setStoreSaved(false)
    setSelectedOrderId(null)
    setEditingStockId(null)
    setStockInput('')
  }

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      await logoutUser()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Seller logout failed:', error)
      window.alert('Unable to log out. Please try again.')
      setLoggingOut(false)
    }
  }

  // PRODUCT FORM INPUT
  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleFeaturedChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((current) => ({
      ...current,
      isFeatured: event.target.checked,
    }))
  }

  // IMAGE UPLOAD / PREVIEW
  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image size must be less than 5MB.')
      event.target.value = ''
      return
    }

    // Keep the original file for the Cloudinary upload.
    setSelectedImageFile(file)

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((current) => ({
          ...current,
          image: reader.result as string,
        }))

        setImageName(file.name)
        setFormError('')
      }
    }

    reader.onerror = () => {
      setSelectedImageFile(null)
      setFormData((current) => ({
        ...current,
        image: '',
      }))
      setImageName('')
      setFormError('Unable to read this image.')
    }

    reader.readAsDataURL(file)
  }

  // ADD PRODUCT TO FIRESTORE USING CLOUDINARY
  const handleAddProduct = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setFormError('')
    setFormSuccess('')

    if (
      !formData.name.trim() ||
      !formData.category.trim() ||
      !formData.subcategory.trim() ||
      !formData.price ||
      !formData.description.trim()
    ) {
      setFormError('Please complete all required fields.')
      return
    }

    const price = Number(formData.price)

    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Please enter a valid product price.')
      return
    }

    if (!selectedImageFile) {
      setFormError('Please upload a product image.')
      return
    }

    const currentUser = auth.currentUser

    if (!currentUser) {
      setFormError('Please sign in before adding a product.')
      return
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      setFormError(
        'Cloudinary configuration is missing. Please check your .env file.'
      )
      return
    }

    const productId = Date.now()

    try {
      setSavingProduct(true)

      // Upload the selected image to Cloudinary.
      const uploadData = new FormData()
      uploadData.append('file', selectedImageFile)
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
        error?: {
          message?: string
        }
      } = await uploadResponse.json()

      if (!uploadResponse.ok || !uploadResult.secure_url) {
        throw new Error(
          uploadResult.error?.message ||
          'Cloudinary image upload failed.'
        )
      }

      // Use the public HTTPS URL returned by Cloudinary.
      const imageUrl = uploadResult.secure_url

      // Prepare the product data.
      const newProduct: Product = {
        id: productId,
        name: formData.name.trim(),
        category: formData.category.trim(),
        subcategory: formData.subcategory.trim(),
        price,
        rating: 0,
        reviews: 0,
        image: imageUrl,
        description: formData.description.trim(),
        ...(formData.badge.trim()
          ? { badge: formData.badge.trim() }
          : {}),
        isFeatured: formData.isFeatured,
      }

      // Save the product in Firestore.
      // New seller products must wait for Admin approval.
      await setDoc(
        doc(db, 'products', String(productId)),
        {
          ...newProduct,
          sellerId: currentUser.uid,
          status: 'pending',
          createdAt: serverTimestamp(),
        }
      )

      // Update the dashboard after Firestore confirms the save.
      setProducts((current) => [
        newProduct,
        ...current,
      ])

      setInventoryStocks((current) => ({
        ...current,
        [newProduct.id]: 0,
      }))

      // Reset the product form.
      setFormData(initialFormData)
      setSelectedImageFile(null)
      setImageName('')

      const fileInput = document.getElementById(
        'product-image'
      ) as HTMLInputElement | null

      if (fileInput) {
        fileInput.value = ''
      }

      setFormSuccess(
        'Product submitted successfully! It is waiting for admin approval.'
      )

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    } catch (error) {
      console.error('Product upload failed:', error)

      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to save your product. Please check Firebase and try again.'
      )
    } finally {
      setSavingProduct(false)
    }
  }

  // DELETE PRODUCT FROM FIRESTORE
  const handleDeleteProduct = async (productId: number) => {
    if (!window.confirm('Are you sure you want to remove this product?')) {
      return
    }

    const currentUser = auth.currentUser

    if (!currentUser) {
      window.alert('Please sign in before deleting a product.')
      return
    }

    try {
      // Delete the actual Firestore document.
      await deleteDoc(
        doc(db, 'products', String(productId))
      )

      // Update the interface only after deletion succeeds.
      setProducts((current) =>
        current.filter((product) => product.id !== productId)
      )

      setInventoryStocks((current) => {
        const updated = { ...current }
        delete updated[productId]
        return updated
      })

      window.alert('Product deleted successfully.')
    } catch (error) {
      console.error('Failed to delete product:', error)

      window.alert(
        error instanceof Error
          ? error.message
          : 'Unable to delete this product. Please try again.'
      )
    }
  }

  // ORDERS FILTER
  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase()

    const matchesSearch =
      order.id.toLowerCase().includes(search) ||
      order.customer.toLowerCase().includes(search) ||
      order.product.toLowerCase().includes(search) ||
      order.status.toLowerCase().includes(search)

    const matchesStatus =
      orderStatusFilter === 'All' ||
      order.status === orderStatusFilter

    return matchesSearch && matchesStatus
  })

  // UPDATE ORDER
  const handleOrderStatusChange = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      setOrdersError('Please sign in again to update this order.')
      return
    }

    try {
      setUpdatingOrderId(orderId)
      setOrdersError('')

      await updateDoc(doc(db, 'sellerOrders', orderId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      })

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      )
    } catch (error) {
      console.error('Failed to update seller order:', error)

      setOrdersError(
        error instanceof Error
          ? error.message
          : 'Unable to update order status. Please try again.'
      )
    } finally {
      setUpdatingOrderId(null)
    }
  }

  // INVENTORY
  const totalStock = Object.values(inventoryStocks).reduce(
    (total, quantity) => total + quantity,
    0
  )

  const lowStockProducts = products.filter(
    (product) => (inventoryStocks[product.id] ?? 0) <= 5
  )

  const handleStockSave = async (productId: number) => {
    const quantity = Number(stockInput)

    if (!Number.isInteger(quantity) || quantity < 0) {
      window.alert('Enter a valid stock quantity (0 or higher).')
      return
    }

    const currentUser = auth.currentUser

    if (!currentUser) {
      window.alert('Please log in again to update your inventory.')
      return
    }

    const product = products.find(
      (item) => item.id === productId
    )

    if (!product) {
      window.alert('Product not found.')
      return
    }

    try {
      await updateDoc(
        doc(db, 'products', String(productId)),
        {
          stock: quantity,
          inventory: quantity,
          updatedAt: serverTimestamp(),
        }
      )

      setInventoryStocks((current) => ({
        ...current,
        [productId]: quantity,
      }))

      setEditingStockId(null)
      setStockInput('')

      window.alert('Stock quantity updated successfully.')
    } catch (error) {
      console.error('Failed to update product stock:', error)

      window.alert(
        error instanceof Error
          ? error.message
          : 'Unable to update stock. Please try again.'
      )
    }
  }

  // SALES CALCULATIONS - REAL FIREBASE DATA

// Exclude cancelled orders from revenue.
const validRevenueOrders = orders.filter(
  (order) => order.status !== 'Cancelled'
)

// Total revenue from the seller's non-cancelled order items.
   const totalSellerRevenue = validRevenueOrders.reduce(
  (total, order) => total + order.amount,
  0
)

// Count unique customer orders, not individual product documents.
const totalSellerOrders = new Set(
  orders.map((order) => order.orderNumber)
).size

// Count unique customers.
const totalSellerCustomers = new Set(
  orders
    .map((order) => order.customerId)
    .filter(Boolean)
).size

// Revenue from delivered orders.
const deliveredRevenue = orders
  .filter((order) => order.status === 'Delivered')
  .reduce((total, order) => total + order.amount, 0)

// Revenue from orders awaiting delivery.
const pendingRevenue = orders
  .filter(
    (order) =>
      order.status === 'Processing' ||
      order.status === 'Shipped'
  )
  .reduce((total, order) => total + order.amount, 0)

// Order status totals.
const deliveredOrders = orders.filter(
  (order) => order.status === 'Delivered'
).length

const cancelledOrders = orders.filter(
  (order) => order.status === 'Cancelled'
).length
const totalWeeklySales = weeklySales.reduce(
  (total, item) => total + item.value,
  0
)

  const averageSales = Math.round(
    totalWeeklySales / weeklySales.length
  )
  // STORE SETTINGS
  const handleStoreFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target
    setStoreForm((current) => ({
      ...current,
      [name]: value,
    }))
    setStoreSaved(false)
  }

  const handleStoreSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStoreError('')
    setStoreSaved(false)

    const currentUser = auth.currentUser

    if (!currentUser) {
      setStoreError('Please sign in again before saving your store settings.')
      return
    }

    if (!storeForm.storeName.trim()) {
      setStoreError('Please enter your store name.')
      return
    }

    try {
      setSavingStore(true)

      const storeRef = doc(db, 'stores', currentUser.uid)
      const existingStore = await getDoc(storeRef)

      const storeData = {
        sellerId: currentUser.uid,
        storeName: storeForm.storeName.trim(),
        description: storeForm.description.trim(),
        email: storeForm.email.trim(),
        phone: storeForm.phone.trim(),
        location: storeForm.location.trim(),
        updatedAt: serverTimestamp(),
        ...(!existingStore.exists()
          ? { createdAt: serverTimestamp() }
          : {}),
      }

      await setDoc(storeRef, storeData, { merge: true })
      setStoreSaved(true)
    } catch (error) {
      console.error('Failed to save store settings:', error)

      setStoreError(
        error instanceof Error
          ? error.message
          : 'Unable to save store settings. Please try again.'
      )
    } finally {
      setSavingStore(false)
    }
  }

  return (
    <main
      className="seller-dashboard"
      data-theme={isDarkMode ? 'dark' : 'light'}
    >
      {sidebarOpen && (
        <button
          className="seller-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`seller-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="seller-sidebar-brand">
          <div className="seller-brand-icon">
            <Sofa size={23} />
          </div>

          <div className="seller-brand-text">
            <strong>FURNITURE</strong>
            <span>STUDIO SELLER</span>
          </div>

          <button
            className="seller-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="seller-store-label">SELLER WORKSPACE</div>

        <nav className="seller-navigation">
          <span className="seller-nav-heading">MAIN MENU</span>

          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`seller-nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </button>
            )
          })}

          <span className="seller-nav-heading seller-business-heading">
            BUSINESS
          </span>

          {businessNavigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`seller-nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="seller-sidebar-bottom">
          <div className="seller-help-card">
            <div className="seller-help-icon">
              <Sofa size={20} />
            </div>
            <strong>Need assistance?</strong>
            <p>Our support team is ready to help your business grow.</p>
            <button onClick={() => navigate('/contact')} type="button">
              Contact Support
            </button>
          </div>

          <button
            className="seller-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={19} />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>

          <div className="seller-sidebar-copyright">
            Â© 2026 Furniture Studio
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <section className="seller-main">
        {/* TOPBAR */}
        <header className="seller-topbar">
          <div className="seller-topbar-left">
            <button
              className="seller-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <span className="seller-topbar-label">SELLER WORKSPACE</span>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="seller-topbar-actions">
            <label className="seller-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search recent orders..."
                aria-label="Search orders"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>

            <button
              className="seller-notification-button"
              aria-label="Notifications"
              type="button"
              title="Notifications"
              onClick={() => window.alert('You have no new notifications.')}
            >
              <Bell size={20} />
              <span />
            </button>

            <button
              className="seller-theme-toggle"
              type="button"
              onClick={() => setIsDarkMode((current) => !current)}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDarkMode}
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <div className="seller-topbar-profile">
              <div className="seller-avatar">{initials}</div>
              <div className="seller-profile-text">
                <strong>{sellerName}</strong>
                <span>Seller Account</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="seller-content">
          {/* DASHBOARD */}
          {activePage === 'Dashboard' && (
            <>
              <section className="seller-welcome">
                <div>
                  <span className="seller-eyebrow">YOUR BUSINESS AT A GLANCE</span>
                  <h2>Welcome back, {sellerName.split(' ')[0]}!</h2>
                  <p>Here is what is happening with your furniture store today.</p>
                </div>

                <div className="seller-welcome-date">
                  <Clock3 size={17} />
                  <span>{formatDate()}</span>
                </div>
              </section>

              <div className="seller-demo-notice">
                <span className="seller-demo-dot" />
                Preview dashboard â€” statistics and orders are sample data
                until Firebase integration is completed.
              </div>

              <section className="seller-stats-grid">
                <article className="seller-stat-card">
                  <div className="seller-stat-top">
                    <span>Total Revenue</span>
                    <div className="seller-stat-icon gold">
                      <CircleDollarSign size={21} />
                    </div>
                  </div>
                  <h3>{formatPrice(totalSellerRevenue)}</h3>
                  <div className="seller-stat-growth">
                    <TrendingUp size={15} />
                    <strong>12.8%</strong>
                    <span>vs last month</span>
                  </div>
                </article>

                <article className="seller-stat-card">
                  <div className="seller-stat-top">
                    <span>Total Orders</span>
                    <div className="seller-stat-icon blue">
                      <ShoppingBag size={21} />
                    </div>
                  </div>
                  <h3>{totalSellerOrders}</h3>
                  <div className="seller-stat-growth">
                    <TrendingUp size={15} />
                    <strong>8.2%</strong>
                    <span>vs last month</span>
                  </div>
                </article>

                <article className="seller-stat-card">
                  <div className="seller-stat-top">
                    <span>Total Products</span>
                    <div className="seller-stat-icon purple">
                      <Package size={21} />
                    </div>
                  </div>
                 <h3>{products.length}</h3>
                  <div className="seller-stat-caption">
                    <span>Products in your catalog</span>
                  </div>
                </article>

                <article className="seller-stat-card">
                  <div className="seller-stat-top">
                    <span>Customers</span>
                    <div className="seller-stat-icon green">
                      <Users size={21} />
                    </div>
                  </div>
                  <h3>{totalSellerCustomers}</h3>
                  <div className="seller-stat-growth">
                    <TrendingUp size={15} />
                    <strong>5.4%</strong>
                    <span>vs last month</span>
                  </div>
                </article>
              </section>

              <section className="seller-panel seller-orders-panel">
                <div className="seller-panel-heading seller-orders-heading">
                  <div>
                    <span className="seller-panel-eyebrow">ORDER MANAGEMENT</span>
                    <h3>Recent Orders</h3>
                    <p>Keep track of your latest customer purchases.</p>
                  </div>

                  <button
                    className="seller-view-all"
                    onClick={() => handleNavigation('My Orders')}
                    type="button"
                  >
                    View All
                    <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="seller-table-wrapper">
                  <table className="seller-orders-table">
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>CUSTOMER</th>
                        <th>PRODUCT</th>
                        <th>DATE</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingOrders && (
                        <tr>
                          <td colSpan={6} className="seller-empty-table">
                            Loading your orders...
                          </td>
                        </tr>
                      )}

                      {!loadingOrders && ordersError && (
                        <tr>
                          <td colSpan={6} className="seller-empty-table">
                            {ordersError}
                          </td>
                        </tr>
                      )}

                      {!loadingOrders && !ordersError && orders.slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td className="seller-order-id">{order.orderNumber}</td>
                          <td>{order.customer}</td>
                          <td>{order.product}</td>
                          <td className="seller-order-date">{order.date}</td>
                          <td className="seller-order-amount">
                            {formatPrice(order.amount)}
                          </td>
                          <td>
                            <span className={`seller-order-status status-${order.status.toLowerCase()}`}>
                              <span />
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {!loadingOrders && !ordersError && orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="seller-empty-table">
                            No orders available yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="seller-bottom-grid">
                <article className="seller-quick-card">
                  <div className="seller-quick-icon">
                    <PlusCircle size={22} />
                  </div>
                  <div>
                    <h3>Grow your catalog</h3>
                    <p>Add more furniture products to attract new customers.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigation('Add New Product')}
                  >
                    Add Product
                  </button>
                </article>

                <article className="seller-quick-card">
                  <div className="seller-quick-icon">
                    <FileBarChart size={22} />
                  </div>
                  <div>
                    <h3>Understand your business</h3>
                    <p>Review your sales and business performance reports.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigation('Reports')}
                  >
                    View Reports
                  </button>
                </article>
              </section>
            </>
          )}

          {/* ADD PRODUCT */}
          {activePage === 'Add New Product' && (
            <section className="seller-product-form-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">PRODUCT MANAGEMENT</span>
                  <h2>Add a New Product</h2>
                  <p>Add furniture to your store catalog and introduce it to customers.</p>
                </div>

                <button
                  className="seller-secondary-action"
                  type="button"
                  onClick={() => handleNavigation('My Products')}
                >
                  <Package size={17} />
                  View My Products
                </button>
              </div>

              {formSuccess && (
                <div className="seller-form-success">
                  <CheckCircle2 size={19} />
                  {formSuccess}
                </div>
              )}

              {formError && (
                <div className="seller-form-error">{formError}</div>
              )}

              <form className="seller-product-form" onSubmit={handleAddProduct}>
                <div className="seller-form-section-heading">
                  <div>
                    <span>01</span>
                    <div>
                      <h3>Product Information</h3>
                      <p>Enter the basic details of your furniture product.</p>
                    </div>
                  </div>
                </div>

                <div className="seller-form-grid">
                  <div className="seller-form-field seller-field-full">
                    <label htmlFor="product-name">Product Name <span>*</span></label>
                    <input
                      id="product-name"
                      name="name"
                      type="text"
                      placeholder="e.g. Modern Luxury Sofa"
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="seller-form-field">
                    <label htmlFor="product-category">Category <span>*</span></label>
                    <select
                      id="product-category"
                      name="category"
                      value={formData.category}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">Select category</option>
                      <option value="Living Room">Living Room</option>
                      <option value="Bedroom">Bedroom</option>
                      <option value="Dining Room">Dining Room</option>
                      <option value="Office Furniture">Office Furniture</option>
                      <option value="Lighting">Lighting</option>
                      <option value="Outdoor Furniture">Outdoor Furniture</option>
                      <option value="Home Decor">Home Decor</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="seller-form-field">
                    <label htmlFor="product-subcategory">Subcategory <span>*</span></label>
                    <input
                      id="product-subcategory"
                      name="subcategory"
                      type="text"
                      placeholder="e.g. Sofas, Chairs, Tables"
                      value={formData.subcategory}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="seller-form-field">
                    <label htmlFor="product-price">Price (ETB) <span>*</span></label>
                    <input
                      id="product-price"
                      name="price"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Enter product price"
                      value={formData.price}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  <div className="seller-form-field">
                    <label htmlFor="product-badge">Product Badge</label>
                    <select
                      id="product-badge"
                      name="badge"
                      value={formData.badge}
                      onChange={handleFormChange}
                    >
                      <option value="">No badge</option>
                      <option value="New Arrival">New Arrival</option>
                      <option value="Best Seller">Best Seller</option>
                      <option value="Sale">Sale</option>
                      <option value="Limited Edition">Limited Edition</option>
                    </select>
                  </div>

                  <div className="seller-form-field seller-field-full">
                    <label htmlFor="product-description">Product Description <span>*</span></label>
                    <textarea
                      id="product-description"
                      name="description"
                      rows={5}
                      placeholder="Describe the furniture, its materials, design, features, and benefits..."
                      value={formData.description}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="seller-form-divider" />

                <div className="seller-form-section-heading">
                  <div>
                    <span>02</span>
                    <div>
                      <h3>Product Image</h3>
                      <p>Upload a clear image of your furniture product.</p>
                    </div>
                  </div>
                </div>

                <div className="seller-upload-area">
                  {formData.image ? (
                    <div className="seller-upload-preview">
                      <img src={formData.image} alt="Product preview" />
                      <div className="seller-upload-preview-info">
                        <strong>{imageName || 'Product image'}</strong>
                        <span>Image ready to add</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData((current) => ({
                              ...current,
                              image: '',
                            }))
                            setSelectedImageFile(null)
                            setImageName('')

                            const fileInput = document.getElementById(
                              'product-image'
                            ) as HTMLInputElement | null

                            if (fileInput) {
                              fileInput.value = ''
                            }
                          }}
                        >
                          <Trash2 size={15} />
                          Remove image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="seller-upload-label" htmlFor="product-image">
                      <div className="seller-upload-icon">
                        <ImagePlus size={30} />
                      </div>
                      <strong>Click to upload product image</strong>
                      <span>PNG, JPG or WEBP Â· Maximum file size 5MB</span>
                      <div className="seller-upload-button">
                        <UploadCloud size={17} />
                        Choose Image
                      </div>
                    </label>
                  )}

                  <input
                    id="product-image"
                    className="seller-file-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageUpload}
                  />
                </div>

                <div className="seller-form-divider" />

                <div className="seller-featured-option">
                  <div className="seller-featured-icon">
                    <Star size={20} />
                  </div>
                  <div>
                    <strong>Feature this product</strong>
                    <p>Mark this product as featured in your catalog.</p>
                  </div>
                  <label className="seller-toggle">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={handleFeaturedChange}
                    />
                    <span />
                  </label>
                </div>

                <div className="seller-form-actions">
                  <button
                    type="button"
                    className="seller-cancel-button"
                    onClick={() => {
                      setFormData(initialFormData)
                      setSelectedImageFile(null)
                      setImageName('')
                      setFormError('')
                      setFormSuccess('')

                      const fileInput = document.getElementById(
                        'product-image'
                      ) as HTMLInputElement | null

                      if (fileInput) {
                        fileInput.value = ''
                      }
                    }}
                  >
                    Clear Form
                  </button>

                  <button
                    type="submit"
                    className="seller-submit-product"
                    disabled={savingProduct}
                  >
                    <PlusCircle size={18} />
                    {savingProduct ? 'Adding Product...' : 'Add Product'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* MY PRODUCTS */}
          {activePage === 'My Products' && (
            <section className="seller-my-products-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">PRODUCT MANAGEMENT</span>
                  <h2>My Products</h2>
                  <p>Manage the furniture products you have added to your store.</p>
                </div>

                <button
                  className="seller-add-product-button"
                  type="button"
                  onClick={() => handleNavigation('Add New Product')}
                >
                  <PlusCircle size={18} />
                  Add New Product
                </button>
              </div>

              <div className="seller-products-summary">
                <div>
                  <Package size={21} />
                  <div>
                    <span>Newly added products</span>
                    <strong>{products.length}</strong>
                  </div>
                </div>
              </div>

              {products.length === 0 ? (
                <div className="seller-products-empty">
                  <div><Package size={36} /></div>
                  <h3>No products added yet</h3>
                  <p>Your newly added products will appear here. Start building your furniture catalog today.</p>
                  <button
                    type="button"
                    onClick={() => handleNavigation('Add New Product')}
                  >
                    <PlusCircle size={18} />
                    Add Your First Product
                  </button>
                </div>
              ) : (
                <div className="seller-products-grid">
                  {products.map((product) => (
                    <article className="seller-product-card" key={product.id}>
                      <div className="seller-product-card-image">
                        <img src={product.image} alt={product.name} />
                        {product.badge && (
                          <span className="seller-product-badge">{product.badge}</span>
                        )}
                        {product.isFeatured && (
                          <span className="seller-featured-badge">
                            <Star size={12} />
                            Featured
                          </span>
                        )}
                      </div>

                      <div className="seller-product-card-body">
                        <span className="seller-product-category">
                          {product.category} / {product.subcategory}
                        </span>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>

                        <div className="seller-product-card-bottom">
                          <strong>{formatPrice(product.price)}</strong>
                          <div className="seller-product-actions">
                            <button
                              type="button"
                              title="View product image"
                              onClick={() => window.open(product.image, '_blank')}
                            >
                              <Eye size={17} />
                            </button>
                            <button
                              type="button"
                              title="Delete product"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* INVENTORY */}
          {activePage === 'Inventory' && (
            <section className="seller-my-products-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">STOCK MANAGEMENT</span>
                  <h2>Inventory</h2>
                  <p>Track stock levels and restock your furniture products.</p>
                </div>

                <div className="seller-products-summary">
                  <div>
                    <Warehouse size={21} />
                    <div>
                      <span>Total Stock Units</span>
                      <strong>{totalStock}</strong>
                    </div>
                  </div>
                  <div>
                    <AlertTriangle size={21} />
                    <div>
                      <span>Low Stock Items (&le; 5)</span>
                      <strong>{lowStockProducts.length}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="seller-panel seller-orders-panel">
                <div className="seller-table-wrapper">
                  <table className="seller-orders-table">
                    <thead>
                      <tr>
                        <th>PRODUCT</th>
                        <th>CATEGORY</th>
                        <th>PRICE</th>
                        <th>STOCK</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => {
                        const currentStock = inventoryStocks[product.id] ?? 0
                        const isEditing = editingStockId === product.id

                        return (
                          <tr key={product.id}>
                            <td>{product.name}</td>
                            <td>{product.category}</td>
                            <td className="seller-order-amount">
                              {formatPrice(product.price)}
                            </td>
                            <td>
                              {isEditing ? (
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={stockInput}
                                  onChange={(event) => setStockInput(event.target.value)}
                                  aria-label={`Stock quantity for ${product.name}`}
                                />
                              ) : (
                                <strong>{currentStock}</strong>
                              )}
                            </td>
                            <td>
                              {isEditing ? (
                                <div className="seller-product-actions">
                                  <button
                                    type="button"
                                    onClick={() => void handleStockSave(product.id)}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingStockId(null)
                                      setStockInput('')
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingStockId(product.id)
                                    setStockInput(String(currentStock))
                                  }}
                                >
                                  Update Stock
                                </button>
                              )}
                            </td>
                          </tr>
                        )
                      })}

                      {products.length === 0 && (
                        <tr>
                          <td colSpan={5} className="seller-empty-table">
                            No products available for inventory tracking.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* MY ORDERS */}
          {activePage === 'My Orders' && (
            <section className="seller-my-orders-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">ORDER MANAGEMENT</span>
                  <h2>My Orders</h2>
                  <p>Manage customer purchases and keep track of deliveries.</p>
                </div>
                <div className="seller-orders-total">
                  <ShoppingBag size={21} />
                  <div>
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                  </div>
                </div>
              </div>

              <div className="seller-order-summary-grid">
                {(['Processing', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map((status) => (
                  <article key={status}>
                    <span>{status}</span>
                    <strong>
                      {orders.filter((order) => order.status === status).length}
                    </strong>
                    {status === 'Processing' && <Clock3 size={20} />}
                    {status === 'Shipped' && <ShoppingBag size={20} />}
                    {status === 'Delivered' && <CheckCircle2 size={20} />}
                    {status === 'Cancelled' && <X size={20} />}
                  </article>
                ))}
              </div>

              <div className="seller-orders-toolbar">
                <div>
                  <h3>All Orders</h3>
                  <p>Search and manage your customer orders.</p>
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={(event) => setOrderStatusFilter(event.target.value)}
                  aria-label="Filter orders by status"
                >
                  <option value="All">All Orders</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="seller-panel seller-orders-panel">
                <div className="seller-table-wrapper">
                  <table className="seller-orders-table">
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>CUSTOMER</th>
                        <th>PRODUCT</th>
                        <th>DATE</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loadingOrders && (
                        <tr>
                          <td colSpan={7} className="seller-empty-table">
                            Loading your orders...
                          </td>
                        </tr>
                      )}

                      {!loadingOrders && ordersError && (
                        <tr>
                          <td colSpan={7} className="seller-empty-table">
                            {ordersError}
                          </td>
                        </tr>
                      )}

                      {!loadingOrders && !ordersError && filteredOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="seller-order-id">
                            {order.orderNumber}
                          </td>

                          <td>{order.customer}</td>
                          <td>{order.product}</td>

                          <td className="seller-order-date">
                            {order.date}
                          </td>

                          <td className="seller-order-amount">
                            {formatPrice(order.amount)}
                          </td>

                          <td>
                            <span className={`seller-order-status status-${order.status.toLowerCase()}`}>
                              <span />
                              {order.status}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="seller-order-view-button"
                              onClick={() => setSelectedOrderId(
                                selectedOrderId === order.id ? null : order.id
                              )}
                            >
                              <Eye size={16} />
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}

                      {!loadingOrders && !ordersError && filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={7} className="seller-empty-table">
                            No matching orders found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedOrderId && (() => {
                const selectedOrder = orders.find(
                  (order) => order.id === selectedOrderId
                )

                if (!selectedOrder) return null

                return (
                  <article className="seller-order-details">
                    <div className="seller-order-details-heading">
                      <div>
                        <span className="seller-panel-eyebrow">
                          ORDER INFORMATION
                        </span>
                        <h3>{selectedOrder.orderNumber}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(null)}
                        aria-label="Close order details"
                      >
                        <X size={19} />
                      </button>
                    </div>

                    <div className="seller-order-details-grid">
                      <div>
                        <span>Customer</span>
                        <strong>{selectedOrder.customer}</strong>
                      </div>

                      <div>
                        <span>Product</span>
                        <strong>{selectedOrder.product}</strong>
                      </div>

                      <div>
                        <span>Order Date</span>
                        <strong>{selectedOrder.date}</strong>
                      </div>

                      <div>
                        <span>Order Amount</span>
                        <strong>{formatPrice(selectedOrder.amount)}</strong>
                      </div>

                      <div>
                        <span>Quantity</span>
                        <strong>{selectedOrder.quantity ?? 1}</strong>
                      </div>
                    </div>

                    <div className="seller-order-status-control">
                      <label htmlFor="order-status">
                        Update Order Status
                      </label>

                      <select
                        id="order-status"
                        value={selectedOrder.status}
                        disabled={updatingOrderId === selectedOrder.id}
                        onChange={(event) => {
                          void handleOrderStatusChange(
                            selectedOrder.id,
                            event.target.value as OrderStatus
                          )
                        }}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      {updatingOrderId === selectedOrder.id && (
                        <span>Saving order status...</span>
                      )}
                    </div>

                    {ordersError && (
                      <p role="alert">{ordersError}</p>
                    )}
                  </article>
                )
              })()}
            </section>
          )}

          {/* SALES & ANALYTICS */}
          {activePage === 'Sales & Analytics' && (
            <section className="seller-analytics-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">BUSINESS PERFORMANCE</span>
                  <h2>Sales & Analytics</h2>
                  <p>Understand your revenue, orders, and sales performance.</p>
                </div>
                <div className="seller-report-period">
                  <CalendarDays size={17} />
                  <select
                    value={reportPeriod}
                    onChange={(event) => setReportPeriod(event.target.value)}
                    aria-label="Select analytics period"
                  >
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="year">This Year</option>
                  </select>
                </div>
              </div>

              <div className="seller-demo-notice">
               <span className="seller-demo-dot" />
                  Dashboard statistics and orders are connected to your Firebase seller account.
                </div>

              <div className="seller-report-stats">
                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon gold">
                    <CircleDollarSign size={22} />
                  </div>
                  <span>Order Value</span>
                  <h3>{formatPrice(totalSellerRevenue)}</h3>
                  <small>Revenue from your Firebase orders</small>
                </article>

                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon blue">
                    <ShoppingBag size={22} />
                  </div>
                  <span>Total Orders</span>
                  <h3>{totalSellerOrders}</h3>
                   <small>Unique customer orders</small>              
                </article>

                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon green">
                    <PackageCheck size={22} />
                  </div>
                  <span>Delivered Orders</span>
                  <h3>{deliveredOrders}</h3>
                  <small>Successfully delivered</small>
                </article>
              </div>

              <article className="seller-panel seller-report-chart-panel">
                <div className="seller-panel-heading">
                  <div>
                    <span className="seller-panel-eyebrow">SALES PERFORMANCE</span>
                    <h3>Weekly Sales Overview</h3>
                    <p>Daily sales activity from Monday to Sunday.</p>
                  </div>
                  <div className="seller-chart-legend">
                    <span />
                    Sales activity
                  </div>
                </div>

                <div className="seller-report-chart">
                  <div className="seller-chart-y-axis">
                    <span>100</span>
                    <span>75</span>
                    <span>50</span>
                    <span>25</span>
                    <span>0</span>
                  </div>

                  <div className="seller-report-chart-main">
                    <div className="seller-chart-grid-lines">
                      <span /><span /><span /><span /><span />
                    </div>

                    <div className="seller-report-bars">
                      {weeklySales.map((item) => (
                        <div className="seller-report-bar-column" key={item.day}>
                          <div className="seller-report-bar-track">
                            <div
                              className={`seller-report-bar ${item.value === 95 ? 'bar-highlight' : ''}`}
                              style={{ height: `${item.value}%` }}
                              title={`${item.value} sales units`}
                            >
                              <span className="seller-report-bar-tooltip">{item.value}</span>
                            </div>
                          </div>
                          <span className="seller-report-day">{item.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="seller-chart-footer">
                  <div><span>Total weekly sales</span><strong>{totalWeeklySales} units</strong></div>
                  <div><span>Best sales day</span><strong>Saturday</strong></div>
                  <div><span>Daily average</span><strong>{averageSales} units</strong></div>
                </div>
              </article>

              <div className="seller-analytics-bottom">
                <article className="seller-panel seller-analytics-info">
                  <span className="seller-panel-eyebrow">ORDER STATUS</span>
                  <h3>Order Performance</h3>
                  <div className="seller-analytics-metric">
                    <span>Delivered</span>
                    <strong>{deliveredOrders}</strong>
                  </div>
                  <div className="seller-analytics-metric">
                    <span>Cancelled</span>
                    <strong>{cancelledOrders}</strong>
                  </div>
                  <div className="seller-analytics-metric">
                    <span>Pending / Shipped</span>
                    <strong>{orders.filter((order) => order.status === 'Processing' || order.status === 'Shipped').length}</strong>
                  </div>
                </article>

                <article className="seller-panel seller-analytics-info">
                  <span className="seller-panel-eyebrow">REVENUE BREAKDOWN</span>
                  <h3>Order Revenue</h3>
                  <div className="seller-analytics-metric">
                    <span>Delivered revenue</span>
                    <strong>{formatPrice(deliveredRevenue)}</strong>
                  </div>
                  <div className="seller-analytics-metric">
                    <span>Pending revenue</span>
                    <strong>{formatPrice(pendingRevenue)}</strong>
                  </div>
                  <div className="seller-analytics-metric">
                    <span>Total order value</span>
                    <h3>{totalSellerOrders}</h3>
                  </div>
                </article>
              </div>
            </section>
          )}

          {/* EARNINGS */}
          {activePage === 'Earnings' && (
            <section className="seller-earnings-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">FINANCIAL OVERVIEW</span>
                  <h2>My Earnings</h2>
                  <p>Review your sales income and payment status.</p>
                </div>
                <button
                  className="seller-secondary-action"
                  type="button"
                  onClick={() => window.print()}
                >
                  <Download size={17} />
                  Print Summary
                </button>
              </div>

               <div className="seller-demo-notice">
                <span className="seller-demo-dot" />
              These reports are based on your actual Firebase seller data.
               </div>

              <div className="seller-earnings-cards">
                <article className="seller-earning-card earning-main">
                  <div className="seller-earning-icon">
                    <Wallet size={22} />
                  </div>
                  <span>Total Order Revenue</span>
                  <h3>{formatPrice(totalSellerRevenue)}</h3>
                  <p>Value of all sample orders</p>
                </article>

                <article className="seller-earning-card">
                  <div className="seller-earning-icon">
                    <CheckCircle2 size={22} />
                  </div>
                  <span>Delivered Revenue</span>
                  <h3>{formatPrice(deliveredRevenue)}</h3>
                  <p>Orders marked delivered</p>
                </article>

                <article className="seller-earning-card">
                  <div className="seller-earning-icon">
                    <Clock3 size={22} />
                  </div>
                  <span>Pending Order Value</span>
                  <h3>{formatPrice(pendingRevenue)}</h3>
                  <p>Processing and shipped orders</p>
                </article>
              </div>

              <div className="seller-earnings-note">
                <AlertTriangle size={20} />
                <div>
                  <strong>Payment verification is not connected yet.</strong>
                  <p>
                    A delivered order is not automatically proof that money has
                    been received. Actual available balance and payouts will be
                    calculated after secure payment integration.
                  </p>
                </div>
              </div>

              <article className="seller-panel seller-earnings-transactions">
                <div className="seller-panel-heading">
                  <div>
                    <span className="seller-panel-eyebrow">TRANSACTION HISTORY</span>
                    <h3>Order Revenue Details</h3>
                    <p>Review the value and status of each sample order.</p>
                  </div>
                </div>

                <div className="seller-table-wrapper">
                  <table className="seller-orders-table">
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>DESCRIPTION</th>
                        <th>DATE</th>
                        <th>AMOUNT</th>
                        <th>ORDER STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td className="seller-order-id">{order.id}</td>
                          <td>{order.product}</td>
                          <td className="seller-order-date">{order.date}</td>
                          <td className="seller-order-amount">{formatPrice(order.amount)}</td>
                          <td>
                            <span className={`seller-order-status status-${order.status.toLowerCase()}`}>
                              <span />
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="seller-empty-table">No transactions available.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </article>
            </section>
          )}

          {/* REPORTS */}
          {activePage === 'Reports' && (
            <section className="seller-reports-page">
              <div className="seller-reports-intro">
                <div>
                  <span className="seller-eyebrow">BUSINESS INSIGHTS</span>
                  <h2>Sales Reports</h2>
                  <p>Review your sales activity and understand your business performance.</p>
                </div>

                <div className="seller-report-period">
                  <CalendarDays size={17} />
                  <select
                    value={reportPeriod}
                    onChange={(event) => setReportPeriod(event.target.value)}
                    aria-label="Select report period"
                  >
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="year">This Year</option>
                  </select>
                </div>
              </div>

              <div className="seller-demo-notice">
                <span className="seller-demo-dot" />
                These report figures are sample data for the dashboard preview.
              </div>

              <div className="seller-report-stats">
                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon gold">
                    <CircleDollarSign size={22} />
                  </div>
                  <span>Total Revenue</span>
                  <h3>{formatPrice(totalSellerRevenue)}</h3>
                  <small>Revenue from your Firebase orders</small>
                  
                </article>

                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon blue">
                    <ShoppingBag size={22} />
                  </div>
                  <span>Total Orders</span>
                  <h3>{totalSellerOrders}</h3>
                  <small><TrendingUp size={14} />8.2% compared to previous period</small>
                </article>

                <article className="seller-report-stat">
                  <div className="seller-report-stat-icon green">
                    <BarChart3 size={22} />
                  </div>
                  <span>Average Daily Sales</span>
                  <h3>{averageSales} units</h3>
                  <small>Based on weekly sample data</small>
                </article>
              </div>

              <article className="seller-panel seller-report-chart-panel">
                <div className="seller-panel-heading">
                  <div>
                    <span className="seller-panel-eyebrow">SALES PERFORMANCE</span>
                    <h3>Weekly Sales Overview</h3>
                    <p>Daily sales activity from Monday to Sunday.</p>
                  </div>
                  <div className="seller-chart-legend">
                    <span />
                    Sales activity
                  </div>
                </div>

                <div className="seller-report-chart">
                  <div className="seller-chart-y-axis">
                    <span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>
                  </div>
                  <div className="seller-report-chart-main">
                    <div className="seller-chart-grid-lines">
                      <span /><span /><span /><span /><span />
                    </div>
                    <div className="seller-report-bars">
                      {weeklySales.map((item) => (
                        <div className="seller-report-bar-column" key={item.day}>
                          <div className="seller-report-bar-track">
                            <div
                              className={`seller-report-bar ${item.value === 95 ? 'bar-highlight' : ''}`}
                              style={{ height: `${item.value}%` }}
                              title={`${item.value} sales units`}
                            >
                              <span className="seller-report-bar-tooltip">{item.value}</span>
                            </div>
                          </div>
                          <span className="seller-report-day">{item.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="seller-chart-footer">
                  <div><span>Total weekly sales</span><strong>{totalWeeklySales} units</strong></div>
                  <div><span>Best sales day</span><strong>Saturday</strong></div>
                  <div><span>Daily average</span><strong>{averageSales} units</strong></div>
                </div>
              </article>

              <article className="seller-report-insight">
                <div className="seller-report-insight-icon">
                  <TrendingUp size={23} />
                </div>
                <div>
                  <strong>Your weekly sales insight</strong>
                  <p>
                    Saturday is currently your strongest sales day in this
                    sample report. Use this information to plan product
                    promotions and inventory.
                  </p>
                </div>
              </article>
            </section>
          )}

          {/* STORE SETTINGS */}
          {activePage === 'Store Settings' && (
            <section className="seller-store-settings-page">
              <div className="seller-product-page-heading">
                <div>
                  <span className="seller-eyebrow">STORE MANAGEMENT</span>
                  <h2>Store Settings</h2>
                  <p>Manage your furniture store information and contact details.</p>
                </div>
              </div>

              {loadingStore && (
                <div className="seller-demo-notice">
                  <span className="seller-demo-dot" />
                  Loading your store settings...
                </div>
              )}

              {storeError && (
                <div className="seller-form-error">{storeError}</div>
              )}

              {storeSaved && (
                <div className="seller-form-success">
                  <CheckCircle2 size={19} />
                  Your store settings have been saved successfully to Firebase.
                </div>
              )}

              <form className="seller-product-form seller-store-settings-form" onSubmit={handleStoreSave}>
                <div className="seller-form-section-heading">
                  <div>
                    <span>01</span>
                    <div>
                      <h3>Store Information</h3>
                      <p>Set the name and description customers see.</p>
                    </div>
                  </div>
                </div>

                <div className="seller-form-grid">
                  <div className="seller-form-field seller-field-full">
                    <label htmlFor="store-name">Store Name</label>
                    <input
                      id="store-name"
                      name="storeName"
                      value={storeForm.storeName}
                      onChange={handleStoreFormChange}
                      required
                      placeholder="Enter your store name"
                    />
                  </div>

                  <div className="seller-form-field seller-field-full">
                    <label htmlFor="store-description">Store Description</label>
                    <textarea
                      id="store-description"
                      name="description"
                      rows={4}
                      value={storeForm.description}
                      onChange={handleStoreFormChange}
                      placeholder="Tell customers about your store"
                    />
                  </div>
                </div>

                <div className="seller-form-divider" />

                <div className="seller-form-section-heading">
                  <div>
                    <span>02</span>
                    <div>
                      <h3>Contact Information</h3>
                      <p>Provide ways customers can contact your store.</p>
                    </div>
                  </div>
                </div>

                <div className="seller-form-grid">
                  <div className="seller-form-field">
                    <label htmlFor="store-email"><Mail size={15} /> Email Address</label>
                    <input
                      id="store-email"
                      name="email"
                      type="email"
                      value={storeForm.email}
                      onChange={handleStoreFormChange}
                      placeholder="store@example.com"
                    />
                  </div>

                  <div className="seller-form-field">
                    <label htmlFor="store-phone"><Phone size={15} /> Phone Number</label>
                    <input
                      id="store-phone"
                      name="phone"
                      type="tel"
                      value={storeForm.phone}
                      onChange={handleStoreFormChange}
                      placeholder="+251 9..."
                    />
                  </div>

                  <div className="seller-form-field seller-field-full">
                    <label htmlFor="store-location"><MapPin size={15} /> Store Location</label>
                    <input
                      id="store-location"
                      name="location"
                      value={storeForm.location}
                      onChange={handleStoreFormChange}
                      placeholder="City, area, or full address"
                    />
                  </div>
                </div>

                <div className="seller-form-actions">
                  <button
                    type="button"
                    className="seller-cancel-button"
                    onClick={() => {
                      const currentUser = auth.currentUser

                      setStoreForm({
                        ...initialStoreForm,
                        email: currentUser?.email ?? '',
                      })
                      setStoreSaved(false)
                      setStoreError('')
                    }}
                  >
                    Reset Changes
                  </button>

                  <button
                    type="submit"
                    className="seller-submit-product"
                    disabled={savingStore || loadingStore}
                  >
                    <Save size={18} />
                    {savingStore ? 'Saving...' : 'Save Store Settings'}
                  </button>
                </div>
              </form>

              <div className="seller-settings-notice">
                <AlertTriangle size={19} />
                <p>
                  Your store information is saved in Firebase and linked
                  to your seller account. You can update these details
                  whenever necessary.
                </p>
              </div>
            </section>
          )}

          {/* FOOTER */}
          <footer className="seller-dashboard-footer">
            <span>Â© 2026 Furniture Studio. All rights reserved.</span>
            <span>Seller Workspace</span>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default SellerDashboard
