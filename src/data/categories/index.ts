
import { livingRoomProducts } from './livingRoom'
import { bedroomProducts } from './bedroom'
import { diningRoomProducts } from './diningRoom'
import { homeOfficeProducts } from './homeOffice'
import { outdoorPatioProducts } from './outdoorPatio'
import { kidsNurseryProducts } from './kidsNursery'
import { homeDecorLightingProducts } from './homeDecorLighting'
import type { Product } from '../../types'

export interface CategoryPageData {
  name: string
  slug: string
  description: string
  bannerImage: string
  subcategories: string[]
  products: Product[]
}

export const categories: CategoryPageData[] = [
  {
    name: 'Living Room',
    slug: 'living-room',
    description: 'Create a welcoming living space with beautiful sofas, chairs, and contemporary furniture.',
    bannerImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1400',
    subcategories: ['All', 'Sofas', 'Armchairs', 'Coffee Tables', 'TV Stands'],
    products: livingRoomProducts,
  },
  {
    name: 'Bedroom',
    slug: 'bedroom',
    description: 'Discover comfortable beds, wardrobes, and elegant furniture for your personal retreat.',
    bannerImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1400',
    subcategories: ['All', 'Beds', 'Wardrobes', 'Bedside Tables', 'Dressers', 'Mattresses'],
    products: bedroomProducts,
  },
  {
    name: 'Dining Room',
    slug: 'dining-room',
    description: 'Bring family and friends together with beautiful dining tables, chairs, and storage.',
    bannerImage: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1400',
    subcategories: ['All', 'Dining Tables', 'Dining Chairs', 'Dining Cabinets', 'Bar Stools', 'Dining Sets'],
    products: diningRoomProducts,
  },
  {
    name: 'Home Office',
    slug: 'home-office',
    description: 'Build a productive workspace with functional desks, ergonomic chairs, and storage.',
    bannerImage: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1400',
    subcategories: ['All', 'Office Desks', 'Office Chairs', 'Bookshelves', 'Storage'],
    products: homeOfficeProducts,
  },
  {
    name: 'Outdoor & Patio',
    slug: 'outdoor-patio',
    description: 'Enjoy outdoor living with stylish garden furniture and comfortable patio collections.',
    bannerImage: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1400',
    subcategories: ['All', 'Outdoor Sofas', 'Patio Tables', 'Outdoor Chairs', 'Garden Benches', 'Sun Loungers'],
    products: outdoorPatioProducts,
  },
  {
    name: 'Kids & Nursery',
    slug: 'kids-nursery',
    description: 'Create a comfortable and organized space for children with practical, stylish furniture.',
    bannerImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1400',
    subcategories: ['All', 'Kids Beds', 'Baby Cribs', 'Study Desks', 'Toy Storage', 'Kids Wardrobes', 'Nursery Chairs'],
    products: kidsNurseryProducts,
  },
  {
    name: 'Home Decor & Lighting',
    slug: 'home-decor-lighting',
    description: 'Complete your interior with decorative accessories, beautiful mirrors, and modern lighting.',
    bannerImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400',
    subcategories: ['All', 'Pendant Lights', 'Floor Lamps', 'Mirrors', 'Wall Art', 'Table Lamps', 'Decorative Accessories'],
    products: homeDecorLightingProducts,
  },
]


// Combine products from all seven categories
export const allProducts: Product[] = categories.flatMap(
  (category) => category.products
)

// Find a product using its unique ID
export const getProductById = (id: number) =>
  allProducts.find((product) => product.id === id)

export const getCategoryBySlug = (slug: string) =>
  categories.find((category) => category.slug === slug)
