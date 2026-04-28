import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { FiMail, FiArrowLeft, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

const emailSchema = z.object({ email: z.string().email('Invalid email') });
const resetSchema = z.object({
  otp: z.string().min(6, 'Enter 6-digit OTP'),
  password: z.string().min(8, 'Min 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const ForgotPassword = () => {
  const [step, setStep] = useState('email'); // email | otp | success
  const [emailSent, setEmailSent] = useState('');
  const [showPass, setShowPass] = useState(false);

  const emailForm = useForm({ resolver: zodResolver(emailSchema) });
  const resetForm = useForm({ resolver: zodResolver(resetSchema) });

  const onSendOTP = async (data) => {
    try {
      await api.post('/auth/forgot-password', data);
      setEmailSent(data.email);
      setStep('otp');
      toast.success('OTP sent to your email!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send OTP'); }
  };

  const onResetPassword = async (data) => {
    try {
      await api.post('/auth/reset-password', { email: emailSent, otp: data.otp, newPassword: data.password });
      setStep('success');
      toast.success('Password reset successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid OTP'); }
  };

  return (
    <div className="auth-form-wrap">
      <Helmet><title>Forgot Password | WedPerfect</title></Helmet>

      {step === 'email' && (
        <>
          <div className="auth-form-header">
            <h2>Forgot Password?</h2>
            <p>Enter your email address and we'll send you a reset code</p>
          </div>
          <form onSubmit={emailForm.handleSubmit(onSendOTP)} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address <span>*</span></label>
              <div className="input-icon-wrap">
                <FiMail className="input-icon" />
                <input {...emailForm.register('email')} type="email" placeholder="you@example.com" className={`form-input input-with-icon ${emailForm.formState.errors.email ? 'error' : ''}`} />
              </div>
              {emailForm.formState.errors.email && <p className="form-error">{emailForm.formState.errors.email.message}</p>}
            </div>
            <button type="submit" disabled={emailForm.formState.isSubmitting} className={`btn btn-primary w-full ${emailForm.formState.isSubmitting ? 'btn-loading' : ''}`}>
              {!emailForm.formState.isSubmitting && 'Send Reset Code'}
            </button>
          </form>
        </>
      )}

      {step === 'otp' && (
        <>
          <div className="auth-form-header">
            <h2>Enter Reset Code</h2>
            <p>We sent a 6-digit code to <strong>{emailSent}</strong></p>
          </div>
          <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="auth-form">
            <div className="form-group">
              <label className="form-label">6-Digit Code <span>*</span></label>
              <input {...resetForm.register('otp')} maxLength={6} placeholder="123456" className="form-input" style={{ fontSize: '1.5rem', letterSpacing: '0.3rem', textAlign: 'center' }} />
              {resetForm.formState.errors.otp && <p className="form-error">{resetForm.formState.errors.otp.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">New Password <span>*</span></label>
              <div className="input-icon-wrap">
                <FiLock className="input-icon" />
                <input {...resetForm.register('password')} type={showPass ? 'text' : 'password'} placeholder="New password (min 8 chars)" className="form-input input-with-icon input-with-icon-right" />
                <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {resetForm.formState.errors.password && <p className="form-error">{resetForm.formState.errors.password.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password <span>*</span></label>
              <input {...resetForm.register('confirmPassword')} type="password" placeholder="Confirm new password" className="form-input" />
              {resetForm.formState.errors.confirmPassword && <p className="form-error">{resetForm.formState.errors.confirmPassword.message}</p>}
            </div>
            <button type="submit" disabled={resetForm.formState.isSubmitting} className={`btn btn-primary w-full ${resetForm.formState.isSubmitting ? 'btn-loading' : ''}`}>
              {!resetForm.formState.isSubmitting && 'Reset Password'}
            </button>
            <button type="button" className="btn btn-ghost w-full" style={{ marginTop: 8 }} onClick={() => setStep('email')}>
              <FiArrowLeft /> Back
            </button>
          </form>
        </>
      )}

      {step === 'success' && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: '4rem' }}>✅</div>
          <h2>Password Reset!</h2>
          <p style={{ color: 'var(--text-muted)' }}>Your password has been reset successfully. You can now login with your new password.</p>
          <Link to="/login" className="btn btn-primary w-full">Login Now</Link>
        </div>
      )}

      <p className="auth-switch"><Link to="/login" className="auth-link"><FiArrowLeft /> Back to Login</Link></p>
    </div>
  );
};

export default ForgotPassword;
