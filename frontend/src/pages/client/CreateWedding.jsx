import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { createWedding } from '../../redux/slices/weddingSlice';
import { FiHeart, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiCheckSquare, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import './CreateWedding.css';

const STYLES = ['Traditional Hindu', 'Christian', 'Muslim', 'Sikh', 'Royal / Palace', 'Beach', 'Garden / Outdoor', 'Destination', 'Minimalist', 'Grand / Lavish', 'Other'];
const THEMES = ['Floral Romance', 'Royal Gold', 'Rustic Charm', 'Tropical Beach', 'Modern Chic', 'Vintage Classic', 'Boho', 'Pastel Dreams'];

const schema = z.object({
  title: z.string().min(3, 'Title is required'),
  groomName: z.string().min(2, 'Groom name is required'),
  brideName: z.string().min(2, 'Bride name is required'),
  weddingDate: z.string().min(1, 'Wedding date is required'),
  venue: z.string().optional(),
  city: z.string().optional(),
  budget: z.number({ coerce: true }).min(0).optional(),
  guestCount: z.number({ coerce: true }).min(0).optional(),
  weddingStyle: z.string().optional(),
  theme: z.string().optional(),
  notes: z.string().optional(),
});

const STEPS = [
  { id: 1, title: 'Couple Details', icon: FiHeart, desc: 'Tell us about the couple' },
  { id: 2, title: 'Date & Venue', icon: FiCalendar, desc: 'When and where?' },
  { id: 3, title: 'Budget & Guests', icon: FiDollarSign, desc: 'Estimate your planning' },
  { id: 4, title: 'Style & Theme', icon: FiCheckSquare, desc: 'Your wedding aesthetic' },
];

const CreateWedding = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { budget: 500000, guestCount: 200 },
  });

  const nextStep = async () => {
    const fieldsMap = {
      1: ['title', 'groomName', 'brideName'],
      2: ['weddingDate'],
      3: [],
      4: [],
    };
    const valid = await trigger(fieldsMap[step]);
    if (valid) setStep(s => s + 1);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await dispatch(createWedding({
        ...data,
        location: { city: data.city },
      })).unwrap();
      toast.success('🎉 Wedding created successfully!');
      navigate(`/client/weddings/${result._id}`);
    } catch (err) {
      toast.error(err || 'Failed to create wedding');
    } finally { setLoading(false); }
  };

  const budget = watch('budget');
  const guestCount = watch('guestCount');

  return (
    <div className="create-wedding">
      <Helmet><title>Create Wedding | WedPerfect</title></Helmet>

      {/* Header */}
      <div className="create-wedding__header">
        <FiHeart className="create-wedding__logo-icon" />
        <h1>Create Your Wedding</h1>
        <p>Let's set up your wedding planning dashboard in a few steps</p>
      </div>

      {/* Steps indicator */}
      <div className="create-wedding__steps">
        {STEPS.map(({ id, title, icon: Icon }) => (
          <div key={id} className={`cw-step ${step >= id ? 'active' : ''} ${step === id ? 'current' : ''}`} onClick={() => step > id && setStep(id)}>
            <div className="cw-step__circle">
              {step > id ? '✓' : <Icon />}
            </div>
            <span className="cw-step__label">{title}</span>
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="create-wedding__form card">
        {/* Step 1: Couple Details */}
        {step === 1 && (
          <div className="cw-step-content">
            <h2>💍 Couple Details</h2>
            <p className="cw-step-desc">Tell us about the happy couple</p>

            <div className="form-group">
              <label className="form-label">Wedding Title <span>*</span></label>
              <input {...register('title')} placeholder='e.g., "Priya & Arjun\'s Royal Wedding"' className={`form-input ${errors.title ? 'error' : ''}`} />
              {errors.title && <p className="form-error">{errors.title.message}</p>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Groom's Name <span>*</span></label>
                <input {...register('groomName')} placeholder="Groom's full name" className={`form-input ${errors.groomName ? 'error' : ''}`} />
                {errors.groomName && <p className="form-error">{errors.groomName.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Bride's Name <span>*</span></label>
                <input {...register('brideName')} placeholder="Bride's full name" className={`form-input ${errors.brideName ? 'error' : ''}`} />
                {errors.brideName && <p className="form-error">{errors.brideName.message}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Date & Venue */}
        {step === 2 && (
          <div className="cw-step-content">
            <h2>📅 Date & Venue</h2>
            <p className="cw-step-desc">When and where is the big day?</p>

            <div className="form-group">
              <label className="form-label">Wedding Date <span>*</span></label>
              <input {...register('weddingDate')} type="date" min={new Date().toISOString().split('T')[0]} className={`form-input ${errors.weddingDate ? 'error' : ''}`} />
              {errors.weddingDate && <p className="form-error">{errors.weddingDate.message}</p>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Venue Name</label>
                <input {...register('venue')} placeholder="Palace Hotel, etc." className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input {...register('city')} placeholder="Mumbai, Delhi..." className="form-input" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Budget & Guests */}
        {step === 3 && (
          <div className="cw-step-content">
            <h2>💰 Budget & Guests</h2>
            <p className="cw-step-desc">Help us give you the best planning tools</p>

            <div className="form-group">
              <label className="form-label">Total Budget (₹)</label>
              <input {...register('budget')} type="number" placeholder="500000" className="form-input" min={0} />
              {budget > 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 4 }}>Budget: ₹{Number(budget).toLocaleString()}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Expected Guest Count</label>
              <input {...register('guestCount')} type="number" placeholder="200" className="form-input" min={0} />
            </div>

            {/* Budget visualization */}
            {budget > 0 && (
              <div className="budget-breakdown-preview">
                <h4 style={{ marginBottom: 12 }}>Recommended Budget Split</h4>
                {[
                  { label: 'Venue & Catering', pct: 40, color: '#e11d48' },
                  { label: 'Decoration & Flowers', pct: 20, color: '#7c3aed' },
                  { label: 'Photography', pct: 15, color: '#3b82f6' },
                  { label: 'Outfits & Jewelry', pct: 15, color: '#f59e0b' },
                  { label: 'Other', pct: 10, color: '#10b981' },
                ].map(({ label, pct, color }) => (
                  <div key={label} className="budget-row">
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontSize: '0.875rem', color, fontWeight: 700 }}>
                      ₹{Math.round(budget * pct / 100).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Style */}
        {step === 4 && (
          <div className="cw-step-content">
            <h2>🎨 Style & Theme</h2>
            <p className="cw-step-desc">What's your wedding vibe?</p>

            <div className="form-group">
              <label className="form-label">Wedding Style</label>
              <div className="style-grid">
                {STYLES.map(style => (
                  <label key={style} className={`style-option ${watch('weddingStyle') === style ? 'selected' : ''}`}>
                    <input type="radio" value={style} {...register('weddingStyle')} className="sr-only" />
                    {style}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Color Theme</label>
              <div className="style-grid">
                {THEMES.map(theme => (
                  <label key={theme} className={`style-option ${watch('theme') === theme ? 'selected' : ''}`}>
                    <input type="radio" value={theme} {...register('theme')} className="sr-only" />
                    {theme}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Notes</label>
              <textarea {...register('notes')} placeholder="Any specific requirements or notes..." className="form-input" rows={3} />
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="cw-nav">
          {step > 1 && (
            <button type="button" className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>
              <FiArrowLeft /> Back
            </button>
          )}
          <div style={{ flex: 1 }} />
          {step < 4 ? (
            <button type="button" className="btn btn-primary" onClick={nextStep}>
              Next <FiArrowRight />
            </button>
          ) : (
            <button type="submit" disabled={loading} className={`btn btn-primary ${loading ? 'btn-loading' : ''}`}>
              {!loading && <><FiHeart /> Create Wedding!</>}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateWedding;
