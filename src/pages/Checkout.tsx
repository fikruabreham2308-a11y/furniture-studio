
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  CreditCard,
  MapPin,
  ShieldCheck,
  Truck,
  Wallet,
  Building2,
  Smartphone,
  Upload,
  X,
} from 'lucide-react'
import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { db } from '../config/firebase'
import './Checkout.css'

const PLATFORM_SELLER_ID = 'FS-PLT-1797084965466'
const DELIVERY_FEE = 500

const CBE_ACCOUNT = {
  businessName: 'Furniture Studio',
  bankName: 'Commercial Bank of Ethiopia',
  accountHolder: 'Fikru Abreham',
  accountNumber: '10000799911462',
}

const TELEBIRR_NUMBER = '0918946181'

const ETHIOPIAN_BANKS = [
  'Commercial Bank of Ethiopia (CBE)',
  'Awash Bank',
  'Bank of Abyssinia',
  'Dashen Bank',
  'Wegagen Bank',
  'Hibret Bank',
  'Oromia Bank',
  'Nib International Bank',
  'Zemen Bank',
  'Amhara Bank',
]

type PaymentMethod = 'cash' | 'bank' | 'telebirr'

function Checkout() {
  const { firebaseUser, profile } = useAuth()
  const { cartItems, subtotal, totalItems, clearCart } = useCart()

  const profileData = (profile || {}) as Record<string, any>

  const [fullName, setFullName] = useState(
    profileData.fullName || profileData.name || ''
  )
  const [email, setEmail] = useState(
    profileData.email || firebaseUser?.email || ''
  )
  const [phone, setPhone] = useState(profileData.phone || '')
  const [region, setRegion] = useState(profileData.region || '')
  const [city, setCity] = useState(profileData.city || '')
  const [subCity, setSubCity] = useState(profileData.subCity || '')
  const [streetAddress, setStreetAddress] = useState(
    profileData.address || ''
  )
  const [deliveryNote, setDeliveryNote] = useState('')

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [selectedBank, setSelectedBank] = useState(
    'Commercial Bank of Ethiopia (CBE)'
  )
  const [transactionId, setTransactionId] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState('')
  const [copied, setCopied] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [completedPaymentMethod, setCompletedPaymentMethod] = useState('')

  const deliveryAddress = useMemo(
    () =>
      [streetAddress, subCity, city, region]
        .filter(Boolean)
        .join(', '),
    [streetAddress, subCity, city, region]
  )

  const total = subtotal + DELIVERY_FEE

  const copyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(CBE_ACCOUNT.accountNumber)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy the account number. Please copy it manually.')
    }
  }

  const handleReceiptChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file for the receipt.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Receipt image must be smaller than 5 MB.')
      return
    }

    if (receiptPreview) {
      URL.revokeObjectURL(receiptPreview)
    }

    setReceiptFile(file)
    setReceiptPreview(URL.createObjectURL(file))
    setError('')
  }

  const removeReceipt = () => {
    if (receiptPreview) {
      URL.revokeObjectURL(receiptPreview)
    }

    setReceiptFile(null)
    setReceiptPreview('')
  }

  const getPaymentStatus = () => {
    if (paymentMethod === 'cash') return 'Pending'
    return 'Pending Verification'
  }

  const getPaymentName = () => {
    if (paymentMethod === 'cash') return 'Cash on Delivery'
    if (paymentMethod === 'bank') return 'Bank Transfer'
    return 'Telebirr'
  }

  const validateCheckout = () => {
    if (!firebaseUser) {
      setError('Please sign in before placing your order.')
      return false
    }

    if (profileData.status && profileData.status !== 'active') {
      setError('Your account must be active before placing an order.')
      return false
    }

    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return false
    }

    if (!email.trim()) {
      setError('Please enter your email address.')
      return false
    }

    if (!phone.trim()) {
      setError('Please enter your phone number.')
      return false
    }

    if (!city.trim() || !region.trim() || !streetAddress.trim()) {
      setError('Please complete your delivery address.')
      return false
    }

    if (!cartItems.length) {
      setError('Your shopping cart is empty.')
      return false
    }

    if (paymentMethod !== 'cash' && !transactionId.trim()) {
      setError('Please enter your payment transaction/reference number.')
      return false
    }

    return true
  }

  const handlePlaceOrder = async () => {
    setError('')

    if (!validateCheckout()) return

    setLoading(true)

    try {
      const orderNumberGenerated = `FS-${Date.now().toString().slice(-8)}`

      const items = cartItems.map((item: any) => {
        const product = item.product || {}

        return {
          productId: product.id || '',
          name: product.name || 'Furniture product',
          category: product.category || '',
          subcategory: product.subcategory || '',
          price: Number(product.price || 0),
          quantity: Number(item.quantity || 1),
          image: product.image || '',
          sellerId: product.sellerId || '',
          sellerType: product.sellerType || '',
        }
      })

            const internalItems = items.filter(
              item =>
             !item.sellerId ||
             item.sellerId === PLATFORM_SELLER_ID
            )

      const sellerItems = items.filter(
        item =>
          item.sellerId &&
          item.sellerId !== PLATFORM_SELLER_ID
      )

      const ownershipReviewItems = items.filter(
        item => !item.sellerId
      )

      const paymentDetails = {
        method: getPaymentName(),
        paymentStatus: getPaymentStatus(),
        bankName: paymentMethod === 'bank' ? selectedBank : '',
        transactionId:
          paymentMethod === 'cash' ? '' : transactionId.trim(),
        receivingAccount:
          paymentMethod === 'bank'
            ? CBE_ACCOUNT.accountNumber
            : paymentMethod === 'telebirr'
              ? TELEBIRR_NUMBER
              : '',
        receiptFileName: receiptFile?.name || '',
        verified: false,
      }

      const orderData = {
        orderNumber: orderNumberGenerated,
        userId: firebaseUser!.uid,
        customerId: firebaseUser!.uid,
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        deliveryAddress,
        region: region.trim(),
        city: city.trim(),
        subCity: subCity.trim(),
        streetAddress: streetAddress.trim(),
        deliveryNote: deliveryNote.trim(),
        items,
        subtotal,
        deliveryFee: DELIVERY_FEE,
        total,
        totalItems,
        paymentMethod: getPaymentName(),
        paymentStatus: getPaymentStatus(),
        paymentDetails,
        status: 'Processing',
        ownershipReviewRequired: ownershipReviewItems.length > 0,
        ownershipReviewItems,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      const batch = writeBatch(db)

      const orderRef = doc(db, 'orders', orderNumberGenerated)
      batch.set(orderRef, orderData)

      if (internalItems.length > 0) {
        const internalOrderRef = doc(
          db,
          'internalOrders',
          orderNumberGenerated
        )

        batch.set(internalOrderRef, {
          ...orderData,
          items: internalItems,
          sourceOrderId: orderNumberGenerated,
          orderType: 'internal',
        })
      }

      for (const item of sellerItems) {
        const sellerOrderRef = doc(collection(db, 'sellerOrders'))

        batch.set(sellerOrderRef, {
          ...orderData,
          items: [item],
          sellerId: item.sellerId,
          sourceOrderId: orderNumberGenerated,
          orderType: 'external',
          createdAt: serverTimestamp(),
        })
      }

      await batch.commit()

      setOrderNumber(orderNumberGenerated)
      setCompletedPaymentMethod(getPaymentName())

      clearCart()

      if (receiptPreview) {
        URL.revokeObjectURL(receiptPreview)
      }

      setReceiptFile(null)
      setReceiptPreview('')
    } catch (err: any) {
      console.error('Checkout error:', err)

      if (err?.code === 'permission-denied') {
        setError(
          'Permission denied by Firestore. Your Firestore security rules must allow this customer to create the required order documents.'
        )
      } else {
        setError(
          err?.message || 'Unable to place your order. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  if (orderNumber) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <div className="success-icon">
            <CheckCircle2 size={54} />
          </div>

          <h1>Thank You for Your Order!</h1>

          <p>
            Your Furniture Studio order has been received successfully.
          </p>

          <div className="success-order-number">
            <span>Order Number</span>
            <strong>{orderNumber}</strong>
          </div>

          <div className="success-payment-info">
            <span>Payment Method</span>
            <strong>{completedPaymentMethod}</strong>
            <span>Payment Status</span>
            <strong>
              {completedPaymentMethod === 'Cash on Delivery'
                ? 'Pending'
                : 'Pending Verification'}
            </strong>
          </div>

          <p className="success-message">
            {completedPaymentMethod === 'Cash on Delivery'
              ? 'Please prepare your payment when your furniture is delivered.'
              : 'Your payment will be checked by our administrator. We will update your payment status after verification.'}
          </p>

          <div className="success-actions">
            <Link to="/orders" className="checkout-primary-button">
              View My Orders
            </Link>

            <Link to="/shop" className="checkout-secondary-button">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!cartItems.length) {
    return (
      <div className="checkout-page">
        <div className="checkout-empty">
          <div className="empty-icon">
            <Truck size={42} />
          </div>

          <h2>Your Cart Is Empty</h2>
          <p>Add some furniture products before proceeding to checkout.</p>

          <Link to="/shop" className="checkout-primary-button">
            Explore Furniture
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-heading">
          <Link to="/shop" className="checkout-back-link">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <h1>Secure Checkout</h1>
          <p>Complete your information to place your furniture order.</p>
        </div>

        <div className="checkout-layout">
          <main className="checkout-main">
            <section className="checkout-section">
              <div className="section-heading">
                <span className="section-icon">
                  <CreditCard size={20} />
                </span>

                <div>
                  <h2>Customer Information</h2>
                  <p>Enter your contact details.</p>
                </div>
              </div>

              <div className="checkout-form-grid">
                <div className="checkout-field">
                  <label>Full Name *</label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="checkout-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>

                <div className="checkout-field full-width">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="09XXXXXXXX"
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="section-heading">
                <span className="section-icon">
                  <MapPin size={20} />
                </span>

                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should we deliver your furniture?</p>
                </div>
              </div>

              <div className="checkout-form-grid">
                <div className="checkout-field">
                  <label>Region *</label>
                  <input
                    value={region}
                    onChange={e => setRegion(e.target.value)}
                    placeholder="Enter region"
                  />
                </div>

                <div className="checkout-field">
                  <label>City *</label>
                  <input
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="Enter city"
                  />
                </div>

                <div className="checkout-field">
                  <label>Sub-City / Area</label>
                  <input
                    value={subCity}
                    onChange={e => setSubCity(e.target.value)}
                    placeholder="Enter sub-city or area"
                  />
                </div>

                <div className="checkout-field">
                  <label>Street Address *</label>
                  <input
                    value={streetAddress}
                    onChange={e => setStreetAddress(e.target.value)}
                    placeholder="House number, street, landmark"
                  />
                </div>

                <div className="checkout-field full-width">
                  <label>Delivery Instructions</label>
                  <textarea
                    value={deliveryNote}
                    onChange={e => setDeliveryNote(e.target.value)}
                    placeholder="Additional instructions for delivery (optional)"
                    rows={3}
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="section-heading">
                <span className="section-icon">
                  <Wallet size={20} />
                </span>

                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you want to pay for your order.</p>
                </div>
              </div>

              <div className="payment-options">
                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === 'cash' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  <span className="payment-option-icon">
                    <Truck size={22} />
                  </span>

                  <span className="payment-option-text">
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives.</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === 'cash' && <span />}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === 'bank' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('bank')}
                >
                  <span className="payment-option-icon">
                    <Building2 size={22} />
                  </span>

                  <span className="payment-option-text">
                    <strong>Bank Transfer</strong>
                    <small>Transfer to a bank account manually.</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === 'bank' && <span />}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === 'telebirr' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('telebirr')}
                >
                  <span className="payment-option-icon">
                    <Smartphone size={22} />
                  </span>

                  <span className="payment-option-text">
                    <strong>Telebirr</strong>
                    <small>Transfer using your Telebirr account.</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === 'telebirr' && <span />}
                  </span>
                </button>
              </div>

              {paymentMethod === 'bank' && (
                <div className="payment-details-panel">
                  <h3>Bank Transfer Instructions</h3>

                  <p>
                    Transfer the total amount to the Furniture Studio
                    receiving account below.
                  </p>

                  <div className="checkout-field">
                    <label>Select Your Bank</label>
                    <select
                      value={selectedBank}
                      onChange={e => setSelectedBank(e.target.value)}
                    >
                      {ETHIOPIAN_BANKS.map(bank => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="receiving-account">
                    <span>Business Name</span>
                    <strong>{CBE_ACCOUNT.businessName}</strong>

                    <span>Receiving Bank</span>
                    <strong>{CBE_ACCOUNT.bankName}</strong>

                    <span>Account Holder</span>
                    <strong>{CBE_ACCOUNT.accountHolder}</strong>

                    <span>Account Number</span>
                    <div className="account-number-row">
                      <strong>{CBE_ACCOUNT.accountNumber}</strong>
                      <button
                        type="button"
                        onClick={copyAccountNumber}
                        className="copy-account-button"
                      >
                        <Copy size={15} />
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    <span>Amount to Transfer</span>
                    <strong className="payment-amount">
                      ETB {total.toLocaleString()}
                    </strong>
                  </div>

                  <p className="payment-instruction">
                    After transferring, enter your transaction/reference
                    number below. The selected bank is the bank you use
                    to make the transfer; the receiving account above is
                    the Furniture Studio CBE account.
                  </p>
                </div>
              )}

              {paymentMethod === 'telebirr' && (
                <div className="payment-details-panel">
                  <h3>Telebirr Transfer Instructions</h3>

                  <p>
                    Open Telebirr and transfer the order amount to this
                    Furniture Studio receiving number.
                  </p>

                  <div className="telebirr-account">
                    <span>Furniture Studio Telebirr Number</span>
                    <strong>{TELEBIRR_NUMBER}</strong>

                    <span>Amount to Transfer</span>
                    <strong className="payment-amount">
                      ETB {total.toLocaleString()}
                    </strong>
                  </div>

                  <p className="payment-instruction">
                    After completing the transfer, enter your Telebirr
                    transaction/reference number below.
                  </p>
                </div>
              )}

              {paymentMethod !== 'cash' && (
                <div className="payment-verification-fields">
                  <div className="checkout-field">
                    <label>Transaction / Reference Number *</label>
                    <input
                      value={transactionId}
                      onChange={e => setTransactionId(e.target.value)}
                      placeholder="Enter your transaction ID"
                    />
                  </div>

                  <div className="checkout-field">
                    <label>Payment Receipt (Optional)</label>

                    <label className="receipt-upload">
                      <Upload size={19} />
                      <span>
                        {receiptFile
                          ? receiptFile.name
                          : 'Choose receipt image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptChange}
                      />
                    </label>

                    <small>
                      Receipt preview only. This version does not upload
                      the image to the server.
                    </small>
                  </div>

                  {receiptPreview && (
                    <div className="receipt-preview">
                      <img src={receiptPreview} alt="Payment receipt preview" />
                      <button
                        type="button"
                        onClick={removeReceipt}
                        aria-label="Remove receipt"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  )}

                  <div className="verification-note">
                    <ShieldCheck size={19} />
                    <p>
                      Your payment will remain Pending Verification until
                      the Furniture Studio administrator checks the
                      transaction.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {error && (
              <div className="checkout-error">
                {error}
              </div>
            )}

            <button
              type="button"
              className="place-order-button"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? (
                'Processing Order...'
              ) : (
                <>
                  Place Order
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="checkout-secure-note">
              <ShieldCheck size={15} />
              Your order information is submitted securely.
            </p>
          </main>

          <aside className="checkout-sidebar">
            <div className="order-summary-card">
              <h2>Order Summary</h2>

              <p className="summary-items-count">
                {totalItems} item(s) in your cart
              </p>

              <div className="summary-products">
                {cartItems.map((item: any, index: number) => {
                  const product = item.product || {}

                  return (
                    <div
                      className="summary-product"
                      key={product.id || index}
                    >
                      <div className="summary-product-image">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name || 'Furniture'}
                          />
                        ) : (
                          <div className="summary-image-placeholder">
                            <Building2 size={20} />
                          </div>
                        )}
                      </div>

                      <div className="summary-product-info">
                        <strong>{product.name || 'Furniture product'}</strong>
                        <span>Qty: {item.quantity}</span>
                        <b>
                          ETB{' '}
                          {(
                            Number(product.price || 0) *
                            Number(item.quantity || 1)
                          ).toLocaleString()}
                        </b>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>ETB {subtotal.toLocaleString()}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <strong>ETB {DELIVERY_FEE.toLocaleString()}</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total-row">
                <span>Total</span>
                <strong>ETB {total.toLocaleString()}</strong>
              </div>

              <div className="summary-delivery-note">
                <Truck size={18} />
                <span>Delivery fee is included in your total.</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Checkout
