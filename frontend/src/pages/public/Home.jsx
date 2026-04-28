import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import {
  FiHeart, FiCamera, FiMusic, FiMapPin, FiStar, FiArrowRight,
  FiCheck, FiUsers, FiDollarSign, FiCalendar, FiMessageSquare,
  FiShield, FiZap, FiTrendingUp, FiAward, FiChevronDown
} from 'react-icons/fi';
import './Home.css';

const FEATURES = [
  { icon: FiDollarSign, title: 'Smart Budget Tracker', desc: 'Track every expense, get alerts before you overspend. Real-time budget analysis with category breakdown.', color: '#f59e0b' },
  { icon: FiUsers, title: 'Guest Management', desc: 'Manage RSVPs, dietary needs, seating arrangements and send digital invitations automatically.', color: '#3b82f6' },
  { icon: FiCalendar, title: 'Task Checklist', desc: 'Never miss a deadline. Smart task management with reminders and dependency tracking.', color: '#10b981' },
  { icon: FiCamera, title: 'Vendor Discovery', desc: 'Find and compare 5000+ verified vendors. Read reviews, check availability and book instantly.', color: '#e11d48' },
  { icon: FiMessageSquare, title: 'Real-time Chat', desc: 'Communicate directly with all your vendors. Share files, mood boards and contracts in one place.', color: '#7c3aed' },
  { icon: FiMapPin, title: 'Seating Planner', desc: 'Interactive drag-and-drop seating chart. Assign tables and track meal choices effortlessly.', color: '#ec4899' },
];

const STEPS = [
  { num: '01', title: 'Create Your Wedding', desc: 'Set up your wedding profile with date, budget, guest count and style preferences.' },
  { num: '02', title: 'Discover Vendors', desc: 'Browse our curated marketplace of verified photographers, caterers, venues and more.' },
  { num: '03', title: 'Book & Manage', desc: 'Book vendors, track payments, manage guests and stay on budget — all in one dashboard.' },
];

const CATEGORIES = [
  { icon: '📸', label: 'Photography', count: '320+' },
  { icon: '🎬', label: 'Videography', count: '180+' },
  { icon: '🏛️', label: 'Venues', count: '450+' },
  { icon: '🍽️', label: 'Catering', count: '280+' },
  { icon: '💐', label: 'Decor & Floral', count: '360+' },
  { icon: '💄', label: 'Makeup & Hair', count: '240+' },
  { icon: '🎵', label: 'Music & DJ', count: '195+' },
  { icon: '🚗', label: 'Transportation', count: '120+' },
];

const TESTIMONIALS = [
  { name: 'Priya & Arjun', location: 'Mumbai', text: 'WedPerfect made our wedding planning so stress-free! We managed everything from one dashboard. Highly recommend!', rating: 5, avatar: '💍' },
  { name: 'Sneha & Rahul', location: 'Bangalore', text: 'Found our dream photographer and caterer within minutes. The budget tracker saved us from overspending twice!', rating: 5, avatar: '🌸' },
  { name: 'Riya & Karan', location: 'Delhi', text: 'The guest management feature is incredible. RSVPs were automated and seating chart was so easy to create!', rating: 5, avatar: '✨' },
];

const FadeIn = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-50px' }}
    transition={{ duration: 0.6, delay }}
    className={className}
  >
    {children}
  </motion.div>
);

