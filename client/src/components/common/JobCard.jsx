import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBookmark, FaRegBookmark, FaMapMarkerAlt, FaDollarSign, FaClock } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { motion } from 'framer-motion';

export const JobCard = ({ job, initialIsSaved = false }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [loading, setLoading] = useState(false);

  const handleSaveToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast('Please login to save jobs', 'info');
      navigate('/login');
      return;
    }

    if (user.role !== 'candidate') {
      showToast('Only candidate accounts can bookmark jobs', 'info');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/users/save-job/${job._id}`);
      if (res.data.success) {
        setIsSaved(res.data.saved);
        showToast(res.data.message, 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error bookmarking job', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'CH';
  };

  const formatSalary = (val) => {
    if (val >= 1000) {
      return `${(val / 1000).toFixed(0)}k`;
    }
    return val;
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="glass-card p-6 rounded-2xl flex flex-col justify-between h-full group relative overflow-hidden"
    >
      {/* Background glow hover effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-600/5 to-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div>
        {/* Header: Company Logo & Bookmark button */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {job.company?.logo ? (
              <img
                src={job.company.logo.startsWith('/') ? `http://localhost:5000${job.company.logo}` : job.company.logo}
                alt={job.company.name}
                className="h-12 w-12 rounded-xl object-cover border border-slate-200/50 dark:border-white/5 bg-white"
              />
            ) : (
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm tracking-wide">
                {getInitials(job.company?.name)}
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                {job.company?.name || 'Company Profile'}
              </p>
              <Link to={`/jobs/${job._id}`} className="text-slate-800 dark:text-slate-100 font-bold hover:text-brand-600 dark:hover:text-brand-400 transition-colors text-base line-clamp-1">
                {job.title}
              </Link>
            </div>
          </div>

          <button
            onClick={handleSaveToggle}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-100/50 dark:bg-navy-800/40 hover:bg-slate-200/50 dark:hover:bg-navy-800/70 border border-slate-200/40 dark:border-white/5 transition-colors text-slate-400 dark:text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 flex-shrink-0"
          >
            {isSaved ? <FaBookmark className="text-brand-600 dark:text-brand-400" /> : <FaRegBookmark />}
          </button>
        </div>

        {/* Badges/Tags */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-[10px] font-semibold tracking-wide bg-brand-500/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 px-2.5 py-1 rounded-full uppercase">
            {job.jobType}
          </span>
          <span className="text-[10px] font-semibold tracking-wide bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-full uppercase">
            {job.experienceLevel}
          </span>
          {job.location.toLowerCase().includes('remote') && (
            <span className="text-[10px] font-semibold tracking-wide bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full uppercase">
              Remote friendly
            </span>
          )}
        </div>

        {/* Short details preview */}
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 line-clamp-2 leading-relaxed">
          {job.description}
        </p>
      </div>

      {/* Footer: Details & Action */}
      <div className="border-t border-slate-100 dark:border-white/5 mt-6 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs">
          <span className="flex items-center gap-1">
            <FaMapMarkerAlt className="text-slate-400" />
            <span className="truncate max-w-[90px]">{job.location}</span>
          </span>
          <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
            <FaDollarSign className="text-slate-400 -mr-1" />
            {formatSalary(job.salaryMin)}-{formatSalary(job.salaryMax)}
          </span>
        </div>

        <Link to={`/jobs/${job._id}`} className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 group/btn transition-colors">
          View details
          <motion.span
            className="inline-block"
            variants={{ hover: { x: 3 } }}
            animate="initial"
            whileHover="hover"
          >
            →
          </motion.span>
        </Link>
      </div>
    </motion.div>
  );
};
export default JobCard;
