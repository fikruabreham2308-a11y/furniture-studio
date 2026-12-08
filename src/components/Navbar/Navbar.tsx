
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LayoutGrid, ChevronDown } from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const [showCategories, setShowCategories] = useState(false)

  const links = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  const categories = [
    { name: 'Living Room', slug: 'living-room' },
    { name: 'Bedroom', slug: 'bedroom' },
    { name: 'Dining Room', slug: 'dining-room' },
    { name: 'Home Office', slug: 'home-office' },
    { name: 'Outdoor & Patio', slug: 'outdoor-patio' },
    { name: 'Kids & Nursery', slug: 'kids-nursery' },
    { name: 'Home Decor & Lighting', slug: 'home-decor-lighting' },
  ]

  return (
    <nav className="main-navbar">
      <div className="navbar-container">

        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            {link.name}
          </NavLink>
        ))}

        {/* Categories Dropdown */}
        <div className="category-menu">

          <button
            type="button"
            className="category-menu-button"
            onClick={() => setShowCategories(!showCategories)}
            aria-expanded={showCategories}
          >
            <LayoutGrid size={17} />
            <span>Categories</span>
            <ChevronDown
              size={15}
              className={showCategories ? 'chevron-open' : ''}
            />
          </button>

          {showCategories && (
            <div className="category-dropdown">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  to={`/category/${category.slug}`}
                  className="category-dropdown-link"
                  onClick={() => setShowCategories(false)}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

        </div>

      </div>
    </nav>
  )
}

export default Navbar
