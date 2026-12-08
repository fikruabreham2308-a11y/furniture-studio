
import { Link } from 'react-router-dom'
import {
  Heart,
  ShoppingCart,
  ArrowRight,
  Trash2,
  ShoppingBag,
} from 'lucide-react'

import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'

import './Wishlist.css'

function Wishlist() {
  const {
    wishlistItems,
    removeFromWishlist,
  } = useWishlist()

  const { addToCart } = useCart()

  return (
    <main className="wishlist-page">

      {/* PAGE HEADER */}
      <section className="wishlist-header">
        <div className="wishlist-header-content">
          <span className="wishlist-eyebrow">
            YOUR PERSONAL COLLECTION
          </span>

          <h1>
            My <span>Wishlist</span>
          </h1>

          <p>
            Keep the furniture you love close.
            Your favorite pieces are waiting for you.
          </p>

          <div className="wishlist-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>My Wishlist</span>
          </div>
        </div>

        <div className="wishlist-header-icon">
          <Heart size={55} strokeWidth={1} />
        </div>
      </section>

      {/* WISHLIST CONTENT */}
      <section className="wishlist-container">

        <div className="wishlist-section-heading">
          <div>
            <span className="wishlist-label">
              SAVED FOR LATER
            </span>

            <h2>Your Favorite Pieces</h2>
          </div>

          <span className="wishlist-count">
            {wishlistItems.length} Items
          </span>
        </div>

        {wishlistItems.length === 0 ? (

          /* EMPTY WISHLIST */
          <div className="wishlist-empty">

            <div className="wishlist-empty-icon">
              <Heart size={48} strokeWidth={1.2} />
              <span>+</span>
            </div>

            <span className="wishlist-empty-label">
              YOUR COLLECTION STARTS HERE
            </span>

            <h2>Your Wishlist is Empty</h2>

            <p>
              You haven't saved any furniture yet.
              Explore our beautiful collection and save the
              pieces that inspire you.
            </p>

            <Link
              to="/shop"
              className="wishlist-shop-button"
            >
              <ShoppingBag size={18} />
              Explore Furniture
              <ArrowRight size={17} />
            </Link>

            <Link to="/" className="wishlist-home-link">
              Return to Homepage
            </Link>

          </div>

        ) : (

          /* WISHLIST PRODUCTS */
          <div className="wishlist-grid">

            {wishlistItems.map((product) => (
              <article
                className="wishlist-card"
                key={product.id}
              >

                <div className="wishlist-card-image">

                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />

                  <button
                    type="button"
                    className="wishlist-remove"
                    aria-label="Remove from wishlist"
                    title="Remove from wishlist"
                    onClick={() => removeFromWishlist(product.id)}
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

                <div className="wishlist-card-info">

                  <span className="wishlist-product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <p className="wishlist-product-description">
                    {product.description}
                  </p>

                  <div className="wishlist-card-bottom">

                    <strong>
                      ETB {product.price.toLocaleString()}
                    </strong>

                    <button
                      type="button"
                      className="wishlist-cart-button"
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingCart size={16} />
                      Add to Cart
                    </button>

                  </div>

                  <Link
                    to={`/product/${product.id}`}
                    className="wishlist-view-link"
                  >
                    View Product
                    <ArrowRight size={14} />
                  </Link>

                </div>

              </article>
            ))}

          </div>

        )}

      </section>

    </main>
  )
}

export default Wishlist
