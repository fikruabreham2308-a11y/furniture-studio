
/* =========================================
   ADMIN DASHBOARD SECTION TYPES
========================================= */


export type AdminSection =
  | 'Overview'
  | 'Product Management'
  | 'Seller Management'
  | 'Customer Management'
  | 'Order Management'
  | 'Payments & Earnings'
  | 'Delivery Task Assignment'
  | 'Employee Task Assignment'
  | 'Delivery Earnings Management'
  | 'Analytics & Reports'
  | 'User Management'
  | 'Super Admin'
  | 'Admin Settings'


/* =========================================
   ORDER TYPES
========================================= */

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded'

export interface AdminOrder {
  id: string
  customer: string
  seller: string
  products: number
  total: number
  status: OrderStatus
  date: string
}

/* =========================================
   SALES ANALYTICS TYPES
========================================= */

export interface SalesData {
  label: string
  revenue: number
}

/* =========================================
   SELLER APPROVAL TYPES
========================================= */

export type SellerApprovalStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'

export interface SellerApproval {
  id: string
  storeName: string
  ownerName: string
  email: string
  submittedAt: string
  status: SellerApprovalStatus
}

/* =========================================
   ADMIN STATISTICS TYPES
========================================= */

export interface AdminStat {
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
}

/* =========================================
   PRODUCT MANAGEMENT TYPES
========================================= */

export interface AdminProduct {
  id: string
  name: string
  category: string
  seller: string
  source: 'Seller' | 'Employee' | 'Unknown'
  uploaderId?: string
  price: number
  stock?: number
  status: 'Pending' | 'Approved' | 'Rejected' | 'Suspended'
  image?: string
  featured?: boolean
}

/* =========================================
   SELLER MANAGEMENT TYPES
========================================= */

export interface AdminSeller {
  id: string
  storeName: string
  ownerName: string
  email: string
  phone?: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Suspended'
  totalProducts?: number
  totalSales?: number
}

/* =========================================
   CUSTOMER MANAGEMENT TYPES
========================================= */

export interface AdminCustomer {
  id: string
  name: string
  email: string
  phone?: string
  totalOrders: number
  totalSpent: number
  status: 'Active' | 'Inactive' | 'Blocked'
  joinedAt: string
}

/* =========================================
   PAYMENT MANAGEMENT TYPES
========================================= */

export interface AdminPayment {
  id: string
  orderId: string
  customer: string
  amount: number
  method: string
  status: 'Pending' | 'Completed' | 'Failed' | 'Refunded'
  date: string
}

/* =========================================
   USER MANAGEMENT TYPES
========================================= */

export type AdminUserRole =
  | 'Admin'
  | 'Super Admin'
  | 'Customer'
  | 'Seller'
  | 'Employee'
  | 'Delivery'

export type AccountRole = AdminUserRole

export type AccountStatus =
  | 'Pending'
  | 'Active'
  | 'Inactive'
  | 'Suspended'

export interface AdminUser {
  id: string
  name: string
  email: string
  phone?: string
  role: AdminUserRole
  status: AccountStatus
  joinedAt: string
}

/* =========================================
   CONFIRMATION DIALOG TYPES
========================================= */

export interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
}
