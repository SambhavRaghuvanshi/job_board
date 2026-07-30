import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FaEnvelope, FaLock, FaSignInAlt, FaBriefcase } from 'react-icons/fa';
import { motion } from 'framer-motion';

export const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      showToast('Logged in successfully!', 'success');
      
      // Determine redirect path
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        // Redirect depending on user role
        const token = localStorage.getItem('token');
        if (token) {
          // AuthContext fetches profile immediately on login
          // We redirect after profile fetch completes, or just navigate to their respective dashboard
          // Let's check user roles:
          const cachedUser = JSON.parse(localStorage.getItem('user')) || {};
          // Wait, let's navigate to home page or dashboards directly:
          navigate('/');
        }
      }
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
          <h2 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Welcome Back</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Sign in to manage your applications or jobs</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Password</label>
              <Link to="/forgot-password" className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <FaLock className="absolute left-4 text-slate-400 text-sm" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input pl-11 w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FaSignInAlt /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-slate-400 dark:text-slate-500">
          New to CareerHub?{' '}
          <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Create an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
export default Login;
