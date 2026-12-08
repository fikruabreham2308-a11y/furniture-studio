
import { Link } from 'react-router-dom'

import {
  Search,
  ShoppingCart,
  Heart,
  UserRound,
  ContactRound,
  Moon,
  Sun,
} from 'lucide-react'

import { useTheme } from '../../context/ThemeContext'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'

import './Header.css'

function Header() {
  const { theme, toggleTheme } = useTheme()
  const { totalItems } = useCart()
  const { wishlistCount } = useWishlist()

  return (
    <header className="site-header">
      <div className="header-container">

        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <span className="brand-icon">F</span>
          <span>
            FURNITURE
            <span className="brand-highlight">STUDIO</span>
          </span>
        </Link>

        {/* Search Bar */}
        <form
          className="header-search"
          onSubmit={(event) => event.preventDefault()}
        >
          <input
            type="search"
            placeholder="Search furniture, brands and more..."
            aria-label="Search furniture"
          />

          <button type="submit" aria-label="Search">
            <Search size={20} />
          </button>
        </form>

        {/* Header Actions */}
        <div className="header-actions">

          {/* Dark / Light Mode */}
          <button
            className="header-icon-button theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark'
              ? <Sun size={21} />
              : <Moon size={21} />
            }
          </button>

          {/* Wishlist with Automatic Count */}
          <Link
            to="/wishlist"
            className="header-icon-button cart-button wishlist-button"
            aria-label={`Wishlist, ${wishlistCount} saved items`}
            title="My Wishlist"
          >
            <Heart size={21} />

            {wishlistCount > 0 && (
              <span className="cart-count">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Shopping Cart with Automatic Count */}
          <Link
            to="/cart"
            className="header-icon-button cart-button"
            aria-label={`Shopping cart, ${totalItems} items`}
            title="Shopping Cart"
          >
            <ShoppingCart size={21} />

            {totalItems > 0 && (
              <span className="cart-count">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Customer Account - Login / Register */}
          <Link
            to="/login"
            className="header-icon-button account-button"
            aria-label="Account"
            title="Login or Register"
          >
            <UserRound size={21} />
            <span>Account</span>
          </Link>

          {/* Customer Profile */}
          <Link
            to="/profile"
            className="header-icon-button account-button"
            aria-label="My Profile"
            title="My Profile"
          >
            <ContactRound size={21} />
            <span>My Profile</span>
          </Link>

        </div>
      </div>
    </header>
  )
}

export default Header
