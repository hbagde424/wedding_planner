import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchVendors } from '../../redux/slices/vendorSlice';
import { useDebounce } from '../../hooks/useHelpers';
import {
  FiSearch, FiFilter, FiMapPin, FiStar, FiX, FiGrid, FiList,
  FiHeart, FiSliders, FiChevronDown
} from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './VendorDirectory.css';

const CATEGORIES = [
  'All', 'Photography', 'Videography', 'Catering', 'Venue', 'Decor & Floral',
  'Makeup & Hair', 'Music & DJ', 'Mehendi', 'Invitation & Stationery',
  'Transportation', 'Wedding Planner', 'Bridal Attire',
];

const PRICE_RANGES = [
  { label: 'Any Budget', min: '', max: '' },
  { label: 'Under ₹25,000', min: '', max: '25000' },
  { label: '₹25K – ₹75K', min: '25000', max: '75000' },
  { label: '₹75K – ₹2L', min: '75000', max: '200000' },
  { label: '₹2L – ₹5L', min: '200000', max: '500000' },
  { label: '₹5L+', min: '500000', max: '' },
];

const CITIES = ['All Cities', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat'];

const VendorCard = ({ vendor, view }) => {
  const [saved, setSaved] = useState(false);
  const rating = vendor.rating || 0;
  const priceMin = vendor.priceRange?.min;
  const priceMax = vendor.priceRange?.max;

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
      className={`vendor-card ${view === 'list' ? 'vendor-card--list' : ''}`}>
      <Link to={`/vendors/${vendor._id}`} className="vendor-card__image-wrap">
        {vendor.coverPhoto
          ? <img src={vendor.coverPhoto} alt={vendor.businessName} className="vendor-card__image" />
          : <div className="vendor-card__image-placeholder">
              <span style={{ fontSize: '3rem' }}>
                {vendor.category === 'Photography' ? '📸' : vendor.category === 'Catering' ? '🍽️' : vendor.category === 'Venue' ? '🏛️' : '🎉'}
              </span>
            </div>
        }
        <span className="vendor-card__category">{vendor.category}</span>
        {vendor.isFeatured && <span className="vendor-card__featured">⭐ Featured</span>}
        <button className={`vendor-card__save ${saved ? 'saved' : ''}`} onClick={(e) => { e.preventDefault(); setSaved(!saved); }}>
          <FiHeart />
        </button>
      </Link>

      <div className="vendor-card__body">
        <Link to={`/vendors/${vendor._id}`}>
          <h3 className="vendor-card__name">{vendor.businessName}</h3>
          <div className="vendor-card__meta">
            {vendor.location?.city && (
              <span className="vendor-card__location"><FiMapPin /> {vendor.location.city}</span>
            )}
            <span className="vendor-card__rating">
              <FiStar /> {rating.toFixed(1)} ({vendor.ratingCount || 0})
            </span>
          </div>
          <p className="vendor-card__desc">{vendor.description?.slice(0, 100)}...</p>
          {(priceMin || priceMax) && (
            <div className="vendor-card__price">
              ₹{priceMin?.toLocaleString()}{priceMax ? ` – ₹${priceMax.toLocaleString()}` : '+'}
            </div>
          )}
        </Link>
        <Link to={`/vendors/${vendor._id}`} className="btn btn-primary btn-sm vendor-card__btn">
          View Profile
        </Link>
      </div>
    </motion.div>
  );
};

