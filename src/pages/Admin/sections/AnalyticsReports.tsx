
import { useMemo, useState } from 'react'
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
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react'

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

const reportData: Record<Period, { label: string; revenue: number; orders: number }[]> = {
  Daily: [
    { label: 'Morning', revenue: 8500, orders: 12 },
    { label: 'Afternoon', revenue: 12500, orders: 18 },
    { label: 'Evening', revenue: 18000, orders: 25 },
  ],
  Weekly: [
    { label: 'Mon', revenue: 12500, orders: 18 },
    { label: 'Tue', revenue: 18000, orders: 24 },
    { label: 'Wed', revenue: 14500, orders: 20 },
    { label: 'Thu', revenue: 23000, orders: 31 },
    { label: 'Fri', revenue: 19500, orders: 27 },
    { label: 'Sat', revenue: 28000, orders: 38 },
    { label: 'Sun', revenue: 32000, orders: 44 },
  ],
  Monthly: [
    { label: 'Week 1', revenue: 85000, orders: 120 },
    { label: 'Week 2', revenue: 105000, orders: 145 },
    { label: 'Week 3', revenue: 92000, orders: 130 },
    { label: 'Week 4', revenue: 128000, orders: 180 },
  ],
  Yearly: [
    { label: 'Jan', revenue: 180000, orders: 240 },
    { label: 'Feb', revenue: 210000, orders: 280 },
    { label: 'Mar', revenue: 195000, orders: 265 },
    { label: 'Apr', revenue: 240000, orders: 320 },
    { label: 'May', revenue: 265000, orders: 350 },
    { label: 'Jun', revenue: 310000, orders: 410 },
  ],
}

const topProducts = [
  { name: 'Modern Luxury Sofa', category: 'Living Room', sales: 85, revenue: 3825000, stock: 12 },
  { name: 'Wooden Dining Table', category: 'Dining Room', sales: 64, revenue: 1792000, stock: 8 },
  { name: 'King Size Bed', category: 'Bedroom', sales: 48, revenue: 2496000, stock: 5 },
  { name: 'Classic Office Chair', category: 'Office', sales: 42, revenue: 525000, stock: 22 },
]

const topSellers = [
  { name: 'Modern Living', orders: 85, revenue: 3825000, rating: 4.9 },
  { name: 'WoodCraft Store', orders: 64, revenue: 1792000, rating: 4.7 },
  { name: 'Elegant Furniture', orders: 48, revenue: 2496000, rating: 4.8 },
  { name: 'Home Comfort', orders: 37, revenue: 950000, rating: 4.5 },
]

const customerData = [
  { name: 'Abebe Kebede', orders: 12, spending: 85000, type: 'Returning' },
  { name: 'Sara Ahmed', orders: 8, spending: 62000, type: 'Returning' },
  { name: 'Daniel Bekele', orders: 1, spending: 12500, type: 'New' },
  { name: 'Hana Getachew', orders: 6, spending: 48000, type: 'Returning' },
  { name: 'Meron Tesfaye', orders: 1, spending: 9500, type: 'New' },
]

const orderData = [
  { status: 'Delivered', count: 720 },
  { status: 'Processing', count: 145 },
  { status: 'Pending', count: 85 },
  { status: 'Shipped', count: 74 },
  { status: 'Cancelled', count: 40 },
]

const categories = [
  { name: 'Living Room', sales: 420, revenue: 4250000 },
  { name: 'Bedroom', sales: 280, revenue: 3100000 },
  { name: 'Dining Room', sales: 195, revenue: 1850000 },
  { name: 'Office', sales: 129, revenue: 950000 },
]

const money = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US')}`

