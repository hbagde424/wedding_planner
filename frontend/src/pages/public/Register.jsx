import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { registerUser } from '../../redux/slices/authSlice';
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Valid phone required').optional().or(z.literal('')),
  password: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['client', 'vendor']),
  terms: z.boolean().refine(v => v, 'You must accept terms'),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector(s => s.auth);
  const [showPass, setShowPass] = useState(false);
  const [role, setRole] = useState('client');

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'client' },
  });

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser(data));
    if (!result.error) {
      toast.success('Account created! Please verify your email.');
      navigate(`/${data.role}`, { replace: true });
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  const handleRoleSelect = (r) => {
    setRole(r);
    setValue('role', r);
  };

  return (
    <div className="auth-form-wrap">
      <Helmet><title>Sign Up | WedPerfect</title></Helmet>
      <div className="auth-form-header">
        <h2>Create your account</h2>
        <p>Join thousands planning their perfect wedding</p>
      </div>

      {/* Role selector */}
      <div className="role-selector">
        {[{ r: 'client', icon: '💍', label: 'Couple / Client', sub: 'Plan your wedding' }, { r: 'vendor', icon: '🏢', label: 'Vendor', sub: 'Grow your business' }].map(({ r, icon, label, sub }) => (
          <label key={r} className={`role-option ${role === r ? 'selected' : ''}`} onClick={() => handleRoleSelect(r)}>
            <input type="radio" value={r} {...register('role')} />
            <div className="role-option-icon">{icon}</div>
            <div className="role-option-label">{label}</div>
            <div className="role-option-sub">{sub}</div>
          </label>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
        <div className="form-group">
          <label className="form-label">Full Name <span>*</span></label>
          <div className="input-icon-wrap">
            <FiUser className="input-icon" />
            <input {...register('name')} placeholder="Your full name" className={`form-input input-with-icon ${errors.name ? 'error' : ''}`} />
          </div>
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Email <span>*</span></label>
          <div className="input-icon-wrap">
            <FiMail className="input-icon" />
            <input {...register('email')} type="email" placeholder="you@example.com" className={`form-input input-with-icon ${errors.email ? 'error' : ''}`} />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Phone</label>
          <div className="input-icon-wrap">
            <FiPhone className="input-icon" />
            <input {...register('phone')} placeholder="+91 XXXXXXXXXX" className="form-input input-with-icon" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Password <span>*</span></label>
          <div className="input-icon-wrap">
            <FiLock className="input-icon" />
            <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min 8 characters" className={`form-input input-with-icon input-with-icon-right ${errors.password ? 'error' : ''}`} />
            <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
              {showPass ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Confirm Password <span>*</span></label>
          <div className="input-icon-wrap">
            <FiLock className="input-icon" />
            <input {...register('confirmPassword')} type="password" placeholder="Re-enter password" className={`form-input input-with-icon ${errors.confirmPassword ? 'error' : ''}`} />
          </div>
          {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input type="checkbox" {...register('terms')} />
            <span>I agree to the <a href="#" className="auth-link">Terms of Service</a> and <a href="#" className="auth-link">Privacy Policy</a></span>
          </label>
          {errors.terms && <p className="form-error">{errors.terms.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} className={`btn btn-primary w-full ${isLoading ? 'btn-loading' : ''}`}>
          {!isLoading && 'Create Account'}
        </button>
      </form>

      <p className="auth-switch">Already have an account? <Link to="/login" className="auth-link">Sign in</Link></p>
    </div>
  );
};

export default Register;