const VendorDirectory = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { vendors, loading, pagination } = useSelector(s => s.vendor);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [city, setCity] = useState('All Cities');
  const [priceRange, setPriceRange] = useState(0);
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('-rating');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const loadVendors = useCallback(() => {
    const params = {
      page,
      limit: 12,
      sort: sortBy,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(category !== 'All' && { category }),
      ...(city !== 'All Cities' && { city }),
      ...(PRICE_RANGES[priceRange].min && { minPrice: PRICE_RANGES[priceRange].min }),
      ...(PRICE_RANGES[priceRange].max && { maxPrice: PRICE_RANGES[priceRange].max }),
      ...(minRating && { minRating }),
    };
    dispatch(fetchVendors(params));
  }, [dispatch, page, debouncedSearch, category, city, priceRange, minRating, sortBy]);

  useEffect(() => { loadVendors(); }, [loadVendors]);
  useEffect(() => { setPage(1); }, [debouncedSearch, category, city, priceRange, minRating]);

  const clearFilters = () => {
    setSearch(''); setCategory('All'); setCity('All Cities');
    setPriceRange(0); setMinRating(''); setSortBy('-rating'); setPage(1);
  };

  const hasActiveFilters = category !== 'All' || city !== 'All Cities' || priceRange !== 0 || minRating;

  return (
    <div className="vendor-directory">
      <Helmet>
        <title>Find Wedding Vendors | WedPerfect</title>
        <meta name="description" content="Discover 5000+ verified wedding vendors across India. Compare prices, read reviews and book photographers, caterers, venues and more." />
      </Helmet>

      {/* Header */}
      <div className="vd-header">
        <div className="container">
          <h1>Find Your Perfect Vendors</h1>
          <p>Discover 5,000+ verified wedding professionals across India</p>

          <div className="vd-search-bar">
            <FiSearch className="vd-search-icon" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search photographers, venues, caterers..."
              className="vd-search-input"
            />
            {search && <button className="vd-search-clear" onClick={() => setSearch('')}><FiX /></button>}
            <button className="btn btn-primary" onClick={() => setShowFilters(!showFilters)}>
              <FiSliders /> Filters {hasActiveFilters && <span className="filter-dot" />}
            </button>
          </div>
        </div>
      </div>

      {/* Category pills */}
      <div className="vd-categories">
        <div className="container vd-categories-inner">
          {CATEGORIES.map(cat => (
            <button key={cat} className={`vd-category-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="container vd-main">
        {/* Filters sidebar */}
        <AnimatePresence>
          {showFilters && (
            <motion.aside className="vd-filters" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}>
              <div className="vd-filters__header">
                <h3><FiFilter /> Filters</h3>
                {hasActiveFilters && <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear all</button>}
              </div>

              <div className="vd-filter-group">
                <label className="vd-filter-label">City</label>
                <select className="form-input" value={city} onChange={e => setCity(e.target.value)}>
                  {CITIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div className="vd-filter-group">
                <label className="vd-filter-label">Price Range</label>
                {PRICE_RANGES.map((r, i) => (
                  <label key={i} className="vd-radio-label">
                    <input type="radio" checked={priceRange === i} onChange={() => setPriceRange(i)} />
                    {r.label}
                  </label>
                ))}
              </div>

              <div className="vd-filter-group">
                <label className="vd-filter-label">Minimum Rating</label>
                <div className="rating-buttons">
                  {['', '3', '4', '4.5'].map(r => (
                    <button key={r} className={`btn btn-sm ${minRating === r ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setMinRating(r)}>
                      {r ? `${r}+ ⭐` : 'Any'}
                    </button>
                  ))}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Results */}
        <div className="vd-results">
          <div className="vd-results-header">
            <p className="vd-count">
              {loading ? 'Searching...' : `${pagination?.total || vendors.length} vendors found`}
            </p>
            <div className="vd-results-controls">
              <select className="form-input" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto' }}>
                <option value="-rating">Top Rated</option>
                <option value="-ratingCount">Most Popular</option>
                <option value="priceRange.min">Price: Low to High</option>
                <option value="-priceRange.max">Price: High to Low</option>
                <option value="-createdAt">Newest</option>
              </select>
              <button className={`btn btn-icon ${view === 'grid' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('grid')}><FiGrid /></button>
              <button className={`btn btn-icon ${view === 'list' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView('list')}><FiList /></button>
            </div>
          </div>

          {loading ? (
            <div className="vd-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="vendor-card-skeleton">
                  <div className="skeleton" style={{ height: 200, borderRadius: '12px 12px 0 0' }} />
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="skeleton" style={{ height: 20, width: '70%' }} />
                    <div className="skeleton" style={{ height: 14, width: '50%' }} />
                    <div className="skeleton" style={{ height: 14, width: '90%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : vendors.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No vendors found</h3>
              <p>Try adjusting your filters or search terms</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <motion.div layout className={view === 'grid' ? 'vd-grid' : 'vd-list'}>
                <AnimatePresence>
                  {vendors.map(vendor => <VendorCard key={vendor._id} vendor={vendor} view={view} />)}
                </AnimatePresence>
              </motion.div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="vd-pagination">
                  <button className="btn btn-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button key={p} className={`btn ${page === p ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPage(p)}>
                        {p}
                      </button>
                    );
                  })}
                  <button className="btn btn-secondary" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDirectory;
