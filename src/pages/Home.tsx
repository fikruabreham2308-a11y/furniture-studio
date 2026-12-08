
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  Headphones,
  Sofa,
  BedDouble,
  Lamp,
  Armchair,
  Sparkles,
} from 'lucide-react'

import heroImage from '../assets/furniture-hero.jpg'

import './Home.css'

// =========================================
// HOME PAGE CATEGORIES
// =========================================

const categories = [
  {
    name: 'Living Room',
    description: 'Sofas, tables and comfort',
    icon: Sofa,
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700',
  },
  {
    name: 'Bedroom',
    description: 'Create your perfect retreat',
    icon: BedDouble,
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700',
  },
  {
    name: 'Lighting',
    description: 'Light up your space',
    icon: Lamp,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700',
  },
  {
    name: 'Office',
    description: 'Work in style and comfort',
    icon: Armchair,
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700',
  },
]

// =========================================
// FEATURED PRODUCTS
// =========================================

const products = [
  {
    id: 1,
    name: 'Modern Luxury Sofa',
    category: 'Living Room',
    price: 'ETB 28,500',
    oldPrice: 'ETB 32,000',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700',
    tag: 'BEST SELLER',
  },
  {
    id: 2,
    name: 'Minimalist Lounge Chair',
    category: 'Living Room',
    price: 'ETB 12,800',
    oldPrice: '',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1503602642458-232111445657?w=700',
    tag: 'POPULAR',
  },
  {
    id: 3,
    name: 'Elegant Bedroom Set',
    category: 'Bedroom',
    price: 'ETB 45,000',
    oldPrice: 'ETB 49,000',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700',
    tag: 'SALE',
  },
  {
    id: 4,
    name: 'Designer Wooden Table',
    category: 'Dining',
    price: 'ETB 16,500',
    oldPrice: '',
    rating: '4.7',
    image:
      'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=700',
    tag: 'NEW',
  },
]

// =========================================
// HOME COMPONENT
// =========================================

function Home() {
  return (
    <main className="premium-home">

      {/* ===================================
          HERO SECTION
      =================================== */}

      <section className="premium-hero">

        <div className="hero-background">
          <img
            src={heroImage}
            alt="Elegant modern living room with comfortable furniture"
          />
        </div>

        <div className="hero-overlay" />

        <div className="premium-hero-content">

          <span className="eyebrow">
            <Sparkles size={15} />
            THE ART OF BETTER LIVING
          </span>

          <h1>
            Make Your Space
            <br />
            <span>Feel Like Home.</span>
          </h1>

          <p>
            Discover thoughtfully designed furniture from trusted sellers.
            Bring comfort, elegance and personality into every corner.
          </p>

          <div className="premium-hero-actions">

            <Link to="/shop" className="premium-btn">
              Explore Collection
              <ArrowRight size={18} />
            </Link>

            <Link to="/gallery" className="hero-text-link">
              View Inspiration
            </Link>

          </div>

          <div className="hero-trust">

            <div>
              <strong>500+</strong>
              <span>Furniture Designs</span>
            </div>

            <div>
              <strong>50+</strong>
              <span>Trusted Sellers</span>
            </div>

            <div>
              <strong>100%</strong>
              <span>Style & Comfort</span>
            </div>

          </div>

        </div>
      </section>

      {/* ===================================
          CATEGORIES SECTION
      =================================== */}

      <section className="home-section">

        <div className="section-top">

          <div>
            <span className="section-eyebrow">
              EXPLORE OUR COLLECTION
            </span>

            <h2>Shop by Category</h2>

            <p>
              Find the perfect pieces for every room in your home.
            </p>
          </div>

          <Link to="/shop" className="section-link">
            View all categories
            <ArrowRight size={17} />
          </Link>

        </div>

        <div className="category-grid">

          {categories.map((category) => {
            const Icon = category.icon

            return (
              <Link
                to="/shop"
                className="category-card"
                key={category.name}
              >

                <img
                  src={category.image}
                  alt={category.name}
                />

                <div className="category-shade" />

                <div className="category-content">

                  <Icon size={22} />

                  <h3>{category.name}</h3>

                  <p>{category.description}</p>

                  <span>
                    Explore
                    <ArrowRight size={15} />
                  </span>

                </div>

              </Link>
            )
          })}

        </div>
      </section>

      {/* ===================================
          FEATURED PRODUCTS SECTION
      =================================== */}

      <section className="home-section featured-section">

        <div className="section-top">

          <div>
            <span className="section-eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>Trending Furniture</h2>

            <p>
              Discover popular designs loved by our customers.
            </p>
          </div>

          <Link to="/shop" className="section-link">
            Shop all products
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* Product grid: four columns on desktop */}

        <div className="product-grid">

          {products.map((product) => (

            <article
              className="premium-product-card"
              key={product.id}
            >

              {/* Product image */}

              <div className="product-image">

                <img
                  src={product.image}
                  alt={product.name}
                />

                <span className="product-tag">
                  {product.tag}
                </span>

                <button
                  type="button"
                  className="product-heart"
                  aria-label={`Add ${product.name} to wishlist`}
                >
                  <Heart size={19} />
                </button>

              </div>

              {/* Product information */}

              <div className="product-information">

                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <div className="product-rating">

                  <Star size={15} fill="currentColor" />

                  <span>{product.rating}</span>

                  <span className="rating-text">
                    (Customer rating)
                  </span>

                </div>

                <div className="product-prices">

                  <strong>{product.price}</strong>

                  {product.oldPrice && (
                    <del>{product.oldPrice}</del>
                  )}

                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="product-view"
                >
                  View Product
                  <ArrowRight size={16} />
                </Link>

              </div>

            </article>

          ))}

        </div>
      </section>

      {/* ===================================
          SELLER PROMOTIONAL BANNER
      =================================== */}

      <section className="seller-banner">

        <div className="seller-banner-content">

          <span className="section-eyebrow">
            GROW WITH US
          </span>

          <h2>Have Beautiful Furniture to Sell?</h2>

          <p>
            Join our multi-vendor marketplace, showcase your collection
            and reach more customers.
          </p>

          <Link to="/seller/register" className="premium-btn">
            Become a Seller
            <ArrowRight size={18} />
          </Link>

        </div>

        <div className="seller-banner-image">

          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900"
            alt="Beautiful furniture showroom"
          />

        </div>

      </section>

      {/* ===================================
          WHY CHOOSE US
      =================================== */}

      <section className="home-section benefits-section">

        <div className="benefits-heading">

          <span className="section-eyebrow">
            THE FURNITURE STUDIO DIFFERENCE
          </span>

          <h2>A Better Way to Shop Furniture</h2>

          <p>
            Everything you need for a comfortable shopping experience.
          </p>

        </div>

        <div className="benefits-grid">

          <div className="benefit-card">

            <Truck size={30} />

            <h3>Reliable Delivery</h3>

            <p>
              Convenient delivery options for your furniture orders.
            </p>

          </div>

          <div className="benefit-card">

            <ShieldCheck size={30} />

            <h3>Trusted Sellers</h3>

            <p>
              Discover products from marketplace sellers you can trust.
            </p>

          </div>

          <div className="benefit-card">

            <Headphones size={30} />

            <h3>Customer Support</h3>

            <p>
              Get assistance throughout your shopping journey.
            </p>

          </div>

        </div>
      </section>

    </main>
  )
}

export default Home
