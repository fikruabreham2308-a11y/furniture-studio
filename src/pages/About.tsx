
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ArrowUpRight,
  Star,
  Heart,
  Award,
  Truck,
  ShieldCheck,
  Sofa,
  CheckCircle,
} from 'lucide-react'

import './About.css'

const testimonials = [
  {
    name: 'Sarah M.',
    role: 'Happy Customer',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
    rating: 5,
    text: 'I absolutely love my new living room furniture! The design is beautiful, the quality is excellent, and everything makes my home feel more welcoming.',
  },
  {
    name: 'Daniel K.',
    role: 'Verified Customer',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
    rating: 5,
    text: 'Furniture Studio made choosing furniture so easy. I found exactly what I needed for my home office. The experience was smooth and professional.',
  },
  {
    name: 'Martha A.',
    role: 'Happy Customer',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300',
    rating: 5,
    text: 'The furniture looks even better in person. I appreciate the attention to design, comfort, and detail. I would definitely recommend Furniture Studio!',
  },
  {
    name: 'Michael T.',
    role: 'Verified Customer',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300',
    rating: 5,
    text: 'A wonderful furniture shopping experience. I found stylish pieces that fit my space perfectly. The whole experience felt modern and convenient.',
  },
  {
    name: 'Daniel K.',
    role: 'Verified Customer',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
    rating: 5,
    text: 'Furniture Studio made choosing furniture so easy. I found exactly what I needed for my home office. The experience was smooth and professional.',
  },
  {
    name: 'Michael T.',
    role: 'Verified Customer',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300',
    rating: 5,
    text: 'A wonderful furniture shopping experience. I found stylish pieces that fit my space perfectly. The whole experience felt modern and convenient.',
  },
]