const Home = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="home">
      <Helmet>
        <title>WedPerfect - Plan Your Dream Wedding</title>
        <meta name="description" content="India's #1 wedding planning platform. Discover vendors, track budget, manage guests and create your perfect wedding." />
      </Helmet>

      {/* HERO */}
      <section className="hero">
        <div className="hero__bg">
          <div className="hero__orb hero__orb-1" />
          <div className="hero__orb hero__orb-2" />
          <div className="hero__orb hero__orb-3" />
        </div>

        <div className="hero__content">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="hero__badge">
            <FiHeart /> India's #1 Wedding Planning Platform
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="hero__title">
            Plan Your <span className="hero__title-gradient">Perfect Wedding</span>
            <br />Without The Stress
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="hero__sub">
            From finding vendors to managing guests — WedPerfect brings everything together in one beautiful platform. Start planning for free.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="hero__cta">
            <Link to="/register" className="btn btn-primary btn-lg hero__cta-main">
              Start Planning Free <FiArrowRight />
            </Link>
            <Link to="/vendors" className="btn btn-secondary btn-lg">
              Browse Vendors
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }} className="hero__stats">
            {[
              { label: 'Weddings Planned', value: 12000, suffix: '+' },
              { label: 'Verified Vendors', value: 5000, suffix: '+' },
              { label: 'Happy Couples', value: 98, suffix: '%' },
              { label: 'Cities Covered', value: 150, suffix: '+' },
            ].map(({ label, value, suffix }) => (
              <div key={label} className="hero__stat">
                <span className="hero__stat-value">
                  <CountUp end={value} duration={2.5} separator="," />{suffix}
                </span>
                <span className="hero__stat-label">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        <a href="#features" className="hero__scroll">
          <FiChevronDown />
        </a>
      </section>

      {/* CATEGORIES */}
      <section className="section categories-section" id="vendors">
        <div className="container">
          <FadeIn className="section-header">
            <p className="section-tag">500+ Vendor Categories</p>
            <h2>Find Every Vendor You Need</h2>
            <p>Browse thousands of verified wedding professionals across India</p>
          </FadeIn>

          <div className="categories-grid">
            {CATEGORIES.map(({ icon, label, count }, i) => (
              <FadeIn key={label} delay={i * 0.05}>
                <Link to={`/vendors?category=${label}`} className="category-card">
                  <span className="category-icon">{icon}</span>
                  <h4>{label}</h4>
                  <p>{count} vendors</p>
                </Link>
              </FadeIn>
            ))}
          </div>

          <div className="text-center" style={{ marginTop: 40 }}>
            <Link to="/vendors" className="btn btn-primary">
              Browse All Vendors <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section features-section" id="features">
        <div className="container">
          <FadeIn className="section-header">
            <p className="section-tag">Everything In One Place</p>
            <h2>Every Tool You Need to Plan Your Wedding</h2>
            <p>WedPerfect is the only platform you'll need from "yes" to "I do"</p>
          </FadeIn>

          <div className="features-grid">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <FadeIn key={title} delay={i * 0.07}>
                <div className="feature-card">
                  <div className="feature-icon" style={{ background: `${color}20`, color }}>
                    <Icon />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section how-section">
        <div className="container">
          <FadeIn className="section-header">
            <p className="section-tag">Simple Process</p>
            <h2>How WedPerfect Works</h2>
          </FadeIn>

          <div className="steps-grid">
            {STEPS.map(({ num, title, desc }, i) => (
              <FadeIn key={num} delay={i * 0.15}>
                <div className="step-card">
                  <div className="step-num">{num}</div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section testimonials-section">
        <div className="container">
          <FadeIn className="section-header">
            <p className="section-tag">Real Stories</p>
            <h2>Loved by Thousands of Couples</h2>
          </FadeIn>

          <div className="testimonials-grid">
            {TESTIMONIALS.map(({ name, location, text, rating, avatar }, i) => (
              <FadeIn key={name} delay={i * 0.1}>
                <div className="testimonial-card">
                  <div className="testimonial-stars">
                    {Array.from({ length: rating }).map((_, j) => <FiStar key={j} />)}
                  </div>
                  <p className="testimonial-text">"{text}"</p>
                  <div className="testimonial-author">
                    <div className="testimonial-avatar">{avatar}</div>
                    <div>
                      <strong>{name}</strong>
                      <span><FiMapPin /> {location}</span>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="section cta-section">
        <div className="container">
          <FadeIn>
            <div className="cta-banner">
              <div className="cta-banner__orb" />
              <div className="cta-content">
                <h2>Ready to Plan Your Dream Wedding?</h2>
                <p>Join 12,000+ couples who planned their perfect wedding with WedPerfect</p>
                <div className="cta-buttons">
                  <Link to="/register" className="btn btn-lg" style={{ background: 'white', color: '#e11d48', fontWeight: 700 }}>
                    Start Free Today <FiArrowRight />
                  </Link>
                  <Link to="/register?role=vendor" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                    Join as Vendor
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
};

export default Home;
