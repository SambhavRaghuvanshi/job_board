import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle, FaExclamationCircle, FaSpinner, FaBriefcase, FaSignInAlt } from 'react-icons/fa';
import api from '../services/api';
import { motion } from 'framer-motion';

export const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const triggerVerification = async () => {
      try {
        const res = await api.get(`/auth/verify/${token}`);
        if (res.data.success) {
          setStatus('success');
          setMessage(res.data.message);
        }
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification token is invalid or has expired.');
      }
    };
    if (token) {
      triggerVerification();
    }
  }, [token]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-panel p-8 rounded-3xl text-center space-y-6 border border-slate-200/50 dark:border-white/5 bg-white/40"
      >
        <div className="flex justify-center">
          <Link to="/" className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
            <FaBriefcase className="text-brand-600 dark:text-brand-400 text-xl" />
            CareerHub
          </Link>
        </div>

        {status === 'verifying' && (
          <div className="space-y-4 py-6">
            <FaSpinner className="text-4xl text-brand-500 animate-spin mx-auto" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Verifying Email Address</h3>
            <p className="text-xs text-slate-400">Communicating with verification server. Please wait...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 py-4">
            <FaCheckCircle className="text-5xl text-emerald-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Verification Complete</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {message || 'Your email has been verified. You can now login and build your resume profile.'}
            </p>
            <div className="pt-4">
              <Link to="/login" className="btn-primary w-full max-w-[200px] mx-auto text-xs py-2.5">
                <FaSignInAlt /> Login Now
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-4">
            <FaExclamationCircle className="text-5xl text-rose-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Verification Failed</h3>
            <p className="text-xs text-rose-500/80 leading-relaxed bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
              {message}
            </p>
            <div className="pt-4">
              <Link to="/register" className="btn-secondary w-full max-w-[200px] mx-auto text-xs py-2.5">
                Register Again
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
export default VerifyEmail;
