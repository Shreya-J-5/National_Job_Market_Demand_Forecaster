import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, Phone, AlertCircle, Briefcase, GraduationCap } from 'lucide-react';

const Register = () => {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState('citizen');

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setError('');
    setIsSubmitting(true);
    try {
      const payload = {
        email: data.email,
        username: data.email.split('@')[0] + Math.floor(Math.random() * 1000), // auto generate username
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
        role: selectedRole,
        password: data.password,
        password2: data.password_confirm
      };
      const user = await registerAuth(payload);
      if (user.role === 'citizen') navigate('/citizen/dashboard');
      else if (user.role === 'employer') navigate('/employer/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.password?.[0] || err.email?.[0] || err.detail || err.message || 'Registration failed. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl w-full mx-auto my-8 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gov-navy leading-none">Register Account</h1>
        <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">National Employment Exchange</p>
      </div>

      {/* Role Selection */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setSelectedRole('citizen')}
          className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center space-y-2 font-bold ${
            selectedRole === 'citizen'
              ? 'border-gov-blue bg-indigo-50/40 text-gov-blue'
              : 'border-slate-200 hover:border-slate-300 text-slate-600'
          }`}
        >
          <GraduationCap className="w-8 h-8" />
          <div>
            <div className="text-sm">Citizen / Candidate</div>
            <div className="text-[10px] font-medium text-slate-400 mt-0.5">Explore jobs & career predictions</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedRole('employer')}
          className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center space-y-2 font-bold ${
            selectedRole === 'employer'
              ? 'border-gov-blue bg-indigo-50/40 text-gov-blue'
              : 'border-slate-200 hover:border-slate-300 text-slate-600'
          }`}
        >
          <Briefcase className="w-8 h-8" />
          <div>
            <div className="text-sm">Employer / Company</div>
            <div className="text-[10px] font-medium text-slate-400 mt-0.5">Post jobs & hire candidates</div>
          </div>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center space-x-2 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">First Name</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <UserIcon className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Rahul"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('first_name', { required: 'First name is required' })}
              />
            </div>
            {errors.first_name && <span className="text-xs text-red-500 font-bold">{errors.first_name.message}</span>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Last Name</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <UserIcon className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Sharma"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('last_name', { required: 'Last name is required' })}
              />
            </div>
            {errors.last_name && <span className="text-xs text-red-500 font-bold">{errors.last_name.message}</span>}
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Email Address</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <Mail className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="email"
                placeholder="name@domain.com"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' }
                })}
              />
            </div>
            {errors.email && <span className="text-xs text-red-500 font-bold">{errors.email.message}</span>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Phone Number</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <Phone className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="tel"
                placeholder="9876543210"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('phone', { 
                  required: 'Phone number is required',
                  pattern: { value: /^[6-9]\d{9}$/, message: 'Invalid Indian phone number' }
                })}
              />
            </div>
            {errors.phone && <span className="text-xs text-red-500 font-bold">{errors.phone.message}</span>}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Password</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <Lock className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' }
                })}
              />
            </div>
            {errors.password && <span className="text-xs text-red-500 font-bold">{errors.password.message}</span>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Confirm Password</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-gov-blue focus-within:ring-1 focus-within:ring-gov-blue transition-all">
              <Lock className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                {...register('password_confirm', { 
                  required: 'Please confirm password',
                  validate: (val) => val === password || 'Passwords do not match'
                })}
              />
            </div>
            {errors.password_confirm && <span className="text-xs text-red-500 font-bold">{errors.password_confirm.message}</span>}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gov-blue hover:bg-gov-navy text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50"
        >
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <div className="text-center text-sm font-semibold text-slate-600 border-t border-slate-100 pt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-gov-blue hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default Register;
