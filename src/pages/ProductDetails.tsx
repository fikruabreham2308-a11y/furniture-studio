
import { useCart } from '../context/CartContext'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Heart,
  ShoppingBag,
  Star,
  Minus,
  Plus,
  ArrowLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
} from 'lucide-react'

import {
  doc,
  getDoc,
} from 'firebase/firestore'

import { db } from '../config/firebase'
import ProductCard from '../components/ProductCard/ProductCard'
import {
  getProductById,
  allProducts,
} from '../data/categories'
import type { Product } from '../types'

import './ProductDetails.css'

function ProductDetails() {
  const { productId } = useParams()
  const navigate = useNavigate()

  // CART CONTEXT
  const { addToCart } = useCart()

  // CHECK LOCAL PRODUCT CATALOG
  const staticProduct = getProductById(Number(productId))

  // FIRESTORE SELLER PRODUCT STATE
  const [sellerProduct, setSellerProduct] = useState<Product | null>(null)
  const [loadingSellerProduct, setLoadingSellerProduct] = useState(
    !staticProduct
  )

  // PRODUCT STATES
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [cartMessage, setCartMessage] = useState('')

  // LOAD SELLER PRODUCT FROM FIRESTORE
  useEffect(() => {
    let isMounted = true

    const loadSellerProduct = async () => {
      // Local products do not need a Firestore lookup.
      if (!productId || staticProduct) {
        setSellerProduct(null)
        setLoadingSellerProduct(false)
        return
      }

      setLoadingSellerProduct(true)
      setSellerProduct(null)

      try {
        const productRef = doc(db, 'products', productId)
        const productSnapshot = await getDoc(productRef)

        if (!isMounted) return

        if (
          productSnapshot.exists() &&
          productSnapshot.data().status === 'approved'
        ) {
          const data = productSnapshot.data()

          const loadedProduct: Product = {
            id: Number(data.id ?? productSnapshot.id),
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
            ...(data.sellerId
              ? { sellerId: String(data.sellerId) }
              : {}),
          }

          setSellerProduct(loadedProduct)
        } else {
          setSellerProduct(null)
        }
      } catch (error) {
        console.error('Failed to load seller product:', error)

        if (isMounted) {
          setSellerProduct(null)
        }
      } finally {
        if (isMounted) {
          setLoadingSellerProduct(false)
        }
      }
    }

    loadSellerProduct()

    return () => {
      isMounted = false
    }
  }, [productId, staticProduct])

  // USE LOCAL PRODUCT OR FIRESTORE PRODUCT
  const product = staticProduct ?? sellerProduct

  // RELATED PRODUCTS
  const relatedProducts = useMemo(() => {
    if (!product) return []

    return allProducts
      .filter(
        (item) =>
          item.id !== product.id &&
          item.category === product.category
      )
      .slice(0, 4)
  }, [product])

  // ADD PRODUCT TO CART
  const handleAddToCart = (selectedProduct: Product) => {
    addToCart(selectedProduct, quantity)

    setCartMessage(
      `${quantity} × ${selectedProduct.name} added to your cart!`
    )

    navigate('/cart')
  }

  // CHANGE QUANTITY
  const handleQuantityChange = (amount: number) => {
    setQuantity((current) => Math.max(1, current + amount))
  }

  // LOADING STATE
  if (loadingSellerProduct && !product) {
    return (
      <main className="product-details-page">
        <div className="product-not-found">
          <h1>Loading Product...</h1>
          <p>Please wait while we load the furniture details.</p>
        </div>
      </main>
    )
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <main className="product-details-page">
        <div className="product-not-found">
          <h1>Product Not Found</h1>
          <p>Sorry, this furniture product is not available.</p>
          <button onClick={() => navigate('/shop')}>
            Explore Furniture
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="product-details-page">

      {/* BREADCRUMB */}
      {/* <div className="product-breadcrumb">
        <button onClick={() => navigate('/')}>Home</button>
        <span>/</span>
        <button
          onClick={() =>
            navigate(
              `/category/${product.category
                .toLowerCase()
                .replace(/\s+/g, '-')}`
            )
          }
        >
          {product.category}
        </button>
        <span>/</span>
        <span>{product.name}</span>
      </div> */}

      {/* PRODUCT DETAILS */}
      <section className="product-details-container">

        {/* PRODUCT IMAGE */}
        <div className="product-gallery">
          <div className="product-main-image">
            <img
              src={product.image}
              alt={product.name}
              key={selectedImage}
            />

            {product.badge && (
              <span className="details-product-badge">
                {product.badge}
              </span>
            )}

            <button
              className={`details-wishlist ${
                isFavorite ? 'active' : ''
              }`}
              onClick={() => setIsFavorite(!isFavorite)}
              aria-label="Add to wishlist"
            >
              <Heart
                size={22}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <div className="product-thumbnail-list">
            <button
              className="product-thumbnail active"
              onClick={() => setSelectedImage(0)}
            >
              <img src={product.image} alt={product.name} />
            </button>
          </div>
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="product-information">

          <span className="details-category">
            {product.category} / {product.subcategory}
          </span>

          <h1>{product.name}</h1>

          <div className="details-rating">
            <div className="details-stars">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={17}
                  fill={
                    index < Math.round(product.rating)
                      ? 'currentColor'
                      : 'none'
                  }
                />
              ))}
            </div>

            <strong>{product.rating}</strong>
            <span>({product.reviews} reviews)</span>
          </div>

          <div className="details-price">
            <span>ETB {product.price.toLocaleString()}</span>
          </div>

          <div className="details-divider" />

          <div className="details-description">
            <h3>Product Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="details-availability">
            <Check size={17} />
            <span>Available for purchase</span>
          </div>

          {/* QUANTITY */}
          <div className="quantity-section">
            <label>Quantity</label>

            <div className="quantity-control">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span>{quantity}</span>

              <button
                onClick={() => handleQuantityChange(1)}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* PURCHASE BUTTONS */}
          <div className="details-actions">
            <button
              className="details-add-cart"
              onClick={() => handleAddToCart(product)}
            >
              <ShoppingBag size={19} />
              Add to Cart
            </button>

            <button
              className={`details-heart-button ${
                isFavorite ? 'active' : ''
              }`}
              onClick={() => setIsFavorite(!isFavorite)}
              aria-label="Toggle wishlist"
            >
              <Heart
                size={21}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {cartMessage && (
            <div className="cart-success-message">
              <Check size={17} />
              {cartMessage}
            </div>
          )}

          {/* CUSTOMER BENEFITS */}
          <div className="product-benefits">
            <div>
              <Truck size={22} />
              <span>
                <strong>Delivery Service</strong>
                <small>Convenient delivery options</small>
              </span>
            </div>

            <div>
              <ShieldCheck size={22} />
              <span>
                <strong>Secure Shopping</strong>
                <small>Shop with confidence</small>
              </span>
            </div>

            <div>
              <RotateCcw size={22} />
              <span>
                <strong>Customer Support</strong>
                <small>We're here to help</small>
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="related-heading">
            <span>YOU MAY ALSO LIKE</span>
            <h2>Related Furniture</h2>
            <p>Discover more furniture from this collection.</p>
          </div>

          <div className="related-product-grid">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onClick={(selectedProduct) =>
                  navigate(`/product/${selectedProduct.id}`)
                }
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </section>
      )}

      <button
        className="back-to-products"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={17} />
        Back to Products
      </button>

    </main>
  )
}

export default ProductDetails
