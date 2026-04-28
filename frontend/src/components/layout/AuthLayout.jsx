import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FiHeart } from 'react-icons/fi';
import './AuthLayout.css';

const AuthLayout = () => (
  <div className="auth-layout">
    <div className="auth-layout__art">
      <div className="auth-art-inner">
        <div className="auth-art-glow" />
        <FiHeart className="auth-art-icon animate-float" />
        <h2 className="auth-art-title font-serif">Your Perfect Wedding<br />Starts Here</h2>
        <p className="auth-art-sub">Plan every detail with confidence. Connect with top vendors. Create memories that last forever.</p>
        <div className="auth-art-stats">
          <div className="auth-stat"><span>10K+</span><p>Weddings Planned</p></div>
          <div className="auth-stat"><span>5K+</span><p>Verified Vendors</p></div>
          <div className="auth-stat"><span>98%</span><p>Happy Couples</p></div>
        </div>
      </div>
    </div>
    <div className="auth-layout__form">
      <Link to="/" className="auth-logo">
        <FiHeart /> <span>Wed<span className="gradient-text">Perfect</span></span>
      </Link>
      <Outlet />
    </div>
  </div>
);

export default AuthLayout;
