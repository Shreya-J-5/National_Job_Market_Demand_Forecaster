import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setIsSubmitting(true);
    try {
      const user = await login(data.email, data.password);
      if (user.role === 'citizen') navigate('/citizen/dashboard');
      else if (user.role === 'employer') navigate('/employer/dashboard');
      else if (user.role === 'government') navigate('/government/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.non_field_errors?.[0] || err.detail || err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto my-12 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gov-navy leading-none">Portal Access</h1>
        <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">National Employment Exchange</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center space-x-2 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Official/Registered Email</label>
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
            <Mail className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
            <input
              type="email"
              placeholder="name@domain.com"
              className="w-full bg-transparent focus:outline-none text-sm font-semibold"
              {...register('email', { 
                required: 'Email address is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email address format' }
              })}
            />
          </div>
          {errors.email && <span className="text-xs text-red-500 font-bold">{errors.email.message}</span>}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Password</label>
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
            <Lock className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className="w-full bg-transparent focus:outline-none text-sm font-semibold"
              {...register('password', { required: 'Password is required' })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <span className="text-xs text-red-500 font-bold">{errors.password.message}</span>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gov-blue hover:bg-gov-navy text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50"
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="text-center text-sm font-semibold text-slate-600 border-t border-slate-100 pt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-gov-blue hover:underline">
          Create account
        </Link>
      </div>
    </div>
  );
};

export default Login;
