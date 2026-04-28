import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { fetchWeddings, deleteWedding } from '../../redux/slices/weddingSlice';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { format, differenceInDays, isPast } from 'date-fns';
import {
  FiPlus, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiEdit2,
  FiTrash2, FiEye, FiHeart, FiMoreVertical, FiClock
} from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './MyWeddings.css';

const WeddingCard = ({ wedding, onDelete }) => {
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const daysLeft = differenceInDays(new Date(wedding.weddingDate), new Date());
  const isOver = isPast(new Date(wedding.weddingDate));

  const budgetUsed = wedding.totalExpenses || 0;
  const budgetPct = wedding.budget ? Math.min(100, Math.round((budgetUsed / wedding.budget) * 100)) : 0;

  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="wedding-card">
      {/* Cover */}
      <div className="wedding-card__cover" onClick={() => navigate(`/client/weddings/${wedding._id}`)}>
        {wedding.coverPhoto
          ? <img src={wedding.coverPhoto} alt={wedding.title} />
          : <div className="wedding-card__cover-placeholder">
              <FiHeart style={{ fontSize: '3rem', color: 'rgba(255,255,255,0.4)' }} />
            </div>
        }
        <div className="wedding-card__cover-overlay" />

        {/* Status badge */}
        <div className="wedding-card__status-wrap">
          <span className={`badge ${isOver ? 'badge-secondary' : 'badge-success'}`}>
            {isOver ? 'Completed' : `${daysLeft}d left`}
          </span>
        </div>

        {/* Menu */}
        <div className="wedding-card__menu-wrap" onClick={e => e.stopPropagation()}>
          <button className="wedding-card__menu-btn" onClick={() => setMenu(!menu)}>
            <FiMoreVertical />
          </button>
          {menu && (
            <div className="wedding-card__dropdown">
              <Link to={`/client/weddings/${wedding._id}`} className="wedding-card__dropdown-item"><FiEye /> View</Link>
              <Link to={`/client/weddings/${wedding._id}/edit`} className="wedding-card__dropdown-item"><FiEdit2 /> Edit</Link>
              <button className="wedding-card__dropdown-item danger" onClick={() => { setMenu(false); onDelete(wedding._id); }}>
                <FiTrash2 /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="wedding-card__body">
        <h3 className="wedding-card__title" onClick={() => navigate(`/client/weddings/${wedding._id}`)}>
          {wedding.title}
        </h3>

        <div className="wedding-card__meta">
          <span><FiCalendar /> {format(new Date(wedding.weddingDate), 'dd MMM yyyy')}</span>
          {wedding.venue && <span><FiMapPin /> {wedding.venue}</span>}
        </div>

        {/* Stats row */}
        <div className="wedding-card__stats">
          <div className="wc-stat">
            <FiUsers />
            <span>{wedding.guestCount || 0} Guests</span>
          </div>
          <div className="wc-stat">
            <FiDollarSign />
            <span>₹{(wedding.budget || 0).toLocaleString()}</span>
          </div>
        </div>

        {/* Budget bar */}
        {wedding.budget > 0 && (
          <div className="wedding-card__budget">
            <div className="flex justify-between" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              <span>₹{budgetUsed.toLocaleString()} used</span>
              <span>{budgetPct}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${budgetPct}%`, background: budgetPct > 90 ? 'var(--error)' : 'var(--gradient-primary)' }} />
            </div>
          </div>
        )}

        {/* CTA */}
        <Link to={`/client/weddings/${wedding._id}`} className="btn btn-primary w-full" style={{ marginTop: 12 }}>
          Open Dashboard
        </Link>
      </div>
    </motion.div>
  );
};

const MyWeddings = () => {
  const dispatch = useDispatch();
  const { weddings, loading } = useSelector(s => s.wedding);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { dispatch(fetchWeddings()); }, [dispatch]);

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteWedding(id)).unwrap();
      toast.success('Wedding deleted');
      setConfirmDelete(null);
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="my-weddings">
      <Helmet><title>My Weddings | WedPerfect</title></Helmet>

      <div className="my-weddings__header">
        <div>
          <h1>My Weddings</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage all your wedding plans in one place</p>
        </div>
        <Link to="/client/weddings/new" className="btn btn-primary">
          <FiPlus /> Create Wedding
        </Link>
      </div>

      {loading ? <Loader /> : weddings.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon">💍</div>
          <h3>No Weddings Yet</h3>
          <p>Create your first wedding to start planning your perfect day</p>
          <Link to="/client/weddings/new" className="btn btn-primary"><FiPlus /> Create Your First Wedding</Link>
        </div>
      ) : (
        <motion.div layout className="weddings-grid">
          <AnimatePresence>
            {weddings.map(w => (
              <WeddingCard key={w._id} wedding={w} onDelete={setConfirmDelete} />
            ))}
          </AnimatePresence>
          <Link to="/client/weddings/new" className="wedding-card wedding-card--new">
            <FiPlus className="new-card-icon" />
            <span>Create New Wedding</span>
          </Link>
        </motion.div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Delete Wedding?</h3>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>This action cannot be undone. All data including guests, tasks, and expenses will be permanently deleted.</p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Delete Forever</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyWeddings;
