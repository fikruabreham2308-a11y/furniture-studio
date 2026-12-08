
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

import ProductCard from '../components/ProductCard/ProductCard'
import { getCategoryBySlug } from '../data/categories'
import type { Product } from '../types'

import './CategoryPage.css'

function CategoryPage() {
  const { categoryName } = useParams()
  const navigate = useNavigate()

  const category = getCategoryBySlug(categoryName ?? '')

  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(100000)
  const [favorites, setFavorites] = useState<number[]>([])

  const maxPriceLimit = useMemo(() => {
    if (!category) return 100000

    return Math.max(
      ...category.products.map((product) => product.price),
      1000
    )
  }, [category])

  useEffect(() => {
    setActiveCategory('All')
    setSearch('')
    setSort('featured')
    setMaxPrice(maxPriceLimit)
    setFavorites([])
  }, [categoryName, maxPriceLimit])

  const filteredProducts = useMemo(() => {
    if (!category) return []

    let result = [...category.products]

    // Filter by subcategory
    if (activeCategory !== 'All') {
      result = result.filter(
        (product) => product.subcategory === activeCategory
      )
    }

    // Search products
    if (search.trim()) {
      const searchTerm = search.toLowerCase()

      result = result.filter((product) =>
        [
          product.name,
          product.category,
          product.subcategory,
          product.description,
        ]
          .join(' ')
          .toLowerCase()
          .includes(searchTerm)
      )
    }

    // Filter by price
    result = result.filter(
      (product) => product.price <= maxPrice
    )

    // Sort products
    if (sort === 'price-low') {
      result.sort((a, b) => a.price - b.price)
    } else if (sort === 'price-high') {
      result.sort((a, b) => b.price - a.price)
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating)
    } else if (sort === 'featured') {
      result.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured)
      )
    }

    return result
  }, [category, activeCategory, search, maxPrice, sort])

  const toggleFavorite = (id: number) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const clearFilters = () => {
    setActiveCategory('All')
    setSearch('')
    setMaxPrice(maxPriceLimit)
    setSort('featured')
  }

  const exploreProducts = () => {
    document
      .getElementById('category-products')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleAddToCart = (product: Product) => {
    // Cart integration will be connected in the next stage.
    window.alert(
      `${product.name} selected. Cart integration is our next step.`
    )
  }

  if (!category) {
    return (
      <main className="category-page">
        <div className="no-products">
          <h2>Category Not Found</h2>
          <p>The furniture category you requested does not exist.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="category-page">

      {/* BREADCRUMB */}
      {/* <div className="category-breadcrumb">
        Home / Categories / <span>{category.name}</span>
      </div> */}

      {/* CATEGORY INTRODUCTION */}
      <section className="category-intro">
        <span className="category-eyebrow">
          FURNITURE STUDIO COLLECTION
        </span>

        <h1>{category.name}</h1>

        <p>{category.description}</p>
      </section>

      {/* CATEGORY HERO */}
      <section
        className="living-hero"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(20, 17, 14, 0.82),
              rgba(20, 17, 14, 0.12)
            ),
            url("${category.bannerImage}")
          `,
        }}
      >
        <div className="living-hero-content">
          <span>DISCOVER YOUR STYLE</span>

          <h2>
            Make Your {category.name} Beautiful
          </h2>

          <p>
            Discover carefully selected furniture designed
            to bring comfort, elegance, and personality
            into your home.
          </p>

          <button onClick={exploreProducts}>
            Explore Collection
          </button>
        </div>
      </section>

      {/* SUBCATEGORIES */}
      <section className="subcategory-section">
        <div className="section-heading">
          <span className="category-eyebrow">
            EXPLORE COLLECTIONS
          </span>

          <h2>Shop by Category</h2>
        </div>

        <div className="subcategory-list">
          {category.subcategories.map((subcategory) => (
            <button
              key={subcategory}
              className={`subcategory-button ${
                activeCategory === subcategory ? 'selected' : ''
              }`}
              onClick={() => setActiveCategory(subcategory)}
            >
              {subcategory}
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section
        className="living-products"
        id="category-products"
      >
        <div className="product-section-heading">
          <div>
            <span className="category-eyebrow">
              OUR PRODUCTS
            </span>

            <h2>{category.name} Collection</h2>

            <p>
              Showing {filteredProducts.length} of{' '}
              {category.products.length} products
            </p>
          </div>

          <div className="product-sort">
            <ArrowUpDown size={17} />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="product-filters">
          <div className="product-search">
            <Search size={19} />

            <input
              type="search"
              placeholder={`Search ${category.name.toLowerCase()}...`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="price-filter">
            <SlidersHorizontal size={18} />

            <label htmlFor="price-range">
              Maximum price:
            </label>

            <input
              id="price-range"
              type="range"
              min="1000"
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

        {/* PRODUCT GRID */}
        
   
{/* PRODUCT GRID */}
{filteredProducts.length > 0 ? (
  <div className="living-product-grid">
    {filteredProducts.map((product) => (
      <ProductCard
        key={product.id}
        product={product}
        isFavorite={favorites.includes(product.id)}
        onToggleFavorite={toggleFavorite}
        onAddToCart={handleAddToCart}
        onClick={(selectedProduct) =>
          navigate(`/product/${selectedProduct.id}`)
        }
      />
    ))}
  </div>
) : (
  <div className="no-products">
    <h3>No Products Found</h3>

    <p>
      We couldn't find products matching your search
      or filters.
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

export default CategoryPage
