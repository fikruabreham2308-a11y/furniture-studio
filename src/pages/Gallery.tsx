
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Images } from 'lucide-react'

import { allProducts, categories } from '../data/categories'

import './Gallery.css'

function Gallery() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('All')

  const galleryProducts = useMemo(() => {
    if (activeCategory === 'All') {
      return allProducts
    }

    return allProducts.filter(
      (product) => product.category === activeCategory
    )
  }, [activeCategory])

  return (
    <main className="gallery-page">

      {/* GALLERY HERO */}
      <section className="gallery-hero">
        <div className="gallery-hero-content">
          <span className="gallery-eyebrow">
            FURNITURE STUDIO / OUR INSPIRATION
          </span>

          <h1>
            Spaces That
            <span> Tell a Story.</span>
          </h1>

          <p>
            Explore beautiful furniture collections and discover
            inspiring ideas to transform every corner of your home.
          </p>

          <button
            className="gallery-hero-button"
            onClick={() =>
              document
                .getElementById('gallery-collection')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore Gallery
            <ArrowUpRight size={19} />
          </button>
        </div>

        <div className="gallery-hero-note">
          <span>01 — 07</span>
          <span>DESIGN YOUR SPACE</span>
        </div>
      </section>

      {/* GALLERY INTRO */}
      <section className="gallery-intro">
        <div>
          <span className="gallery-eyebrow">A WORLD OF DESIGN</span>
          <h2>Discover Our Gallery</h2>
          <p>
            From elegant living rooms to peaceful bedrooms,
            find inspiration for your perfect home.
          </p>
        </div>

        <div className="gallery-total">
          <Images size={25} />
          <div>
            <strong>{allProducts.length}</strong>
            <span>Design Inspirations</span>
          </div>
        </div>
      </section>

      {/* CATEGORY FILTER */}
      <section className="gallery-collection" id="gallery-collection">
        <div className="gallery-heading">
          <div>
            <span className="gallery-eyebrow">VISUAL COLLECTION</span>
            <h2>Explore by Space</h2>
          </div>

          <span className="gallery-count">
            {galleryProducts.length} Items
          </span>
        </div>

        <div className="gallery-filters">
          <button
            className={activeCategory === 'All' ? 'active' : ''}
            onClick={() => setActiveCategory('All')}
          >
            All Designs
          </button>

          {categories.map((category) => (
            <button
              key={category.slug}
              className={
                activeCategory === category.name ? 'active' : ''
              }
              onClick={() => setActiveCategory(category.name)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* IMAGE GRID */}
        {galleryProducts.length > 0 ? (
          <div className="gallery-grid">
            {galleryProducts.map((product, index) => (
              <article
                className="gallery-card"
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="gallery-image-wrapper">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading={index > 5 ? 'lazy' : 'eager'}
                  />

                  <div className="gallery-image-overlay">
                    <span>VIEW DESIGN</span>
                    <ArrowUpRight size={23} />
                  </div>

                  {product.badge && (
                    <span className="gallery-badge">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="gallery-card-info">
                  <div>
                    <span>{product.category}</span>
                    <h3>{product.name}</h3>
                  </div>

                  <ArrowUpRight size={20} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty">
            <Images size={40} />
            <h3>No designs available</h3>
            <p>There are no products in this category yet.</p>
          </div>
        )}
      </section>

      {/* GALLERY FOOTER BANNER */}
      <section className="gallery-bottom-banner">
        <span>MAKE YOUR HOME BEAUTIFUL</span>
        <h2>Your Dream Space Starts Here.</h2>
        <p>
          Find the furniture that matches your style and makes
          your home feel special.
        </p>
        <button onClick={() => navigate('/shop')}>
          Shop Furniture
          <ArrowUpRight size={18} />
        </button>
      </section>

    </main>
  )
}

export default Gallery
