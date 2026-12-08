
import { Heart, ShoppingBag, Star } from 'lucide-react'
import type { Product } from '../../types'
import './ProductCard.css'

interface ProductCardProps {
  product: Product
  isFavorite?: boolean
  onToggleFavorite?: (id: number) => void
  onAddToCart?: (product: Product) => void
  onClick?: (product: Product) => void
}

function ProductCard({
  product,
  isFavorite = false,
  onToggleFavorite,
  onAddToCart,
  onClick,
}: ProductCardProps) {
  return (
    <article className="product-card">
      {/* Product Image */}
      <div
        className="product-card-image"
        onClick={() => onClick?.(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onClick?.(product)
          }
        }}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.opacity = '0'
          }}
        />

        {/* Product Badge */}
        {product.badge && (
          <span className="product-badge">
            {product.badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          className={`product-favorite ${isFavorite ? 'active' : ''}`}
          onClick={(event) => {
            event.stopPropagation()
            onToggleFavorite?.(product.id)
          }}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isFavorite}
          title={isFavorite ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart
            size={19}
            fill={isFavorite ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {/* Product Information */}
      <div className="product-card-content">
        <span className="product-subcategory">
          {product.subcategory}
        </span>

        <h3>{product.name}</h3>

        <p className="product-description">
          {product.description}
        </p>

        {/* Product Rating */}
        <div className="product-rating">
          <Star size={15} fill="currentColor" />
          <span>{product.rating}</span>
          <span>({product.reviews} reviews)</span>
        </div>

        {/* Price and Cart Button */}
        <div className="product-card-bottom">
          <strong>
            ETB {product.price.toLocaleString()}
          </strong>

          <button
            type="button"
            className="product-add-cart"
            onClick={() => onAddToCart?.(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={17} />
            Add
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
