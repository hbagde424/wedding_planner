import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVendorById } from '../../redux/slices/vendorSlice';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';
import {
  FiStar, FiMapPin, FiPhone, FiMail, FiGlobe, FiInstagram, FiFacebook,
  FiCheck, FiHeart, FiMessageSquare, FiShoppingBag, FiShare2,
  FiChevronLeft, FiChevronRight, FiCalendar, FiUsers, FiCamera
} from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './VendorProfile.css';

const StarRating = ({ value, count }) => (
  <div className="star-rating">
    {[1, 2, 3, 4, 5].map(s => (
      <FiStar key={s} className={s <= Math.round(value) ? 'star-filled' : 'star-empty'} />
    ))}
    <span>{value?.toFixed(1)} ({count} reviews)</span>
  </div>
);

const VendorProfile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedVendor: vendor, loading } = useSelector(s => s.vendor);
  const { isAuthenticated, user } = useSelector(s => s.auth);

  const [activeTab, setActiveTab] = useState('overview');
  const [activeImg, setActiveImg] = useState(0);
  const [saved, setSaved] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    dispatch(fetchVendorById(id));
    // fetch reviews separately
    api.get(`/reviews/vendor/${id}`).then(r => setReviews(r.data?.data?.reviews || [])).catch(() => {});
  }, [id, dispatch]);

  const handleSaveWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please login to save vendors'); return; }
    try {
      await api.post('/wishlist', { vendorId: id });
      setSaved(true);
      toast.success('Added to wishlist!');
    } catch { toast.error('Failed to save'); }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied!');
  };

  if (loading || !vendor) return <Loader fullScreen />;

  const { businessName, description, category, location, contact, rating, ratingCount, gallery = [], packages = [], priceRange, teamSize, yearEstablished, languagesSpoken = [], userId } = vendor;

  const TABS = ['overview', 'portfolio', 'packages', 'reviews'];

  return (
    <div className="vp-page">
      <Helmet>
        <title>{businessName} | WedPerfect Vendors</title>
        <meta name="description" content={description?.slice(0, 160)} />
      </Helmet>

      {/* Cover & Header */}
      <div className="vp-hero">
        {gallery[0]
          ? <img src={gallery[0].url} alt={businessName} className="vp-hero__bg" />
          : <div className="vp-hero__bg vp-hero__bg--placeholder" />
        }
        <div className="vp-hero__overlay" />
        <div className="vp-hero__content container">
          <Link to="/vendors" className="btn btn-ghost vp-back"><FiChevronLeft /> Back to Search</Link>
          <div className="vp-hero__info">
            <div className="vp-hero__avatar">
              {userId?.profileImage
                ? <img src={userId.profileImage} alt="" />
                : <span>{businessName?.charAt(0)}</span>
              }
              {vendor.isVerified && <span className="vp-verified-badge">✓</span>}
            </div>
            <div>
              <span className="badge badge-primary">{category}</span>
              <h1 className="vp-hero__name">{businessName}</h1>
              <StarRating value={rating || 0} count={ratingCount || 0} />
              <div className="vp-hero__meta">
                {location?.city && <span><FiMapPin /> {location.city}, {location.state}</span>}
                {priceRange && <span>₹{priceRange.min?.toLocaleString()} – ₹{priceRange.max?.toLocaleString()}</span>}
              </div>
            </div>
          </div>
          <div className="vp-hero__actions">
            <button className="btn btn-primary" onClick={() => setShowBookingModal(true)}>
              <FiShoppingBag /> Request Booking
            </button>
            <button className="btn btn-secondary" onClick={handleSaveWishlist}>
              <FiHeart className={saved ? 'text-primary' : ''} /> {saved ? 'Saved' : 'Save'}
            </button>
            <button className="btn btn-secondary" onClick={handleShare}><FiShare2 /></button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="vp-tabs">
        <div className="container vp-tabs-inner">
          {TABS.map(tab => (
            <button key={tab} className={`vp-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'reviews' && ratingCount > 0 && <span className="vp-tab-count">{ratingCount}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="container vp-content">
        <div className="vp-main">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="vp-overview">
              <div className="card">
                <h2>About {businessName}</h2>
                <p className="vp-description">{description || 'No description provided.'}</p>
                <div className="vp-quick-stats">
                  {teamSize && <div className="vp-qs"><FiUsers /><div><strong>{teamSize}</strong><span>Team Size</span></div></div>}
                  {yearEstablished && <div className="vp-qs"><FiCalendar /><div><strong>Since {yearEstablished}</strong><span>Experience</span></div></div>}
                  {gallery.length > 0 && <div className="vp-qs"><FiCamera /><div><strong>{gallery.length}</strong><span>Portfolio Photos</span></div></div>}
                  <div className="vp-qs"><FiStar /><div><strong>{rating?.toFixed(1) || '0'}</strong><span>Rating</span></div></div>
                </div>
                {languagesSpoken.length > 0 && (
                  <div className="vp-tags">
                    <strong>Languages:</strong>
                    {languagesSpoken.map(l => <span key={l} className="badge badge-info">{l}</span>)}
                  </div>
                )}
              </div>
              {packages.length > 0 && (
                <div className="card">
                  <h3 style={{ marginBottom: 20 }}>Packages</h3>
                  <div className="vp-packages-preview">
                    {packages.slice(0, 2).map((pkg, i) => (
                      <div key={i} className={`vp-package-card ${pkg.isPopular ? 'popular' : ''}`}>
                        {pkg.isPopular && <span className="popular-badge">⭐ Most Popular</span>}
                        <h4>{pkg.name}</h4>
                        <div className="vp-package-price">₹{pkg.price?.toLocaleString()}</div>
                        <p>{pkg.description}</p>
                        <ul className="vp-package-includes">
                          {pkg.includes?.slice(0, 4).map((item, j) => <li key={j}><FiCheck /> {item}</li>)}
                        </ul>
                        <button className="btn btn-primary w-full" onClick={() => { setSelectedPackage(pkg); setShowBookingModal(true); }}>
                          Book This Package
                        </button>
                      </div>
                    ))}
                  </div>
                  {packages.length > 2 && (
                    <button className="btn btn-ghost w-full" style={{ marginTop: 12 }} onClick={() => setActiveTab('packages')}>
                      View All {packages.length} Packages
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Portfolio Tab */}
          {activeTab === 'portfolio' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h2 style={{ marginBottom: 20 }}>Portfolio ({gallery.length} photos)</h2>
              {gallery.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon">📷</div><p>No portfolio photos yet</p></div>
              ) : (
                <div className="vp-gallery">
                  {gallery.map((item, i) => (
                    <div key={i} className="vp-gallery-item" onClick={() => setActiveImg(i)}>
                      <img src={item.url} alt={item.tags?.join(', ')} />
                      <div className="vp-gallery-overlay">🔍</div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Packages Tab */}
          {activeTab === 'packages' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="vp-packages-grid">
                {packages.map((pkg, i) => (
                  <div key={i} className={`card vp-package-card-full ${pkg.isPopular ? 'popular' : ''}`}>
                    {pkg.isPopular && <span className="popular-badge">⭐ Most Popular</span>}
                    <h3>{pkg.name}</h3>
                    <div className="vp-package-price-lg">₹{pkg.price?.toLocaleString()}</div>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{pkg.description}</p>
                    <ul className="vp-package-includes">
                      {pkg.includes?.map((item, j) => <li key={j}><FiCheck /> {item}</li>)}
                    </ul>
                    <button className="btn btn-primary w-full" style={{ marginTop: 20 }}
                      onClick={() => { setSelectedPackage(pkg); setShowBookingModal(true); }}>
                      Book Package
                    </button>
                  </div>
                ))}
              </div>
              {packages.length === 0 && (
                <div className="empty-state card"><div className="empty-state-icon">📦</div><p>No packages defined yet</p></div>
              )}
            </motion.div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="card vp-reviews-header">
                <div className="vp-rating-summary">
                  <div className="vp-rating-big">{rating?.toFixed(1) || '0'}</div>
                  <div>
                    <StarRating value={rating || 0} count={ratingCount || 0} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Based on {ratingCount || 0} reviews</p>
                  </div>
                </div>
              </div>
              {reviews.length === 0 ? (
                <div className="empty-state card"><div className="empty-state-icon">⭐</div><p>No reviews yet</p></div>
              ) : (
                <div className="vp-reviews-list">
                  {reviews.map(review => (
                    <div key={review._id} className="card vp-review-item">
                      <div className="vp-review-header">
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm avatar-placeholder" style={{ background: 'var(--gradient-primary)', fontSize: '0.8rem' }}>
                            {review.clientId?.name?.charAt(0)}
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.9rem' }}>{review.clientId?.name}</strong>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{new Date(review.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <StarRating value={review.rating} count={null} />
                      </div>
                      <p className="vp-review-comment">{review.comment}</p>
                      {review.reply?.content && (
                        <div className="vp-review-reply">
                          <strong>Vendor Reply:</strong>
                          <p>{review.reply.content}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="vp-sidebar">
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>Contact Vendor</h3>
            {contact?.phone && (
              <a href={`tel:${contact.phone}`} className="btn btn-secondary w-full" style={{ marginBottom: 8 }}>
                <FiPhone /> {contact.phone}
              </a>
            )}
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="btn btn-secondary w-full" style={{ marginBottom: 8 }}>
                <FiMail /> Email Vendor
              </a>
            )}
            {contact?.website && (
              <a href={contact.website} target="_blank" rel="noreferrer" className="btn btn-ghost w-full" style={{ marginBottom: 8 }}>
                <FiGlobe /> Visit Website
              </a>
            )}
            <div className="divider" />
            {isAuthenticated ? (
              <button className="btn btn-primary w-full" onClick={() => setShowBookingModal(true)}>
                <FiShoppingBag /> Request Booking
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary w-full"><FiShoppingBag /> Login to Book</Link>
            )}
          </div>

          {priceRange && (
            <div className="card">
              <h4 style={{ marginBottom: 12 }}>Price Range</h4>
              <div className="vp-price-range">
                <span>₹{priceRange.min?.toLocaleString()}</span>
                <span>–</span>
                <span>₹{priceRange.max?.toLocaleString()}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8 }}>
                Custom quotes available on request
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Request Booking - {businessName}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowBookingModal(false)}><FiX /></button>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              {isAuthenticated
                ? 'Submit a booking request. Vendor will confirm within 24 hours.'
                : 'Please login to request a booking.'
              }
            </p>
            {isAuthenticated ? (
              <Link to={`/client`} className="btn btn-primary w-full">
                Go to Dashboard to Book
              </Link>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="btn btn-primary" style={{ flex: 1 }}>Login</Link>
                <Link to="/register" className="btn btn-secondary" style={{ flex: 1 }}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// FiX missing import fix
const FiX = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

export default VendorProfile;
