
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react'

import {
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'

import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { db } from '../config/firebase'

import './Checkout.css'

type PaymentMethod = 'cash' | 'online'

interface CheckoutForm {
  fullName: string
  email: string
  phone: string
  region: string
  city: string
  subCity: string
  street: string
  landmark: string
  instructions: string
}

function Checkout() {
  const {
    cartItems,
    subtotal,
    totalItems,
    clearCart,
  } = useCart()

  const { firebaseUser, profile } = useAuth()

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('cash')

  const [form, setForm] = useState<CheckoutForm>({
    fullName: '',
    email: '',
    phone: '',
    region: '',
    city: '',
    subCity: '',
    street: '',
    landmark: '',
    instructions: '',
  })

  const [orderNumber, setOrderNumber] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // DELIVERY FEE
  const deliveryFee = 500
  const total = subtotal + deliveryFee

  // FORMAT PRICE
  const formatPrice = (price: number) =>
    `ETB ${price.toLocaleString('en-US')}`

  // HANDLE INPUT CHANGES
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  // PLACE ORDER AND SAVE TO FIRESTORE
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (cartItems.length === 0 || isSubmitting) {
      return
    }

    setSaveError('')

    // VERIFY CUSTOMER ACCOUNT
    if (
      !firebaseUser ||
      !profile ||
      profile.role !== 'customer' ||
      profile.status?.toLowerCase() !== 'active'
    ) {
      setSaveError(
        'Your customer account could not be verified. Please log in again.'
      )
      return
    }

    setIsSubmitting(true)

    try {
      // GENERATE ORDER REFERENCE
      const newOrderNumber =
        `FS-${Date.now().toString().slice(-8)}`

      // COMPLETE DELIVERY ADDRESS
      const deliveryAddress = [
        form.region,
        form.city,
        form.subCity,
        form.street,
        form.landmark,
      ]
        .filter(Boolean)
        .join(', ')

      // PREPARE ORDER ITEMS
      const orderItems = cartItems.map(
        ({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          image: product.image,
          category: product.category,
          price: product.price,
          quantity,
          itemTotal: product.price * quantity,
        })
      )

      // CREATE FIRESTORE BATCH
      const batch = writeBatch(db)

      // =====================================
      // 1. MAIN CUSTOMER ORDER
      // =====================================

      const orderRef = doc(
        db,
        'orders',
        newOrderNumber
      )

      batch.set(orderRef, {
        id: newOrderNumber,

        customerId: firebaseUser.uid,

        customerName: form.fullName,
        customerEmail: form.email,
        customerPhone: form.phone,

        address: deliveryAddress,
        deliveryInstructions: form.instructions,

        items: orderItems,

        subtotal,
        deliveryFee,
        total,

        payment:
          paymentMethod === 'cash'
            ? 'Cash on Delivery'
            : 'Online Payment (not yet activated)',

        paymentStatus:
          paymentMethod === 'cash'
            ? 'Pending'
            : 'Not Processed',

        status: 'Processing',

        date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),

        createdAt: serverTimestamp(),
      })

      // =====================================
      // 2. INDIVIDUAL SELLER ORDERS
      // =====================================

      for (const item of cartItems) {
        const { product, quantity } = item

        // Skip products that do not belong to a seller.
        if (
          !product.sellerId ||
          product.sellerId.trim() === ''
        ) {
          continue
        }

        const sellerOrderRef = doc(
          collection(db, 'sellerOrders')
        )

        batch.set(sellerOrderRef, {
          orderId: newOrderNumber,

          customerId: firebaseUser.uid,
          sellerId: product.sellerId,
          productId: String(product.id),

          customer: form.fullName,
          customerEmail: form.email,
          customerPhone: form.phone,

          address: deliveryAddress,

          product: product.name,
          image: product.image,

          date: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),

          amount: product.price * quantity,
          quantity,

          status: 'Processing',

          createdAt: serverTimestamp(),
        })
      }

      // =====================================
      // 3. SAVE ALL DOCUMENTS TO FIRESTORE
      // =====================================

      await batch.commit()

      // SHOW SUCCESS ONLY AFTER FIRESTORE SAVES
      setOrderNumber(newOrderNumber)

      // CLEAR CART AFTER SUCCESSFUL SAVE
      clearCart()

    } catch (error) {
      console.error(
        'Firestore order saving failed:',
        error
      )

      if (
        error instanceof Error &&
        error.message.includes('permission-denied')
      ) {
        setSaveError(
          'Firestore permission denied. Please check your Firestore security rules.'
        )
      } else {
        setSaveError(
          'Unable to save your order. Please check your connection and try again.'
        )
      }

    } finally {
      setIsSubmitting(false)
    }
  }

  // =====================================
  // ORDER SUCCESS SCREEN
  // =====================================

  if (orderNumber) {
    return (
      <main className="checkout-page">
        <section className="checkout-success">

          <div className="checkout-success-icon">
            <CheckCircle2 size={58} />
          </div>

          <span className="checkout-eyebrow">
            FURNITURE STUDIO
          </span>

          <h1>Thank You for Your Order!</h1>

          <p>
            Your order has been submitted successfully.
            Thank you for choosing Furniture Studio.
          </p>

          <div className="success-order-number">
            <span>Order Reference</span>
            <strong>{orderNumber}</strong>
          </div>

          <div className="success-payment-info">
            <span>Selected payment method</span>

            <strong>
              {paymentMethod === 'cash'
                ? 'Cash on Delivery'
                : 'Online Payment (not yet activated)'}
            </strong>
          </div>

          <p className="checkout-demo-note">
            Your order has been saved to your Furniture Studio account.
            No online payment has been processed.
          </p>

          <div className="checkout-success-actions">
            <Link
              to="/orders"
              className="checkout-primary-button"
            >
              View My Orders
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/"
              className="checkout-back-link"
            >
              Return to Home
            </Link>
          </div>

        </section>
      </main>
    )
  }

  // =====================================
  // EMPTY CART SCREEN
  // =====================================

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page">
        <section className="checkout-empty">

          <h1>Your cart is empty</h1>

          <p>
            Add some furniture before proceeding to checkout.
          </p>

          <Link
            to="/shop"
            className="checkout-primary-button"
          >
            Explore Furniture
            <ArrowRight size={18} />
          </Link>

        </section>
      </main>
    )
  }

  // =====================================
  // CHECKOUT PAGE
  // =====================================

  return (
    <main className="checkout-page">

      <div className="checkout-container">

        {/* CHECKOUT HEADING */}
        <div className="checkout-heading">

          <span className="checkout-eyebrow">
            COMPLETE YOUR PURCHASE
          </span>

          <h1>Checkout</h1>

          <p>
            Provide your details and delivery information
            to complete your order.
          </p>

        </div>

        {/* CHECKOUT PROGRESS */}
        <div className="checkout-progress">

          <div className="checkout-step completed">
            <span>1</span>
            <strong>Shopping Cart</strong>
          </div>

          <div className="checkout-progress-line" />

          <div className="checkout-step active">
            <span>2</span>
            <strong>Checkout</strong>
          </div>

          <div className="checkout-progress-line" />

          <div className="checkout-step">
            <span>3</span>
            <strong>Confirmation</strong>
          </div>

        </div>

        {/* CHECKOUT FORM */}
        <form
          className="checkout-layout"
          onSubmit={handleSubmit}
        >

          <div className="checkout-form-column">

            {/* CUSTOMER INFORMATION */}
            <section className="checkout-section">

              <div className="checkout-section-heading">

                <span className="checkout-section-icon">
                  <CreditCard size={21} />
                </span>

                <div>
                  <h2>Customer Information</h2>
                  <p>Enter your contact details.</p>
                </div>

              </div>

              <div className="checkout-fields">

                <div className="checkout-field full-width">
                  <label htmlFor="fullName">
                    Full Name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="email">
                    Email Address *
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">
                    Phone Number *
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    autoComplete="tel"
                    required
                  />
                </div>

              </div>

            </section>

            {/* DELIVERY ADDRESS */}
            <section className="checkout-section">

              <div className="checkout-section-heading">

                <span className="checkout-section-icon">
                  <MapPin size={21} />
                </span>

                <div>
                  <h2>Delivery Address</h2>
                  <p>
                    Where should we deliver your furniture?
                  </p>
                </div>

              </div>

              <div className="checkout-fields">

                <div className="checkout-field">
                  <label htmlFor="region">
                    Region *
                  </label>

                  <input
                    id="region"
                    name="region"
                    value={form.region}
                    onChange={handleChange}
                    placeholder="e.g. Central Ethiopia"
                    autoComplete="address-level1"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="city">
                    City / Town *
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter city or town"
                    autoComplete="address-level2"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="subCity">
                    Sub-city / Area *
                  </label>

                  <input
                    id="subCity"
                    name="subCity"
                    value={form.subCity}
                    onChange={handleChange}
                    placeholder="Enter your area"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="street">
                    Street / House Number *
                  </label>

                  <input
                    id="street"
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    placeholder="Street or house number"
                    autoComplete="street-address"
                    required
                  />
                </div>

                <div className="checkout-field full-width">
                  <label htmlFor="landmark">
                    Nearby Landmark
                  </label>

                  <input
                    id="landmark"
                    name="landmark"
                    value={form.landmark}
                    onChange={handleChange}
                    placeholder="e.g. Near the main market"
                  />
                </div>

                <div className="checkout-field full-width">
                  <label htmlFor="instructions">
                    Delivery Instructions

                    <span className="optional-label">
                      Optional
                    </span>
                  </label>

                  <textarea
                    id="instructions"
                    name="instructions"
                    value={form.instructions}
                    onChange={handleChange}
                    placeholder="Tell our delivery team how to find your location or any special delivery instructions..."
                    rows={4}
                  />

                </div>

              </div>

            </section>

            {/* PAYMENT METHOD */}
            <section className="checkout-section">

              <div className="checkout-section-heading">

                <span className="checkout-section-icon">
                  <CreditCard size={21} />
                </span>

                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you want to pay.</p>
                </div>

              </div>

              <div className="payment-options">

                <label
                  className={`payment-option ${
                    paymentMethod === 'cash' ? 'selected' : ''
                  }`}
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                  />

                  <span className="payment-option-icon">
                    <Truck size={23} />
                  </span>

                  <span className="payment-option-text">
                    <strong>Cash on Delivery</strong>
                    <small>
                      Pay when your furniture arrives.
                    </small>
                  </span>

                </label>

                <label
                  className={`payment-option ${
                    paymentMethod === 'online' ? 'selected' : ''
                  }`}
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                  />

                  <span className="payment-option-icon">
                    <CreditCard size={23} />
                  </span>

                  <span className="payment-option-text">
                    <strong>Online Payment</strong>

                    <small>
                      Online payment integration will be activated later.
                    </small>
                  </span>

                </label>

              </div>

            </section>

            {/* ERROR MESSAGE */}
            {saveError && (
              <div
                role="alert"
                className="checkout-save-error"
              >
                {saveError}
              </div>
            )}

            {/* BACK TO CART */}
            <Link
              to="/cart"
              className="checkout-back-link"
            >
              <ArrowLeft size={17} />
              Return to Shopping Cart
            </Link>

          </div>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">

            <div className="checkout-summary-heading">
              <h2>Your Order</h2>
              <span>{totalItems} items</span>
            </div>

            {/* ALL CART PRODUCTS */}
            <div className="checkout-summary-products">

              {cartItems.map((item) => (

                <article
                  className="checkout-summary-product"
                  key={item.product.id}
                >

                  <div className="checkout-product-image">

                    <img
                      src={item.product.image}
                      alt={item.product.name}
                    />

                    <span>{item.quantity}</span>

                  </div>

                  <div className="checkout-product-details">

                    <h3>{item.product.name}</h3>

                    <p>{item.product.category}</p>

                    <strong>
                      {formatPrice(
                        item.product.price * item.quantity
                      )}
                    </strong>

                  </div>

                </article>

              ))}

            </div>

            <div className="checkout-summary-divider" />

            {/* SUBTOTAL */}
            <div className="checkout-total-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            {/* DELIVERY FEE */}
            <div className="checkout-total-row">
              <span>Delivery Fee</span>
              <strong>{formatPrice(deliveryFee)}</strong>
            </div>

            <div className="checkout-summary-divider" />

            {/* GRAND TOTAL */}
            <div className="checkout-grand-total">
              <span>Total Amount</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            {/* PLACE ORDER */}
            <button
              type="submit"
              className="checkout-place-order"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving Order...' : 'Place Order'}
              <ArrowRight size={19} />
            </button>

            <div className="checkout-security">
              <ShieldCheck size={19} />
              <span>
                Your information is handled securely.
              </span>
            </div>

            <div className="checkout-delivery-note">
              <Truck size={19} />
              <span>
                Delivery fee shown is a demonstration estimate.
              </span>
            </div>

          </aside>

        </form>

      </div>

    </main>
  )
}

export default Checkout
