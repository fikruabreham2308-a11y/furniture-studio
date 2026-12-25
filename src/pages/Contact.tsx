
import { useState, type FormEvent } from 'react'

import emailjs from '@emailjs/browser'

import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Headphones,
  Clock,
  Send,
  CheckCircle,
  Phone,
  Sparkles,
} from 'lucide-react'

import './Contact.css'

type ContactStatus = 'success' | 'error' | null

function Contact() {
  const [isSending, setIsSending] = useState(false)
  const [status, setStatus] = useState<ContactStatus>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget

    setIsSending(true)
    setStatus(null)

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey) {
      console.error('EmailJS configuration is missing.')

      setIsSending(false)
      setStatus('error')
      return
    }

    try {
      await emailjs.sendForm(
        serviceId,
        templateId,
        form,
        {
          publicKey,
        }
      )

      setStatus('success')
      form.reset()

    } catch (error) {
      console.error('Contact email sending failed:', error)
      setStatus('error')

    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="contact-page">

      {/* CONTACT HERO */}
      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="contact-hero-content">
          <span className="contact-eyebrow">
            <span></span>
            WE WOULD LOVE TO HEAR FROM YOU
          </span>

          <h1>
            Let's Create
            <span> Something Beautiful.</span>
          </h1>

          <p>
            Have a question, need assistance, or looking for the
            perfect furniture for your space? Our team is ready
            to help you.
          </p>

          <a href="#contact-form" className="contact-hero-button">
            Get in Touch
            <ArrowUpRight size={19} />
          </a>
        </div>

        <div className="contact-hero-bottom">
          <span>FURNITURE STUDIO</span>
          <span>LET'S TALK — 01</span>
        </div>
      </section>

      {/* CONTACT INTRODUCTION */}
      <section className="contact-intro">
        <div className="contact-intro-heading">
          <span className="contact-label">
            <Sparkles size={15} />
            CONNECT WITH US
          </span>

          <h2>
            We're Here to Make
            <span> Your Experience Better.</span>
          </h2>

          <p>
            Whether you're choosing a new sofa, furnishing your
            home, or need help with an order, we're just a message
            away.
          </p>
        </div>

        <div className="contact-info-grid">

          <article className="contact-info-card">
            <div className="contact-info-icon">
              <Mail size={25} />
            </div>

            <h3>Email Support</h3>

            <p>
              Send us your questions and inquiries through our
              contact form.
            </p>

            <a href="#contact-form">
              Send an email <ArrowRight size={16} />
            </a>
          </article>

          <article className="contact-info-card contact-info-featured">
            <div className="contact-info-icon">
              <MessageCircle size={25} />
            </div>

            <h3>General Inquiries</h3>

            <p>
              Have an idea, suggestion, or question? We'd be
              happy to hear from you.
            </p>

            <a href="#contact-form">
              Talk to our team <ArrowRight size={16} />
            </a>
          </article>

          <article className="contact-info-card">
            <div className="contact-info-icon">
              <Headphones size={25} />
            </div>

            <h3>Customer Support</h3>

            <p>
              Need help with a product or an order? Tell us
              what you need assistance with.
            </p>

            <a href="#contact-form">
              Get assistance <ArrowRight size={16} />
            </a>
          </article>

        </div>
      </section>

      {/* MAIN CONTACT SECTION */}
      <section className="contact-main" id="contact-form">

        <div className="contact-details">

          <span className="contact-label">
            CONTACT OUR TEAM
          </span>

          <h2>
            Let's Start a
            <span> Conversation.</span>
          </h2>

          <p className="contact-details-description">
            Your dream space starts with a conversation.
            Share your thoughts with us and let's find the
            right furniture solutions together.
          </p>

          <div className="contact-detail-item">
            <div className="contact-detail-icon">
              <Mail size={21} />
            </div>

            <div>
              <h3>Email Communication</h3>
              <p>Send your message through our contact form.</p>
            </div>
          </div>

          <div className="contact-detail-item">
            <div className="contact-detail-icon">
              <Clock size={21} />
            </div>

            <div>
              <h3>Response Time</h3>
              <p>Our team will respond as soon as possible.</p>
            </div>
          </div>

          <div className="contact-detail-item">
            <div className="contact-detail-icon">
              <Phone size={21} />
            </div>

            <div>
              <h3>Customer Care</h3>
              <p>We're happy to help with your furniture questions.</p>
            </div>
          </div>

          {/* SOCIAL LINKS */}
          <div className="contact-social">
            <span>STAY CONNECTED</span>

            <div>
              <a href="#contact-form" aria-label="Instagram">
                <Sparkles size={19} />
              </a>

              <a href="#contact-form" aria-label="Facebook">
                <MessageCircle size={19} />
              </a>

              <a href="#contact-form" aria-label="Email">
                <Mail size={19} />
              </a>
            </div>
          </div>

          <div className="contact-decoration">
            <span>F</span>

            <div>
              <strong>FURNITURE STUDIO</strong>
              <small>DESIGNED FOR BETTER LIVING</small>
            </div>
          </div>

        </div>

        {/* CONTACT FORM */}
        <div className="contact-form-wrapper">

          <div className="contact-form-heading">
            <span>YOUR MESSAGE</span>

            <h3>Send Us a Message</h3>

            <p>
              Fill in the details below. We'll get back to you
              as soon as we can.
            </p>
          </div>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            <div className="contact-form-row">

              <div className="contact-field">
                <label htmlFor="contact-name">
                  Your Name *
                </label>

                <input
                  id="contact-name"
                  type="text"
                  name="from_name"
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">
                  Email Address *
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="from_email"
                  placeholder="example@gmail.com"
                  required
                />
              </div>

            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">
                Subject *
              </label>

              <select
                id="contact-subject"
                name="subject"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select a subject
                </option>

                <option value="Product Inquiry">
                  Product Inquiry
                </option>

                <option value="Order Support">
                  Order Support
                </option>

                <option value="Delivery Question">
                  Delivery Question
                </option>

                <option value="Partnership">
                  Business Partnership
                </option>

                <option value="Feedback">
                  Feedback & Suggestions
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">
                Your Message *
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows={6}
                placeholder="Tell us how we can help you..."
                required
                minLength={10}
              ></textarea>
            </div>

            <button
              type="submit"
              className="contact-submit-button"
              disabled={isSending}
            >
              {isSending ? (
                <>
                  <span className="contact-spinner"></span>
                  Sending Message...
                </>
              ) : (
                <>
                  Send Message
                  <Send size={18} />
                </>
              )}
            </button>

            {status === 'success' && (
              <div
                className="contact-status contact-success"
                role="status"
              >
                <CheckCircle size={20} />

                <span>
                  Your message has been sent successfully!
                </span>
              </div>
            )}

            {status === 'error' && (
              <div
                className="contact-status contact-error"
                role="alert"
              >
                <Mail size={20} />

                <span>
                  Sorry, we couldn't send your message.
                  Please check your connection and try again.
                </span>
              </div>
            )}

            <p className="contact-privacy">
              Your information is used only to respond to your inquiry.
            </p>

          </form>
        </div>

      </section>

      {/* BOTTOM BANNER */}
      <section className="contact-bottom-banner">

        <div>
          <span className="contact-label">
            LET'S BUILD SOMETHING SPECIAL
          </span>

          <h2>
            Your Home Deserves
            <span> Something Beautiful.</span>
          </h2>

          <p>
            Explore our furniture collection and find inspiration
            for your next beautiful space.
          </p>
        </div>

        <a href="/shop" className="contact-bottom-button">
          Explore Collection
          <ArrowUpRight size={19} />
        </a>

      </section>

    </main>
  )
}

export default Contact
