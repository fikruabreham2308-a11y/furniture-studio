
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Wallet,
  Download,
  Package,
  Store,
  FileText,
  BarChart3,
  UserRound,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import './AnalyticsReports.css'

type Period = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly'

type Tab =
  | 'Overview'
  | 'Sales Analytics'
  | 'Product Analytics'
  | 'Seller Analytics'
  | 'Customer Analytics'
  | 'Order Analytics'
  | 'Reports Management'
  | 'Export Reports'

type FirestoreRecord = Record<string, any>

type ChartItem = {
  label: string
  revenue: number
  orders: number
}

type ProductReport = {
  name: string
  category: string
  sales: number
  revenue: number
  stock: number
}

type SellerReport = {
  name: string
  orders: number
  revenue: number
  rating: number | string
}

type CustomerReport = {
  name: string
  orders: number
  spending: number
  type: string
}

type OrderStatusReport = {
  status: string
  count: number
}

type CategoryReport = {
  name: string
  sales: number
  revenue: number
}

const money = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`

const toNumber = (value: unknown): number => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const getText = (value: unknown, fallback = ''): string => {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : fallback
}

const getOrderDate = (order: FirestoreRecord): Date | null => {
  const value =
    order.createdAt ??
    order.date ??
    order.updatedAt

  if (!value) return null

  if (value instanceof Date) return value

  if (typeof value?.toDate === 'function') {
    const date = value.toDate()
    return date instanceof Date && !Number.isNaN(date.getTime())
      ? date
      : null
  }

  if (typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  if (typeof value === 'string') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

const getOrderItems = (order: FirestoreRecord): FirestoreRecord[] => {
  return Array.isArray(order.items)
    ? order.items.filter(
        (item: unknown): item is FirestoreRecord =>
          typeof item === 'object' && item !== null,
      )
    : []
}

const getItemQuantity = (item: FirestoreRecord): number => {
  return Math.max(0, toNumber(item.quantity ?? item.qty))
}

const getItemRevenue = (item: FirestoreRecord): number => {
  const itemTotal = toNumber(
    item.itemTotal ??
    item.total ??
    item.subtotal,
  )

  if (itemTotal > 0) return itemTotal

  return (
    toNumber(item.price ?? item.unitPrice) *
    getItemQuantity(item)
  )
}

const getOrderRevenue = (order: FirestoreRecord): number => {
  const subtotal = toNumber(order.subtotal)

  if (subtotal > 0) return subtotal

  return getOrderItems(order).reduce(
    (sum, item) => sum + getItemRevenue(item),
    0,
  )
}

const getOrderStatus = (order: FirestoreRecord): string => {
  return getText(order.status, 'Unknown')
}

const getSellerId = (item: FirestoreRecord): string => {
  return getText(item.sellerId)
}

const getSellerName = (
  item: FirestoreRecord,
  sellerMap: Map<string, string>,
): string => {
  const sellerId = getSellerId(item)

  return (
    getText(item.sellerName) ||
    getText(item.seller) ||
    sellerMap.get(sellerId) ||
    sellerId ||
    'Unknown Seller'
  )
}

const getCustomerName = (order: FirestoreRecord): string => {
  return (
    getText(order.customerName) ||
    getText(order.customer?.fullName) ||
    getText(order.customer?.name) ||
    'Unknown Customer'
  )
}

const getCategory = (item: FirestoreRecord): string => {
  return getText(item.category, 'Uncategorized')
}

const isExternalSellerItem = (item: FirestoreRecord): boolean => {
  const sellerId = getSellerId(item)
  const ownershipStatus = getText(item.ownershipStatus).toLowerCase()

  if (!sellerId) return false

  if (
    ownershipStatus === 'pending_review' ||
    ownershipStatus === 'platform'
  ) {
    return false
  }

  return true
}

const isCurrentPeriod = (
  date: Date,
  period: Period,
): boolean => {
  const now = new Date()

  if (period === 'Daily') {
    return date.toDateString() === now.toDateString()
  }

  if (period === 'Weekly') {
    const start = new Date(now)
    const day = start.getDay()
    const difference = day === 0 ? 6 : day - 1

    start.setDate(now.getDate() - difference)
    start.setHours(0, 0, 0, 0)

    const end = new Date(start)
    end.setDate(start.getDate() + 7)

    return date >= start && date < end
  }

  if (period === 'Monthly') {
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    )
  }

  return date.getFullYear() === now.getFullYear()
}

const getChartLabel = (
  date: Date,
  period: Period,
): string => {
  if (period === 'Daily') {
    const hour = date.getHours()

    if (hour < 12) return 'Morning'
    if (hour < 17) return 'Afternoon'
    return 'Evening'
  }

  if (period === 'Weekly') {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
    })
  }

  if (period === 'Monthly') {
    return `Week ${Math.ceil(date.getDate() / 7)}`
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
  })
}

const getChartLabels = (period: Period): string[] => {
  if (period === 'Daily') {
    return ['Morning', 'Afternoon', 'Evening']
  }

  if (period === 'Weekly') {
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  }

  if (period === 'Monthly') {
    return ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']
  }

  return [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ]
}

export default function AnalyticsReports() {
  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [period, setPeriod] = useState<Period>('Weekly')
  const [reportPeriod, setReportPeriod] = useState<Period>('Monthly')
  const [reportType, setReportType] = useState('Sales Report')
  const [search, setSearch] = useState('')

  const [orders, setOrders] = useState<FirestoreRecord[]>([])
  const [products, setProducts] = useState<FirestoreRecord[]>([])
  const [users, setUsers] = useState<FirestoreRecord[]>([])

  const [loading, setLoading] = useState(true)
  const [firebaseError, setFirebaseError] = useState('')

  // Load live Firestore data.
  useEffect(() => {
    let ordersLoaded = false
    let productsLoaded = false
    let usersLoaded = false

    const updateLoading = () => {
      if (ordersLoaded && productsLoaded && usersLoaded) {
        setLoading(false)
      }
    }

    const handleError = (error: Error) => {
      console.error('Analytics Firebase error:', error)
      setFirebaseError(error.message)
      setLoading(false)
    }

    const unsubscribeOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        setOrders(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        )

        ordersLoaded = true
        updateLoading()
      },
      handleError,
    )

    const unsubscribeProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        )

        productsLoaded = true
        updateLoading()
      },
      handleError,
    )

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        setUsers(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        )

        usersLoaded = true
        updateLoading()
      },
      handleError,
    )

    return () => {
      unsubscribeOrders()
      unsubscribeProducts()
      unsubscribeUsers()
    }
  }, [])

  const sellerMap = useMemo(() => {
    const map = new Map<string, string>()

    users.forEach((user) => {
      const role = getText(user.role).toLowerCase()

      if (role === 'seller') {
        const id = getText(user.uid, user.id)
        const name =
          getText(user.fullName) ||
          getText(user.name) ||
          getText(user.businessName) ||
          'Unknown Seller'

        if (id) map.set(id, name)
      }
    })

    return map
  }, [users])

  const customerUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          getText(user.role).toLowerCase() === 'customer',
      ),
    [users],
  )

  const sellerUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          getText(user.role).toLowerCase() === 'seller' &&
          getText(user.status).toLowerCase() === 'active',
      ),
    [users],
  )

  // Calculate sales chart from real orders.
  const reportData = useMemo(() => {
    const result: Record<Period, ChartItem[]> = {
      Daily: [],
      Weekly: [],
      Monthly: [],
      Yearly: [],
    }

    const periods: Period[] = [
      'Daily',
      'Weekly',
      'Monthly',
      'Yearly',
    ]

    periods.forEach((selectedPeriod) => {
      const labels = getChartLabels(selectedPeriod)

      result[selectedPeriod] = labels.map((label) => ({
        label,
        revenue: 0,
        orders: 0,
      }))

      orders.forEach((order) => {
        const date = getOrderDate(order)

        if (!date || !isCurrentPeriod(date, selectedPeriod)) {
          return
        }

        const label = getChartLabel(date, selectedPeriod)
        const target = result[selectedPeriod].find(
          (item) => item.label === label,
        )

        if (target) {
          target.revenue += getOrderRevenue(order)
          target.orders += 1
        }
      })
    })

    return result
  }, [orders])

  const chartData = reportData[period]

  const totalRevenue = useMemo(
    () =>
      chartData.reduce(
        (sum, item) => sum + item.revenue,
        0,
      ),
    [chartData],
  )

  const totalOrders = useMemo(
    () =>
      chartData.reduce(
        (sum, item) => sum + item.orders,
        0,
      ),
    [chartData],
  )

  const maximum = Math.max(
    ...chartData.map((item) => item.revenue),
    1,
  )

  // Calculate product sales from order items.
  const topProducts = useMemo<ProductReport[]>(() => {
    const productMap = new Map<string, ProductReport>()

    products.forEach((product) => {
      const id = getText(product.id)

      productMap.set(id, {
        name: getText(product.name, 'Unnamed Product'),
        category: getText(product.category, 'Uncategorized'),
        sales: 0,
        revenue: 0,
        stock: toNumber(product.stock ?? product.quantity),
      })
    })

    orders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const productId = getText(
          item.productId ?? item.id,
        )

        const name = getText(
          item.name ?? item.productName,
          'Unnamed Product',
        )

        const key = productId || name

        const existing = productMap.get(key) || {
          name,
          category: getCategory(item),
          sales: 0,
          revenue: 0,
          stock: 0,
        }

        existing.sales += getItemQuantity(item)
        existing.revenue += getItemRevenue(item)

        productMap.set(key, existing)
      })
    })

    return Array.from(productMap.values())
      .filter((item) => item.sales > 0)
      .sort((a, b) => b.revenue - a.revenue)
  }, [orders, products])

  // Calculate seller performance using external seller items only.
  const topSellers = useMemo<SellerReport[]>(() => {
    const sellerMapData = new Map<
      string,
      SellerReport & { orderIds: Set<string> }
    >()

    orders.forEach((order) => {
      const orderId = getText(order.id)

      getOrderItems(order).forEach((item) => {
        if (!isExternalSellerItem(item)) return

        const sellerId = getSellerId(item)
        const sellerName = getSellerName(item, sellerMap)
        const key = sellerId || sellerName

        const existing = sellerMapData.get(key) || {
          name: sellerName,
          orders: 0,
          revenue: 0,
          rating: 0,
          orderIds: new Set<string>(),
        }

        existing.revenue += getItemRevenue(item)

        if (orderId) {
          existing.orderIds.add(orderId)
        }

        sellerMapData.set(key, existing)
      })
    })

    return Array.from(sellerMapData.values())
      .map((seller) => ({
        name: seller.name,
        orders: seller.orderIds.size,
        revenue: seller.revenue,
        rating: seller.rating,
      }))
      .sort((a, b) => b.revenue - a.revenue)
  }, [orders, sellerMap])

  // Calculate customer purchases using main orders.
  const customerData = useMemo<CustomerReport[]>(() => {
    const customerMap = new Map<string, CustomerReport>()

    orders.forEach((order) => {
      const customerId = getText(
        order.customerId ?? order.uid,
      )

      const name = getCustomerName(order)
      const key = customerId || name

      const existing = customerMap.get(key) || {
        name,
        orders: 0,
        spending: 0,
        type: 'New',
      }

      existing.orders += 1
      existing.spending += getOrderRevenue(order)

      customerMap.set(key, existing)
    })

    return Array.from(customerMap.values())
      .map((customer) => ({
        ...customer,
        type: customer.orders > 1 ? 'Returning' : 'New',
      }))
      .sort((a, b) => b.spending - a.spending)
  }, [orders])

  // Calculate order status counts.
  const orderData = useMemo<OrderStatusReport[]>(() => {
    const statusMap = new Map<string, number>()

    orders.forEach((order) => {
      const status = getOrderStatus(order)

      statusMap.set(
        status,
        (statusMap.get(status) || 0) + 1,
      )
    })

    return Array.from(statusMap.entries())
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count)
  }, [orders])

  const totalOrderCount = orders.length

  const deliveredCount = orderData
    .filter((item) => item.status.toLowerCase() === 'delivered')
    .reduce((sum, item) => sum + item.count, 0)

  const cancelledCount = orderData
    .filter((item) => item.status.toLowerCase() === 'cancelled')
    .reduce((sum, item) => sum + item.count, 0)

  // Calculate category performance from real order items.
  const categories = useMemo<CategoryReport[]>(() => {
    const categoryMap = new Map<string, CategoryReport>()

    orders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const name = getCategory(item)

        const existing = categoryMap.get(name) || {
          name,
          sales: 0,
          revenue: 0,
        }

        existing.sales += getItemQuantity(item)
        existing.revenue += getItemRevenue(item)

        categoryMap.set(name, existing)
      })
    })

    return Array.from(categoryMap.values())
      .sort((a, b) => b.revenue - a.revenue)
  }, [orders])

  const filteredProducts = topProducts.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  const filteredSellers = topSellers.filter((seller) =>
    seller.name.toLowerCase().includes(search.toLowerCase()),
  )

  const filteredCustomers = customerData.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()),
  )

  const exportCSV = (
    headers: string[],
    rows: (string | number)[][],
    filename: string,
  ) => {
    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n')

    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + csv], {
        type: 'text/csv;charset=utf-8;',
      }),
    )

    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportSales = () => {
    exportCSV(
      ['Period', 'Revenue ETB', 'Orders'],
      chartData.map((item) => [
        item.label,
        item.revenue,
        item.orders,
      ]),
      `furniture-studio-${period.toLowerCase()}-sales.csv`,
    )
  }

  const exportProducts = () => {
    exportCSV(
      ['Product', 'Category', 'Units Sold', 'Revenue', 'Stock'],
      topProducts.map((item) => [
        item.name,
        item.category,
        item.sales,
        item.revenue,
        item.stock,
      ]),
      'furniture-studio-products-report.csv',
    )
  }

  const exportSellers = () => {
    exportCSV(
      ['Seller', 'Orders', 'Revenue', 'Rating'],
      topSellers.map((item) => [
        item.name,
        item.orders,
        item.revenue,
        item.rating,
      ]),
      'furniture-studio-sellers-report.csv',
    )
  }

  const exportCustomers = () => {
    exportCSV(
      ['Customer', 'Orders', 'Spending', 'Customer Type'],
      customerData.map((item) => [
        item.name,
        item.orders,
        item.spending,
        item.type,
      ]),
      'furniture-studio-customers-report.csv',
    )
  }

  const exportOrders = () => {
    exportCSV(
      ['Order Status', 'Count'],
      orderData.map((item) => [
        item.status,
        item.count,
      ]),
      'furniture-studio-orders-report.csv',
    )
  }

  const exportCategories = () => {
    exportCSV(
      ['Category', 'Units Sold', 'Revenue'],
      categories.map((item) => [
        item.name,
        item.sales,
        item.revenue,
      ]),
      'furniture-studio-category-report.csv',
    )
  }

  const generateReport = () => {
    if (reportType === 'Sales Report') exportSales()
    else if (reportType === 'Product Report') exportProducts()
    else if (reportType === 'Seller Report') exportSellers()
    else if (reportType === 'Customer Report') exportCustomers()
    else if (reportType === 'Order Report') exportOrders()
    else exportCategories()
  }

  const tabs: { name: Tab; icon: typeof Wallet }[] = [
    { name: 'Overview', icon: BarChart3 },
    { name: 'Sales Analytics', icon: TrendingUp },
    { name: 'Product Analytics', icon: Package },
    { name: 'Seller Analytics', icon: Store },
    { name: 'Customer Analytics', icon: Users },
    { name: 'Order Analytics', icon: ShoppingBag },
    { name: 'Reports Management', icon: FileText },
    { name: 'Export Reports', icon: Download },
  ]

  if (loading) {
    return (
      <div className="admin-section-page analytics-page">
        <div className="admin-page-intro">
          <div>
            <h2>Analytics & Reports</h2>
            <p>Loading marketplace reports from Firebase...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-section-page analytics-page">
      <div className="admin-page-intro">
        <div>
          <h2>Analytics & Reports</h2>
          <p>
            Analyze marketplace performance, sales trends,
            customers, products and sellers.
          </p>
        </div>

        <button
          className="admin-primary-button"
          onClick={generateReport}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>

      {firebaseError && (
        <div className="finance-notice">
          Firebase report loading error: {firebaseError}
          {' '}Check your Firestore permissions and collection access.
        </div>
      )}

      <div className="analytics-tabs">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={activeTab === name ? 'active' : ''}
            onClick={() => setActiveTab(name)}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'Overview' && (
        <>
          <div className="admin-finance-grid">
            <div className="admin-finance-card">
              <span><Wallet size={20} /></span>
              <p>Revenue ({period})</p>
              <h3>{money(totalRevenue)}</h3>
              <small>Calculated from Firebase orders</small>
            </div>

            <div className="admin-finance-card">
              <span><ShoppingBag size={20} /></span>
              <p>Orders ({period})</p>
              <h3>{totalOrders.toLocaleString()}</h3>
              <small>Orders in selected period</small>
            </div>

            <div className="admin-finance-card">
              <span><Users size={20} /></span>
              <p>Registered Customers</p>
              <h3>{customerUsers.length.toLocaleString()}</h3>
              <small>Customer accounts in Firebase</small>
            </div>

            <div className="admin-finance-card">
              <span><Store size={20} /></span>
              <p>Active Sellers</p>
              <h3>{sellerUsers.length.toLocaleString()}</h3>
              <small>Active seller accounts in Firebase</small>
            </div>
          </div>

          <SalesChart
            period={period}
            setPeriod={setPeriod}
            chartData={chartData}
            maximum={maximum}
          />

          <CategoryTable categories={categories} />
        </>
      )}

      {/* SALES ANALYTICS */}
      {activeTab === 'Sales Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Sales Performance</h3>
              <p>Revenue and order performance over time.</p>
            </div>
            <button
              className="admin-primary-button"
              onClick={exportSales}
            >
              <Download size={16} /> Export
            </button>
          </div>

          <SalesChart
            period={period}
            setPeriod={setPeriod}
            chartData={chartData}
            maximum={maximum}
          />

          <div className="analytics-summary-row">
            <div>
              <span>Total Revenue</span>
              <strong>{money(totalRevenue)}</strong>
            </div>
            <div>
              <span>Total Orders</span>
              <strong>{totalOrders}</strong>
            </div>
            <div>
              <span>Average Order Value</span>
              <strong>
                {money(totalOrders ? totalRevenue / totalOrders : 0)}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT ANALYTICS */}
      {activeTab === 'Product Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Product Performance</h3>
              <p>Analyze sales, revenue and remaining stock.</p>
            </div>
            <button
              className="admin-primary-button"
              onClick={exportProducts}
            >
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search products or categories..."
          />

          <DataTable
            headers={[
              'Product',
              'Category',
              'Units Sold',
              'Revenue',
              'Remaining Stock',
            ]}
            empty={!filteredProducts.length}
          >
            {filteredProducts.map((product) => (
              <tr key={product.name}>
                <td><strong>{product.name}</strong></td>
                <td>{product.category}</td>
                <td>{product.sales}</td>
                <td>{money(product.revenue)}</td>
                <td>{product.stock}</td>
              </tr>
            ))}
          </DataTable>
        </div>
      )}

      {/* SELLER ANALYTICS */}
      {activeTab === 'Seller Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Seller Performance</h3>
              <p>Compare seller revenue, orders and ratings.</p>
            </div>
            <button
              className="admin-primary-button"
              onClick={exportSellers}
            >
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search sellers..."
          />

          <DataTable
            headers={[
              'Seller',
              'Orders',
              'Revenue',
              'Rating',
            ]}
            empty={!filteredSellers.length}
          >
            {filteredSellers.map((seller) => (
              <tr key={seller.name}>
                <td><strong>{seller.name}</strong></td>
                <td>{seller.orders}</td>
                <td>{money(seller.revenue)}</td>
                <td>
                  {seller.rating ? `★ ${seller.rating}` : 'Not available'}
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      )}

      {/* CUSTOMER ANALYTICS */}
      {activeTab === 'Customer Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Customer Insights</h3>
              <p>Understand customer purchase behavior and spending.</p>
            </div>
            <button
              className="admin-primary-button"
              onClick={exportCustomers}
            >
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search customers..."
          />

          <div className="analytics-summary-row">
            <div>
              <span>New Customers</span>
              <strong>
                {customerData.filter((c) => c.type === 'New').length}
              </strong>
            </div>
            <div>
              <span>Returning Customers</span>
              <strong>
                {customerData.filter((c) => c.type === 'Returning').length}
              </strong>
            </div>
          </div>

          <DataTable
            headers={[
              'Customer',
              'Orders',
              'Total Spending',
              'Customer Type',
            ]}
            empty={!filteredCustomers.length}
          >
            {filteredCustomers.map((customer) => (
              <tr key={customer.name}>
                <td><strong>{customer.name}</strong></td>
                <td>{customer.orders}</td>
                <td>{money(customer.spending)}</td>
                <td>{customer.type}</td>
              </tr>
            ))}
          </DataTable>
        </div>
      )}

      {/* ORDER ANALYTICS */}
      {activeTab === 'Order Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Order Performance</h3>
              <p>Monitor the distribution of marketplace orders.</p>
            </div>
            <button
              className="admin-primary-button"
              onClick={exportOrders}
            >
              <Download size={16} /> Export
            </button>
          </div>

          <div className="analytics-order-grid">
            {orderData.map((item) => {
              const Icon =
                item.status.toLowerCase() === 'delivered'
                  ? CheckCircle
                  : item.status.toLowerCase() === 'cancelled'
                    ? XCircle
                    : Clock

              return (
                <div
                  className="analytics-order-card"
                  key={item.status}
                >
                  <Icon size={21} />
                  <span>{item.status}</span>
                  <strong>{item.count}</strong>
                  <small>
                    {totalOrderCount
                      ? ((item.count / totalOrderCount) * 100).toFixed(1)
                      : '0.0'}
                    % of orders
                  </small>
                </div>
              )
            })}
          </div>

          <div className="analytics-summary-row">
            <div>
              <span>Total Orders</span>
              <strong>{totalOrderCount}</strong>
            </div>
            <div>
              <span>Delivered Rate</span>
              <strong>
                {totalOrderCount
                  ? ((deliveredCount / totalOrderCount) * 100).toFixed(1)
                  : '0.0'}%
              </strong>
            </div>
            <div>
              <span>Cancellation Rate</span>
              <strong>
                {totalOrderCount
                  ? ((cancelledCount / totalOrderCount) * 100).toFixed(1)
                  : '0.0'}%
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* REPORT MANAGEMENT */}
      {activeTab === 'Reports Management' && (
        <div className="admin-panel analytics-report-generator">
          <div className="admin-panel-heading">
            <div>
              <h3>Generate Marketplace Report</h3>
              <p>Select a report type and period to export your data.</p>
            </div>
            <FileText size={22} />
          </div>

          <div className="analytics-report-form">
            <label>
              Report Type
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option>Sales Report</option>
                <option>Product Report</option>
                <option>Seller Report</option>
                <option>Customer Report</option>
                <option>Order Report</option>
                <option>Category Report</option>
              </select>
            </label>

            <label>
              Report Period
              <select
                value={reportPeriod}
                onChange={(e) =>
                  setReportPeriod(e.target.value as Period)
                }
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
                <option>Yearly</option>
              </select>
            </label>

            <button
              className="admin-primary-button"
              onClick={() => {
                setPeriod(reportPeriod)
                generateReport()
              }}
            >
              <Download size={17} /> Generate CSV Report
            </button>
          </div>

          <div className="finance-notice">
            Reports are calculated from live Firebase records.
            The selected period applies to the sales chart and sales CSV.
          </div>
        </div>
      )}

      {/* EXPORT REPORTS */}
      {activeTab === 'Export Reports' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Download Reports</h3>
              <p>Export marketplace data for further analysis.</p>
            </div>
          </div>

          <div className="analytics-export-grid">
            {[
              {
                name: 'Sales Report',
                description: 'Revenue and order performance',
                action: exportSales,
              },
              {
                name: 'Product Report',
                description: 'Product sales and inventory',
                action: exportProducts,
              },
              {
                name: 'Seller Report',
                description: 'Seller performance and earnings',
                action: exportSellers,
              },
              {
                name: 'Customer Report',
                description: 'Customer purchasing behavior',
                action: exportCustomers,
              },
              {
                name: 'Order Report',
                description: 'Order statuses and performance',
                action: exportOrders,
              },
              {
                name: 'Category Report',
                description: 'Category sales and revenue',
                action: exportCategories,
              },
            ].map((report) => (
              <div
                className="analytics-export-card"
                key={report.name}
              >
                <FileText size={22} />
                <div>
                  <h3>{report.name}</h3>
                  <p>{report.description}</p>
                </div>
                <button
                  className="finance-icon-button"
                  onClick={report.action}
                  title={`Download ${report.name}`}
                >
                  <Download size={17} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-section-note">
        Analytics are calculated from live Firestore orders, products
        and user accounts. Reports update automatically when Firebase
        records change.
      </div>
    </div>
  )
}

function SalesChart({
  period,
  setPeriod,
  chartData,
  maximum,
}: {
  period: Period
  setPeriod: (period: Period) => void
  chartData: ChartItem[]
  maximum: number
}) {
  return (
    <section className="admin-panel analytics-chart-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Sales Performance</h3>
          <p>Revenue comparison across the selected period.</p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
        >
          <option>Daily</option>
          <option>Weekly</option>
          <option>Monthly</option>
          <option>Yearly</option>
        </select>
      </div>

      <div className="admin-report-chart">
        {chartData.map((item) => (
          <div className="admin-report-column" key={item.label}>
            <div className="admin-report-bar-area">
              <div
                className="admin-report-bar"
                style={{
                  height: `${(item.revenue / maximum) * 100}%`,
                }}
                title={`${money(item.revenue)} / ${item.orders} orders`}
              />
            </div>
            <span>{item.label}</span>
            <small>{(item.revenue / 1000).toFixed(1)}k</small>
          </div>
        ))}
      </div>
    </section>
  )
}

function SearchBar({
  search,
  setSearch,
  placeholder,
}: {
  search: string
  setSearch: (value: string) => void
  placeholder: string
}) {
  return (
    <div className="admin-toolbar">
      <div className="admin-search-field">
        <UserRound size={17} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
        />
      </div>
    </div>
  )
}

function DataTable({
  headers,
  children,
  empty,
}: {
  headers: string[]
  children: ReactNode
  empty: boolean
}) {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
          {empty && (
            <tr>
              <td
                colSpan={headers.length}
                className="admin-table-empty"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function CategoryTable({
  categories,
}: {
  categories: CategoryReport[]
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Category Performance</h3>
          <p>Sales comparison across furniture categories.</p>
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Units Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.name}>
                <td><strong>{category.name}</strong></td>
                <td>{category.sales}</td>
                <td>{money(category.revenue)}</td>
              </tr>
            ))}

            {!categories.length && (
              <tr>
                <td colSpan={3} className="admin-table-empty">
                  No category sales found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
