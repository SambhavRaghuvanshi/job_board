import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FaUser, FaEnvelope, FaLock, FaUserPlus, FaBriefcase } from 'react-icons/fa';
import { motion } from 'framer-motion';

export const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('candidate');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    const result = await register(name, email, password, role);
    setLoading(false);

    if (result.success) {
      showToast('Registration successful! Please check your email for verification instructions.', 'success');
      navigate('/');
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 relative">
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass-panel p-8 rounded-3xl shadow-2xl relative z-10 border border-slate-200/50 dark:border-white/5 bg-white/40"
      >
        <div className="text-center space-y-2 mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent mb-2">
            <FaBriefcase className="text-brand-600 dark:text-brand-400 text-xl" />
            CareerHub
          </Link>
          <h2 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Create Account</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">Join thousands of professionals globally</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name input */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Full Name</label>
            <div className="relative flex items-center">
              <FaUser className="absolute left-4 text-slate-400 text-sm" />
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input pl-11 w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Email input */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Email Address</label>
            <div className="relative flex items-center">
              <FaEnvelope className="absolute left-4 text-slate-400 text-sm" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input pl-11 w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Password</label>
            <div className="relative flex items-center">
              <FaLock className="absolute left-4 text-slate-400 text-sm" />
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input pl-11 w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Role selector */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Account Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-3 rounded-xl border text-sm font-semibold transition-all ${
                  role === 'candidate'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                    : 'border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-navy-800'
                }`}
              >
                Candidate (Seeker)
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`py-3 rounded-xl border text-sm font-semibold transition-all ${
                  role === 'employer'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                    : 'border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-navy-800'
                }`}
              >
                Employer (Hiring)
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FaUserPlus /> Create Account
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-slate-400 dark:text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
export default Register;
