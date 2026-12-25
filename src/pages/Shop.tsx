
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingBag,
  Sofa,
  BedDouble,
  Armchair,
  Lamp,
  X,
} from 'lucide-react'

import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'

import { db } from '../config/firebase'
import ProductCard from '../components/ProductCard/ProductCard'
import {
  categories,
  allProducts as staticProducts,
} from '../data/categories'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import type { Product } from '../types'

import './Shop.css'

function Shop() {
 const navigate = useNavigate()
const [searchParams, setSearchParams] = useSearchParams()

  // CART CONTEXT
  const { addToCart } = useCart()

  // WISHLIST CONTEXT
  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist()

  // APPROVED SELLER PRODUCTS
  const [sellerProducts, setSellerProducts] = useState<Product[]>([])
  const [loadingSellerProducts, setLoadingSellerProducts] = useState(true)
  const [sellerProductsError, setSellerProductsError] = useState('')

  // LOAD APPROVED PRODUCTS FROM FIRESTORE
  useEffect(() => {
    const productsQuery = query(
      collection(db, 'products'),
      where('status', '==', 'approved')
    )

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const loadedProducts: Product[] = snapshot.docs.map((item) => {
          const data = item.data()

          return {
            id: Number(data.id ?? item.id),
            name: String(data.name ?? ''),
            category: String(data.category ?? ''),
            subcategory: String(data.subcategory ?? ''),
            price: Number(data.price ?? 0),
            rating: Number(data.rating ?? 0),
            reviews: Number(data.reviews ?? 0),
            image: String(data.image ?? ''),
            description: String(data.description ?? ''),
            ...(data.badge
              ? { badge: String(data.badge) }
              : {}),
            isFeatured: Boolean(data.isFeatured),
            sellerId: String(data.sellerId ?? ''),
            sellerType: 'external',
          }
        })

        setSellerProducts(loadedProducts)
        setSellerProductsError('')
        setLoadingSellerProducts(false)
      },
      (error) => {
        console.error(
          'Failed to load approved seller products:',
          error
        )

        setSellerProductsError(
          'Unable to load seller products. Please check your connection or Firebase permissions.'
        )

        setLoadingSellerProducts(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // COMBINE STATIC AND APPROVED SELLER PRODUCTS
  const allProducts = useMemo(
    () => [...staticProducts, ...sellerProducts],
    [sellerProducts]
  )

  // FILTER STATES
const [search, setSearch] = useState(
  () => searchParams.get('search') ?? ''
)

const [activeCategory, setActiveCategory] = useState('All')
const [sort, setSort] = useState('featured')

// SYNCHRONIZE HEADER SEARCH WITH SHOP PAGE
useEffect(() => {
  setSearch(searchParams.get('search') ?? '')
}, [searchParams])
  // MAXIMUM PRICE
  const maxPriceLimit = Math.max(
    ...allProducts.map((product) => product.price),
    1000
  )

  const [maxPrice, setMaxPrice] = useState(maxPriceLimit)

  // UPDATE MAXIMUM PRICE WHEN PRODUCTS LOAD
  useEffect(() => {
    setMaxPrice(maxPriceLimit)
  }, [maxPriceLimit])

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = [...allProducts]

    // CATEGORY FILTER
    if (activeCategory !== 'All') {
      result = result.filter(
        (product) => product.category === activeCategory
      )
    }

    // SEARCH FILTER
    if (search.trim()) {
      const term = search.toLowerCase().trim()

      result = result.filter((product) =>
        [
          product.name,
          product.category,
          product.subcategory,
          product.description,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term)
      )
    }

    // PRICE FILTER
    result = result.filter(
      (product) => product.price <= maxPrice
    )

    // SORT PRODUCTS
    if (sort === 'price-low') {
      result.sort((a, b) => a.price - b.price)
    } else if (sort === 'price-high') {
      result.sort((a, b) => b.price - a.price)
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating)
    } else if (sort === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [allProducts, activeCategory, search, maxPrice, sort])

  // ADD OR REMOVE PRODUCT FROM WISHLIST
  const toggleFavorite = (productId: number) => {
    const selectedProduct = allProducts.find(
      (product) => product.id === productId
    )

    if (!selectedProduct) {
      console.error('Wishlist product not found:', productId)
      return
    }

    toggleWishlist(selectedProduct)
  }

  // ADD PRODUCT TO CART
  const handleAddToCart = (product: Product) => {
    addToCart(product)
  }

  // CLEAR ALL FILTERS
const clearFilters = () => {
  setSearch('')
  setActiveCategory('All')
  setSort('featured')
  setMaxPrice(maxPriceLimit)

  const updatedParams = new URLSearchParams(searchParams)
  updatedParams.delete('search')

  setSearchParams(updatedParams, { replace: true })
}

  // CATEGORY ICONS
  const categoryIcons = [
    Sofa,
    BedDouble,
    Armchair,
    Lamp,
    ShoppingBag,
    Armchair,
    Lamp,
  ]

  return (
    <main className="shop-page">

      {/* SHOP HERO */}
      <section className="shop-hero">
        <div className="shop-hero-content">

          <span className="shop-eyebrow">
            FURNITURE STUDIO COLLECTION
          </span>

          <h1>
            Find Furniture That
            <span> Feels Like Home.</span>
          </h1>

          <p>
            Discover beautiful furniture designed to bring
            comfort, quality, and timeless style into your space.
          </p>

          <button
            className="shop-hero-button"
            onClick={() =>
              document
                .getElementById('shop-products')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore Collection
            <ShoppingBag size={18} />
          </button>

        </div>

        <div className="shop-hero-decoration">
          <span>DESIGNED FOR LIVING</span>
        </div>
      </section>

      {/* SHOP INTRO */}
      <section className="shop-intro">

        <div>
          <span className="shop-eyebrow">
            OUR COLLECTION
          </span>

          <h2>Explore Our Furniture</h2>

          <p>
            Find the perfect pieces for every corner of your home.
          </p>
        </div>

        <div className="shop-total-products">
          <strong>{allProducts.length}+</strong>
          <span>Furniture Products</span>
        </div>

      </section>

      {/* CATEGORY FILTERS */}
      <section className="shop-category-section">

        <div className="shop-section-title">
          <h2>Shop by Category</h2>
          <span>Find furniture for every space</span>
        </div>

        <div className="shop-category-list">

          <button
            className={`shop-category-button ${
              activeCategory === 'All' ? 'active' : ''
            }`}
            onClick={() => setActiveCategory('All')}
          >
            <ShoppingBag size={21} />
            <span>All Furniture</span>
          </button>

          {categories.map((category, index) => {
            const Icon = categoryIcons[index] ?? ShoppingBag

            return (
              <button
                key={category.slug}
                className={`shop-category-button ${
                  activeCategory === category.name ? 'active' : ''
                }`}
                onClick={() => setActiveCategory(category.name)}
              >
                <Icon size={21} />
                <span>{category.name}</span>
              </button>
            )
          })}

        </div>
      </section>

      {/* PRODUCTS */}
      <section
        className="shop-products-section"
        id="shop-products"
      >

        <div className="shop-products-heading">

          <div>
            <span className="shop-eyebrow">
              FIND YOUR STYLE
            </span>

            <h2>
              {activeCategory === 'All'
                ? 'All Furniture'
                : activeCategory}
            </h2>

            <p>
              Showing {filteredProducts.length} of {allProducts.length} products
            </p>
          </div>

          <div className="shop-sort">
            <ArrowUpDown size={18} />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Default Sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

        </div>

        {/* SEARCH AND PRICE FILTER */}
        <div className="shop-filter-bar">

          <div className="shop-search">
            <Search size={20} />

            <input
              type="search"
              placeholder="Search furniture, categories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
        <button
       type="button"
      onClick={() => {
        setSearch('')

        const updatedParams = new URLSearchParams(searchParams)
        updatedParams.delete('search')

        setSearchParams(updatedParams, { replace: true })
       }}
         aria-label="Clear search"
          >
            <X size={17} />
        </button>
         )}
          </div>

          <div className="shop-price-filter">
            <SlidersHorizontal size={19} />

            <label htmlFor="shop-price">
              Maximum price
            </label>

            <input
              id="shop-price"
              type="range"
              min="0"
              max={maxPriceLimit}
              step="500"
              value={Math.min(maxPrice, maxPriceLimit)}
              onChange={(event) =>
                setMaxPrice(Number(event.target.value))
              }
            />

            <strong>
              ETB {Math.min(maxPrice, maxPriceLimit).toLocaleString()}
            </strong>
          </div>

        </div>

        {/* ACTIVE FILTERS */}
        {(search ||
          activeCategory !== 'All' ||
          maxPrice < maxPriceLimit) && (

          <div className="shop-active-filters">

            <span>Filters applied</span>

            {activeCategory !== 'All' && (
              <button
                onClick={() => setActiveCategory('All')}
              >
                {activeCategory}
                <X size={14} />
              </button>
            )}

            {search && (
              <button onClick={() => setSearch('')}>
                Search: {search}
                <X size={14} />
              </button>
            )}

            <button
              className="shop-clear-filters"
              onClick={clearFilters}
            >
              Clear all
            </button>

          </div>
        )}

        {/* FIRESTORE ERROR */}
        {sellerProductsError && (
          <p role="alert">
            {sellerProductsError}
          </p>
        )}

        {/* PRODUCT GRID */}
        {filteredProducts.length > 0 ? (

          <div className="shop-product-grid">

            {filteredProducts.map((product) => (

              <ProductCard
                key={product.id}
                product={product}

                // AUTOMATIC WISHLIST HEART STATE
                isFavorite={isInWishlist(product.id)}

                // WISHLIST FUNCTIONALITY
                onToggleFavorite={toggleFavorite}

                // CART FUNCTIONALITY
                onAddToCart={handleAddToCart}

                // PRODUCT DETAILS
                onClick={(selectedProduct) =>
                  navigate(`/product/${selectedProduct.id}`)
                }
              />

            ))}

          </div>

        ) : loadingSellerProducts ? (

          <div className="shop-empty-state">
            <p>Loading furniture products...</p>
          </div>

        ) : (

          <div className="shop-empty-state">

            <ShoppingBag size={42} />

            <h3>No Furniture Found</h3>

            <p>
              We couldn't find furniture matching your search or filters.
            </p>

            <button onClick={clearFilters}>
              Clear Filters
            </button>

          </div>

        )}

      </section>

    </main>
  )
}

export default Shop