function About() {
  return (
    <main className="about-page">

      {/* ABOUT HERO */}
      <section className="about-hero">
        <div className="about-hero-overlay"></div>

        <div className="about-hero-content">
          <span className="about-eyebrow">
            <span></span> THE STORY BEHIND OUR BRAND
          </span>

          <h1>
            Creating Beautiful Spaces,
            <span> One Home at a Time.</span>
          </h1>

          <p>
            We believe every home deserves furniture that combines
            comfort, quality, and timeless design. Discover the story
            behind Furniture Studio.
          </p>

          <Link to="/shop" className="about-primary-button">
            Explore Our Collection
            <ArrowUpRight size={19} />
          </Link>
        </div>

        <div className="about-hero-bottom">
          <span>DESIGNED FOR LIVING</span>
          <span>01 — OUR STORY</span>
        </div>
      </section>

      {/* BRAND INTRODUCTION */}
      <section className="about-intro section-container">
        <div className="about-intro-image">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000"
            alt="Beautiful modern living room"
          />

          <div className="about-image-caption">
            <span>FURNITURE STUDIO</span>
            <strong>Where comfort meets design.</strong>
          </div>
        </div>

        <div className="about-intro-content">
          <span className="about-eyebrow dark-eyebrow">
            WHO WE ARE
          </span>

          <h2>
            More Than Furniture.
            <span> It's About How You Live.</span>
          </h2>

          <p>
            At Furniture Studio, we believe furniture is more than
            something that fills a room. It creates memories, brings
            people together, and makes a house feel like home.
          </p>

          <p>
            Our collection brings together beautiful designs,
            practical functionality, and everyday comfort. From
            relaxing living rooms to inspiring workspaces, we help
            you create spaces that reflect your personality.
          </p>

          <Link to="/shop" className="about-text-link">
            Discover Our Furniture
            <ArrowRight size={18} />
          </Link>

          <div className="about-intro-stats">
            <div>
              <strong>500+</strong>
              <span>Furniture Designs</span>
            </div>

            <div>
              <strong>50+</strong>
              <span>Trusted Sellers</span>
            </div>

            <div>
              <strong>100%</strong>
              <span>Style & Comfort</span>
            </div>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="about-story">
        <div className="about-story-content">
          <span className="about-eyebrow">
            OUR JOURNEY
          </span>

          <h2>
            Designed With Purpose.
            <span> Made for Your Lifestyle.</span>
          </h2>

          <p>
            Great spaces begin with thoughtful choices. We bring
            together furniture inspiration and carefully selected
            designs to make creating your dream home easier.
          </p>

          <div className="about-story-points">
            <div>
              <CheckCircle size={21} />
              <span>Thoughtful furniture selection</span>
            </div>

            <div>
              <CheckCircle size={21} />
              <span>Comfort-focused designs</span>
            </div>

            <div>
              <CheckCircle size={21} />
              <span>Style for every space</span>
            </div>
          </div>

          <Link to="/gallery" className="about-story-button">
            Explore Our Gallery
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="about-story-images">
          <img
            className="story-image-main"
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900"
            alt="Elegant modern interior"
          />

          <img
            className="story-image-small"
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600"
            alt="Contemporary furniture detail"
          />

          <div className="story-image-decoration">
            <Sofa size={29} />
            <span>Beautiful living starts here.</span>
          </div>
        </div>
      </section>

      {/* MISSION AND VALUES */}
      <section className="about-values section-container">
        <div className="about-section-heading">
          <span className="about-eyebrow dark-eyebrow">
            WHAT DRIVES US
          </span>

          <h2>Our Mission, Vision & Values</h2>

          <p>
            Everything we do is guided by our commitment to better
            living spaces and better customer experiences.
          </p>
        </div>

        <div className="about-values-grid">

          <article className="about-value-card">
            <div className="about-value-icon">
              <Heart size={27} />
            </div>

            <h3>Our Mission</h3>

            <p>
              To help people create comfortable, beautiful, and
              functional homes through inspiring furniture choices.
            </p>
          </article>

          <article className="about-value-card featured-value">
            <div className="about-value-icon">
              <Award size={27} />
            </div>

            <h3>Our Vision</h3>

            <p>
              To become a trusted destination for modern furniture
              and inspiring home design.
            </p>
          </article>

          <article className="about-value-card">
            <div className="about-value-icon">
              <ShieldCheck size={27} />
            </div>

            <h3>Our Values</h3>

            <p>
              We value quality, honesty, creativity, customer
              satisfaction, and thoughtful design.
            </p>
          </article>

        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="about-why">

        <div className="about-why-image">
          <img
            src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1100"
            alt="Premium contemporary furniture interior"
          />
        </div>

        <div className="about-why-content">
          <span className="about-eyebrow dark-eyebrow">
            THE FURNITURE STUDIO DIFFERENCE
          </span>

          <h2>
            Why Make Us Part
            <span> of Your Home?</span>
          </h2>

          <div className="about-why-item">
            <Award size={25} />

            <div>
              <h3>Beautiful Designs</h3>
              <p>
                Discover furniture styles that bring personality
                and elegance to your space.
              </p>
            </div>
          </div>

          <div className="about-why-item">
            <ShieldCheck size={25} />

            <div>
              <h3>Quality & Reliability</h3>
              <p>
                Explore thoughtfully selected products with
                comfort and practicality in mind.
              </p>
            </div>
          </div>

          <div className="about-why-item">
            <Truck size={25} />

            <div>
              <h3>Convenient Shopping</h3>
              <p>
                Find furniture for your home through a simple
                and convenient shopping experience.
              </p>
            </div>
          </div>
        </div>

      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="about-testimonials">

        <div className="about-testimonials-heading">
          <span className="about-eyebrow dark-eyebrow">
            CUSTOMER EXPERIENCES
          </span>

          <h2>
            Words From Our
            <span> Happy Customers.</span>
          </h2>

          <p>
            Every beautiful space tells a story. Here is what
            some of our customers have to say.
          </p>
        </div>

        {/* ALL CUSTOMER TESTIMONIAL CARDS */}
        <div className="testimonial-cards">

          {testimonials.map((item, index) => (
            <article
              className="testimonial-card"
              key={`${item.name}-${index}`}
            >

              {/* CUSTOMER PROFILE */}
              <div className="testimonial-person">

                <div className="testimonial-avatar-ring">
                  <div className="testimonial-avatar-inner">
                    <img
                      src={item.image}
                      alt={`Portrait of ${item.name}`}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className="testimonial-person-info">
                  <h3>{item.name}</h3>
                  <span>{item.role}</span>
                </div>

              </div>

              {/* CUSTOMER RATING */}
              <div
                className="testimonial-card-stars"
                aria-label={`${item.rating} out of 5 stars`}
              >
                {Array.from({ length: item.rating }).map((_, starIndex) => (
                  <Star
                    key={starIndex}
                    size={17}
                    fill="currentColor"
                  />
                ))}
              </div>

              {/* CUSTOMER REVIEW */}
              <p className="testimonial-card-text">
                "{item.text}"
              </p>

              {/* CARD FOOTER */}
              <div className="testimonial-card-footer">
                <span>Customer experience</span>
                <Heart size={17} />
              </div>

            </article>
          ))}

        </div>

      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="about-cta">

        <div className="about-cta-content">
          <span className="about-eyebrow">
            YOUR HOME, YOUR STYLE
          </span>

          <h2>
            Ready to Create
            <span> Your Dream Space?</span>
          </h2>

          <p>
            Discover furniture that brings your ideas to life.
            Your next favorite piece is waiting for you.
          </p>

          <Link to="/shop" className="about-primary-button">
            Start Exploring
            <ArrowUpRight size={19} />
          </Link>
        </div>

      </section>

    </main>
  )
}

export default About
