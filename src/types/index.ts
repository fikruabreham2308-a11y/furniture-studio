
export type SellerType = 'platform' | 'external'

export type ProductStatus = 'pending' | 'approved' | 'rejected'

export interface Product {
  id: number
  name: string
  category: string
  subcategory: string
  price: number
  rating: number
  reviews: number
  image: string
  description: string
  badge?: string
  isFeatured?: boolean

  // Marketplace ownership
  sellerId?: string
  sellerType?: SellerType
  status?: ProductStatus
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  subcategories: string[]
}