export default function AnalyticsReports() {
  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [period, setPeriod] = useState<Period>('Weekly')
  const [reportPeriod, setReportPeriod] = useState<Period>('Monthly')
  const [reportType, setReportType] = useState('Sales Report')
  const [search, setSearch] = useState('')

  const chartData = reportData[period]

  const totalRevenue = useMemo(
    () => chartData.reduce((sum, item) => sum + item.revenue, 0),
    [chartData],
  )

  const totalOrders = chartData.reduce(
    (sum, item) => sum + item.orders,
    0,
  )

  const maximum = Math.max(
    ...chartData.map((item) => item.revenue),
    1,
  )

  const totalOrderCount = orderData.reduce(
    (sum, item) => sum + item.count,
    0,
  )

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
      orderData.map((item) => [item.status, item.count]),
      'furniture-studio-orders-report.csv',
    )
  }

  const generateReport = () => {
    if (reportType === 'Sales Report') exportSales()
    else if (reportType === 'Product Report') exportProducts()
    else if (reportType === 'Seller Report') exportSellers()
    else if (reportType === 'Customer Report') exportCustomers()
    else if (reportType === 'Order Report') exportOrders()
    else exportCSV(
      ['Category', 'Units Sold', 'Revenue'],
      categories.map((item) => [
        item.name,
        item.sales,
        item.revenue,
      ]),
      'furniture-studio-category-report.csv',
    )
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

        <button className="admin-primary-button" onClick={generateReport}>
          <Download size={17} />
          Export Report
        </button>
      </div>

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
              <small>Sample sales data</small>
            </div>

            <div className="admin-finance-card">
              <span><ShoppingBag size={20} /></span>
              <p>Orders ({period})</p>
              <h3>{totalOrders.toLocaleString()}</h3>
              <small>Orders in selected sample period</small>
            </div>

            <div className="admin-finance-card">
              <span><Users size={20} /></span>
              <p>Registered Customers</p>
              <h3>2,840</h3>
              <small>Sample marketplace data</small>
            </div>

            <div className="admin-finance-card">
              <span><Store size={20} /></span>
              <p>Active Sellers</p>
              <h3>48</h3>
              <small>Sample marketplace data</small>
            </div>
          </div>

          <SalesChart
            period={period}
            setPeriod={setPeriod}
            chartData={chartData}
            maximum={maximum}
          />

          <CategoryTable />
        </>
      )}

      {/* SALES ANALYTICS */}
      {activeTab === 'Sales Analytics' && (
        <>
          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Sales Performance</h3>
                <p>Revenue and order performance over time.</p>
              </div>
              <button className="admin-primary-button" onClick={exportSales}>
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
              <div><span>Total Revenue</span><strong>{money(totalRevenue)}</strong></div>
              <div><span>Total Orders</span><strong>{totalOrders}</strong></div>
              <div>
                <span>Average Order Value</span>
                <strong>{money(totalOrders ? totalRevenue / totalOrders : 0)}</strong>
              </div>
            </div>
          </div>
        </>
      )}

      {/* PRODUCT ANALYTICS */}
      {activeTab === 'Product Analytics' && (
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Product Performance</h3>
              <p>Analyze sales, revenue and remaining stock.</p>
            </div>
            <button className="admin-primary-button" onClick={exportProducts}>
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar search={search} setSearch={setSearch} placeholder="Search products or categories..." />

          <DataTable
            headers={['Product', 'Category', 'Units Sold', 'Revenue', 'Remaining Stock']}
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
              <p>Compare seller revenue, completed orders and ratings.</p>
            </div>
            <button className="admin-primary-button" onClick={exportSellers}>
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar search={search} setSearch={setSearch} placeholder="Search sellers..." />

          <DataTable
            headers={['Seller', 'Completed Orders', 'Revenue', 'Rating']}
            empty={!filteredSellers.length}
          >
            {filteredSellers.map((seller) => (
              <tr key={seller.name}>
                <td><strong>{seller.name}</strong></td>
                <td>{seller.orders}</td>
                <td>{money(seller.revenue)}</td>
                <td>★ {seller.rating}</td>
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
            <button className="admin-primary-button" onClick={exportCustomers}>
              <Download size={16} /> Export
            </button>
          </div>

          <SearchBar search={search} setSearch={setSearch} placeholder="Search customers..." />

          <div className="analytics-summary-row">
            <div>
              <span>New Customers in Sample</span>
              <strong>{customerData.filter((c) => c.type === 'New').length}</strong>
            </div>
            <div>
              <span>Returning Customers in Sample</span>
              <strong>{customerData.filter((c) => c.type === 'Returning').length}</strong>
            </div>
          </div>

          <DataTable
            headers={['Customer', 'Orders', 'Total Spending', 'Customer Type']}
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
            <button className="admin-primary-button" onClick={exportOrders}>
              <Download size={16} /> Export
            </button>
          </div>

          <div className="analytics-order-grid">
            {orderData.map((item) => {
              const Icon =
                item.status === 'Delivered' ? CheckCircle :
                item.status === 'Cancelled' ? XCircle :
                Clock

              return (
                <div className="analytics-order-card" key={item.status}>
                  <Icon size={21} />
                  <span>{item.status}</span>
                  <strong>{item.count}</strong>
                  <small>
                    {((item.count / totalOrderCount) * 100).toFixed(1)}% of sample orders
                  </small>
                </div>
              )
            })}
          </div>

          <div className="analytics-summary-row">
            <div><span>Total Orders</span><strong>{totalOrderCount}</strong></div>
            <div><span>Delivered Rate</span><strong>{((720 / totalOrderCount) * 100).toFixed(1)}%</strong></div>
            <div><span>Cancellation Rate</span><strong>{((40 / totalOrderCount) * 100).toFixed(1)}%</strong></div>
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
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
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
                onChange={(e) => setReportPeriod(e.target.value as Period)}
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
                <option>Yearly</option>
              </select>
            </label>

            <button className="admin-primary-button" onClick={() => {
              setPeriod(reportPeriod)
              generateReport()
            }}>
              <Download size={17} /> Generate CSV Report
            </button>
          </div>

          <div className="finance-notice">
            The report period currently selects the sample sales dataset.
            Database-backed date filtering will be added during backend integration.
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
              { name: 'Sales Report', description: 'Revenue and order performance', action: exportSales },
              { name: 'Product Report', description: 'Product sales and inventory', action: exportProducts },
              { name: 'Seller Report', description: 'Seller performance and earnings', action: exportSellers },
              { name: 'Customer Report', description: 'Customer purchasing behavior', action: exportCustomers },
              { name: 'Order Report', description: 'Order statuses and performance', action: exportOrders },
            ].map((report) => (
              <div className="analytics-export-card" key={report.name}>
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
        Analytics currently use demonstration data. Actual marketplace
        statistics will be calculated from verified MySQL records.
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
  chartData: { label: string; revenue: number; orders: number }[]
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
                style={{ height: `${(item.revenue / maximum) * 100}%` }}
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
  children: React.ReactNode
  empty: boolean
}) {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {headers.map((header) => <th key={header}>{header}</th>)}
          </tr>
        </thead>
        <tbody>
          {children}
          {empty && (
            <tr>
              <td colSpan={headers.length} className="admin-table-empty">
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function CategoryTable() {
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
          </tbody>
        </table>
      </div>
    </section>
  )
}
