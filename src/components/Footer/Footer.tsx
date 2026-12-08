
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaPinterestP,
  FaXTwitter,
  FaTelegram,
  FaLinkedinIn,
} from 'react-icons/fa6'

import {
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  CreditCard,
  Truck,
  ShieldCheck,
  Headphones,
} from 'lucide-react'

import { useState } from 'react'
import './Footer.css'

function Footer() {
  const [email, setEmail] = useState('')

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) return

    alert('Thank you for subscribing to Furniture Studio!')
    setEmail('')
  }

  return (
    <footer className="site-footer">

      {/* Newsletter */}
      <section className="footer-newsletter">
        <div className="newsletter-content">
          <span className="footer-eyebrow">STAY INSPIRED</span>
          <h2>Make Your Home Beautiful</h2>
          <p>
            Subscribe to receive new furniture collections,
            exclusive offers, and design inspiration.
          </p>
        </div>

        <form
          className="newsletter-form"
          onSubmit={handleSubscribe}
        >
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <button type="submit">
            Subscribe <ArrowRight size={17} />
          </button>
        </form>
      </section>

      {/* Main Footer */}
      <div className="footer-main">

        <div className="footer-brand">
          <h2>FURNITURE<span> STUDIO.</span></h2>

          <p>
            Transform your living spaces with timeless furniture,
            elegant designs, and exceptional comfort.
            Discover furniture that makes every moment special.
          </p>

          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <FaFacebookF />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
              <FaYoutube />
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
              <FaTiktok />
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">
              <FaPinterestP />
            </a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
              <FaXTwitter />
            </a>
            <a href="https://t.me" target="_blank" rel="noreferrer" aria-label="Telegram">
              <FaTelegram />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <FaLinkedinIn />
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <a href="/">Home</a>
          <a href="/shop">Shop Furniture</a>
          <a href="/gallery">Our Gallery</a>
          <a href="/category/living-room">Living Room</a>
          <a href="/category/bedroom">Bedroom</a>
          <a href="/category/dining-room">Dining Room</a>
        </div>

        <div className="footer-column">
          <h3>Customer Service</h3>
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
          <a href="/faq">Frequently Asked Questions</a>
          <a href="/shipping">Shipping Information</a>
          <a href="/returns">Returns & Refunds</a>
          <a href="/privacy">Privacy Policy</a>
        </div>

        <div className="footer-column footer-contact">
          <h3>Contact Information</h3>

          <p>
            <MapPin size={17} />
            <span>Ethiopia</span>
          </p>

          <p>
            <Phone size={17} />
            <span>Contact us for assistance</span>
          </p>

          <p>
            <Mail size={17} />
            <span>support@furniturestudio.com</span>
          </p>

          <p>
            <Clock size={17} />
            <span>Monday – Saturday</span>
          </p>
        </div>

      </div>

      {/* Service Benefits */}
      <div className="footer-benefits">
        <div>
          <Truck size={25} />
          <span>
            <strong>Delivery Service</strong>
            <small>Convenient delivery options</small>
          </span>
        </div>

        <div>
          <ShieldCheck size={25} />
          <span>
            <strong>Secure Shopping</strong>
            <small>Protected transactions</small>
          </span>
        </div>

        <div>
          <Headphones size={25} />
          <span>
            <strong>Customer Support</strong>
            <small>We're here to help</small>
          </span>
        </div>

        <div>
          <CreditCard size={25} />
          <span>
            <strong>Flexible Payments</strong>
            <small>Convenient payment options</small>
          </span>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Furniture Studio.
          All rights reserved.
        </p>

        <div>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms & Conditions</a>
        </div>
      </div>

    </footer>
  )
}

export default Footer
