import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaPaperPlane, FaBriefcase, FaArrowLeft } from 'react-icons/fa';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';

export const ForgotPassword = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgotpassword', { email });
      if (res.data.success) {
        setSubmitted(true);
        showToast('Password reset link sent to your email!', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error processing request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 relative">
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-500/10 rounded-full blur-[80px] pointer-events-none" />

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
          <h2 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Recover Password</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">We'll send a password recovery link to your inbox</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Email Address</label>
              <div className="relative flex items-center">
                <FaEnvelope className="absolute left-4 text-slate-400 text-sm" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input pl-11 w-full text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FaPaperPlane /> Send Recovery Link
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl text-emerald-600 dark:text-emerald-400 text-xs leading-relaxed font-semibold">
              Check your email. We have dispatched instructions to reset your password if an account is registered with that email.
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 text-center">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            <FaArrowLeft /> Back to Login
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
export default ForgotPassword;
