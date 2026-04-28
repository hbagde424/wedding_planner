import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { setGuests, addGuest, updateGuest, removeGuest } from '../../redux/slices/guestSlice';
import { useForm } from 'react-hook-form';
import {
  FiPlus, FiSearch, FiDownload, FiUpload, FiEdit2, FiTrash2,
  FiMail, FiPhone, FiUsers, FiFilter, FiX, FiSend
} from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './GuestManager.css';

const RSVP_COLORS = { pending: 'warning', confirmed: 'success', declined: 'error', maybe: 'info' };
const RSVP_OPTIONS = ['pending', 'confirmed', 'declined', 'maybe'];
const MEAL_OPTIONS = ['Veg', 'Non-Veg', 'Jain', 'Vegan'];

const GuestModal = ({ guest, weddingId, onClose, onSave }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: guest || { rsvpStatus: 'pending' } });

  const onSubmit = async (data) => {
    try {
      if (guest?._id) {
        const res = await api.put(`/guests/${guest._id}`, data);
        onSave(res.data.data.guest, 'update');
        toast.success('Guest updated');
      } else {
        const res = await api.post('/guests', { ...data, weddingId });
        onSave(res.data.data.guest, 'add');
        toast.success('Guest added');
      }
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3>{guest?._id ? 'Edit Guest' : 'Add Guest'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name <span>*</span></label>
              <input {...register('name', { required: 'Name required' })} className={`form-input ${errors.name ? 'error' : ''}`} placeholder="Guest name" />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input {...register('phone')} className="form-input" placeholder="+91 XXXXXXXXXX" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input {...register('email')} type="email" className="form-input" placeholder="guest@email.com" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">RSVP Status</label>
              <select {...register('rsvpStatus')} className="form-input">
                {RSVP_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Meal Preference</label>
              <select {...register('mealPreference')} className="form-input">
                <option value="">Select...</option>
                {MEAL_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Side</label>
              <select {...register('side')} className="form-input">
                <option value="both">Both</option>
                <option value="groom">Groom's Side</option>
                <option value="bride">Bride's Side</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Relation</label>
              <input {...register('relation')} className="form-input" placeholder="Friend, Cousin..." />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea {...register('notes')} className="form-input" rows={2} placeholder="Any special requirements..." />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{guest?._id ? 'Update' : 'Add Guest'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const GuestManager = () => {
  const { weddingId } = useParams();
  const dispatch = useDispatch();
  const { guests } = useSelector(s => s.guest);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRSVP, setFilterRSVP] = useState('all');
  const [modal, setModal] = useState(null); // null | 'new' | guestObject
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/guests/wedding/${weddingId}`);
        dispatch(setGuests(res.data.data.guests));
      } catch { toast.error('Failed to load guests'); }
      finally { setLoading(false); }
    };
    load();
  }, [weddingId, dispatch]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this guest?')) return;
    try {
      await api.delete(`/guests/${id}`);
      dispatch(removeGuest(id));
      toast.success('Guest removed');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSendInvite = async (guestId) => {
    try {
      await api.post(`/guests/${guestId}/send-invite`);
      toast.success('Invitation sent!');
    } catch { toast.error('Failed to send invitation'); }
  };

  const handleExport = () => {
    window.location.href = `/api/guests/wedding/${weddingId}/export`;
  };

  const handleModalSave = (guest, action) => {
    if (action === 'add') dispatch(addGuest(guest));
    else dispatch(updateGuest(guest));
  };

  const filtered = guests.filter(g => {
    const matchSearch = !search || g.name?.toLowerCase().includes(search.toLowerCase()) || g.email?.includes(search) || g.phone?.includes(search);
    const matchRSVP = filterRSVP === 'all' || g.rsvpStatus === filterRSVP;
    return matchSearch && matchRSVP;
  });

  // RSVP Summary
  const summary = RSVP_OPTIONS.reduce((acc, s) => {
    acc[s] = guests.filter(g => g.rsvpStatus === s).length;
    return acc;
  }, {});

  return (
    <div className="guest-manager">
      <Helmet><title>Guest Manager | WedPerfect</title></Helmet>

      {/* Header */}
      <div className="gm-header">
        <div>
          <h1><FiUsers /> Guest Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>{guests.length} total guests</p>
        </div>
        <div className="gm-header-actions">
          <button className="btn btn-secondary" onClick={handleExport}><FiDownload /> Export CSV</button>
          <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add Guest</button>
        </div>
      </div>

      {/* RSVP Summary Cards */}
      <div className="grid-4 gm-summary">
        {[{ key: 'total', label: 'Total', val: guests.length, color: '#3b82f6' },
          { key: 'confirmed', label: 'Confirmed', val: summary.confirmed || 0, color: '#10b981' },
          { key: 'pending', label: 'Pending', val: summary.pending || 0, color: '#f59e0b' },
          { key: 'declined', label: 'Declined', val: summary.declined || 0, color: '#ef4444' },
        ].map(({ key, label, val, color }) => (
          <div key={key} className="stat-card">
            <div className="stat-value" style={{ color }}>{val}</div>
            <div className="stat-label">{label}</div>
            <div className="progress-bar" style={{ marginTop: 8 }}>
              <div className="progress-fill" style={{ width: guests.length ? `${(val / guests.length) * 100}%` : '0%', background: color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="gm-toolbar">
        <div className="input-icon-wrap" style={{ flex: 1, maxWidth: 380 }}>
          <FiSearch className="input-icon" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..." className="form-input input-with-icon" />
        </div>
        <div className="gm-filter-pills">
          {['all', ...RSVP_OPTIONS].map(s => (
            <button key={s} className={`vd-category-pill ${filterRSVP === s ? 'active' : ''}`} onClick={() => setFilterRSVP(s)}>
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              {s !== 'all' && <span> ({summary[s] || 0})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Guest Table */}
      {loading ? <Loader /> : (
        <div className="table-container">
          {filtered.length === 0 ? (
            <div className="empty-state" style={{ padding: '60px 0' }}>
              <div className="empty-state-icon">👥</div>
              <h3>No guests found</h3>
              <p>{search ? 'Try a different search term' : 'Add your first guest to get started'}</p>
              {!search && <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add Guest</button>}
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>RSVP Status</th>
                  <th>Meal Pref</th>
                  <th>Side</th>
                  <th>Table #</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(guest => (
                  <tr key={guest._id}>
                    <td>
                      <div>
                        <strong>{guest.name}</strong>
                        {guest.relation && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{guest.relation}</div>}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {guest.phone && <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}><FiPhone size={12} /> {guest.phone}</span>}
                        {guest.email && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{guest.email}</span>}
                      </div>
                    </td>
                    <td>
                      <select
                        value={guest.rsvpStatus}
                        onChange={async (e) => {
                          try {
                            const res = await api.patch(`/guests/${guest._id}/rsvp`, { rsvpStatus: e.target.value });
                            dispatch(updateGuest({ ...guest, rsvpStatus: e.target.value }));
                          } catch { toast.error('Failed to update RSVP'); }
                        }}
                        className={`badge badge-${RSVP_COLORS[guest.rsvpStatus]}`}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                      >
                        {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                      </select>
                    </td>
                    <td><span style={{ fontSize: '0.875rem' }}>{guest.mealPreference || '—'}</span></td>
                    <td><span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{guest.side || '—'}</span></td>
                    <td><span style={{ fontSize: '0.875rem' }}>{guest.tableNumber ? `Table ${guest.tableNumber}` : '—'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        {guest.email && (
                          <button className="btn btn-ghost btn-icon btn-sm" title="Send Invite" onClick={() => handleSendInvite(guest._id)}>
                            <FiSend size={14} />
                          </button>
                        )}
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setModal(guest)}><FiEdit2 size={14} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(guest._id)}>
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <GuestModal
          guest={modal === 'new' ? null : modal}
          weddingId={weddingId}
          onClose={() => setModal(null)}
          onSave={handleModalSave}
        />
      )}
    </div>
  );
};

export default GuestManager;
