import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { loginUser, clearError } from '../../redux/slices/authSlice';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, user } = useSelector(s => s.auth);
  const [showPass, setShowPass] = React.useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => { dispatch(clearError()); }, []);
  useEffect(() => { if (error) toast.error(error); }, [error]);

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (!result.error) {
      toast.success('Welcome back!');
      const role = result.payload?.user?.role;
      navigate(`/${role}`, { replace: true });
    }
  };

  return (
    <div className="auth-form-wrap">
      <Helmet><title>Login | WedPerfect</title></Helmet>
      <div className="auth-form-header">
        <h2>Welcome back</h2>
        <p>Sign in to continue planning your perfect wedding</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
        <div className="form-group">
          <label className="form-label">Email Address <span>*</span></label>
          <div className="input-icon-wrap">
            <FiMail className="input-icon" />
            <input {...register('email')} type="email" placeholder="you@example.com" className={`form-input input-with-icon ${errors.email ? 'error' : ''}`} autoComplete="email" />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Password <span>*</span></label>
          <div className="input-icon-wrap">
            <FiLock className="input-icon" />
            <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className={`form-input input-with-icon input-with-icon-right ${errors.password ? 'error' : ''}`} autoComplete="current-password" />
            <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
              {showPass ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>

        <div className="auth-form-extras">
          <label className="checkbox-label">
            <input type="checkbox" {...register('rememberMe')} />
            <span>Remember me (30 days)</span>
          </label>
          <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
        </div>

        <button type="submit" disabled={isLoading} className={`btn btn-primary w-full ${isLoading ? 'btn-loading' : ''}`}>
          {!isLoading && 'Sign In'}
        </button>
      </form>

      <div className="divider-text">or</div>

      <p className="auth-switch">Don't have an account? <Link to="/register" className="auth-link">Create one free</Link></p>
    </div>
  );
};

export default Login;
