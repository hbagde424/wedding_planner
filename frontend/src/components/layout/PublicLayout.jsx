import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiHeart, FiMenu } from 'react-icons/fi';
import './PublicLayout.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/vendors', label: 'Find Vendors' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const PublicLayout = () => {
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const location = useLocation();
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className="public-layout">
      <nav className="pub-nav">
        <Link to="/" className="pub-nav__logo">
          <FiHeart className="pub-nav__logo-icon" />
          <span>Wed<span className="gradient-text">Perfect</span></span>
        </Link>

        <div className={`pub-nav__links ${menuOpen ? 'open' : ''}`}>
          {NAV_LINKS.map(l => (
            <Link key={l.to} to={l.to} className={`pub-nav__link ${location.pathname === l.to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="pub-nav__cta">
          {isAuthenticated ? (
            <Link to={`/${user?.role}`} className="btn btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
          <button className="btn btn-ghost btn-icon pub-nav__hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <FiMenu />
          </button>
        </div>
      </nav>

      <main className="pub-main">
        <Outlet />
      </main>

      <footer className="pub-footer">
        <div className="pub-footer__inner">
          <div className="pub-footer__brand">
            <FiHeart className="pub-nav__logo-icon" />
            <span>WedPerfect</span>
            <p>Making your dream wedding a reality</p>
          </div>
          <div className="pub-footer__links">
            <h4>Platform</h4>
            <Link to="/vendors">Find Vendors</Link>
            <Link to="/blog">Wedding Blog</Link>
            <Link to="/register">Join as Vendor</Link>
          </div>
          <div className="pub-footer__links">
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
            <a href="#">Privacy Policy</a>
          </div>
          <div className="pub-footer__links">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">Terms of Service</a>
            <a href="#">Sitemap</a>
          </div>
        </div>
        <div className="pub-footer__bottom">
          <p>© {new Date().getFullYear()} WedPerfect. All rights reserved. Made with ❤️ in India</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
