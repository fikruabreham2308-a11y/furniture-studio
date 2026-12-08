
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Truck,
} from 'lucide-react'

import { useCart } from '../context/CartContext'

import './CartPage.css'

function CartPage() {
  const {
    cartItems,
    totalItems,
    subtotal,
    removeFromCart,
    updateQuantity,
  } = useCart()

  const formatPrice = (price: number) =>
    `ETB ${price.toLocaleString()}`

  // EMPTY CART
  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <ShoppingBag size={55} />
          </div>

          <h1>Your Shopping Cart is Empty</h1>

          <p>
            Looks like you haven't added any furniture yet.
            Discover beautiful furniture for your home.
          </p>

          <Link
            to="/cart"
            className="header-icon-button cart-button"
            aria-label={`Shopping cart, ${totalItems} items`}
          >
            <ShoppingCart size={21} />

            {totalItems > 0 && (
              <span className="cart-count">
                {totalItems}
              </span>
            )}
          </Link>

          <Link to="/" className="empty-cart-home">
            Return to Home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="cart-page">

      {/* PAGE HEADING */}
      <section className="cart-heading">
        <span>YOUR SHOPPING BAG</span>
        <h1>Shopping Cart</h1>
        <p>
          Review your selected furniture before proceeding.
        </p>
      </section>

      <div className="cart-layout">

        {/* CART PRODUCTS */}
        <section className="cart-products">

          <div className="cart-products-header">
            <h2>Your Items</h2>
            <span>{totalItems} items</span>
          </div>

          {cartItems.map((item) => (
            <article
              className="cart-item"
              key={item.product.id}
            >
              <div className="cart-item-image">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                />
              </div>

              <div className="cart-item-information">

                <span className="cart-item-category">
                  {item.product.category}
                </span>

                <h3>{item.product.name}</h3>

                <p>{item.product.subcategory}</p>

                <strong className="cart-item-price">
                  {formatPrice(item.product.price)}
                </strong>

                <div className="cart-item-actions">

                  {/* QUANTITY */}
                  <div className="cart-quantity">

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.quantity - 1
                        )
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.quantity + 1
                        )
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>

                  </div>

                  {/* REMOVE */}
                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() =>
                      removeFromCart(item.product.id)
                    }
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>

                </div>
              </div>

              <div className="cart-item-total">
                <span>Item Total</span>
                <strong>
                  {formatPrice(
                    item.product.price * item.quantity
                  )}
                </strong>
              </div>

            </article>
          ))}

          <Link to="/shop" className="continue-shopping">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

        </section>

        {/* ORDER SUMMARY */}
        <aside className="cart-summary">

          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Items ({totalItems})</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <p className="summary-note">
            Delivery fees and any applicable charges will be
            calculated during checkout.
          </p>

          <Link
            to="/checkout"
            className="checkout-button"
          >
            Proceed to Checkout
            <ArrowRight size={18} />
          </Link>

          <div className="cart-trust">

            <div>
              <ShieldCheck size={20} />
              <span>Secure Shopping</span>
            </div>

            <div>
              <Truck size={20} />
              <span>Reliable Delivery</span>
            </div>

          </div>

        </aside>

      </div>

    </main>
  )
}

export default CartPage
