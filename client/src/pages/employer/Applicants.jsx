import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Loading } from '../../components/common/Loading';
import { FaUserCircle, FaPaperclip, FaCheck, FaTimes, FaRegCalendarAlt, FaEnvelope, FaBriefcase, FaGraduationCap } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

export const Applicants = () => {
  const { showToast } = useToast();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchApplicants = async () => {
    try {
      const res = await api.get('/applications');
      if (res.data.success) {
        setApplicants(res.data.applications);
      }
    } catch (err) {
      showToast('Error retrieving applicant submissions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      const res = await api.put(`/applications/${appId}`, { status: newStatus });
      if (res.data.success) {
        showToast(`Application successfully ${newStatus}!`, 'success');
        setApplicants(prev =>
          prev.map(app => (app._id === appId ? { ...app, status: newStatus } : app))
        );
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      applied: 'bg-brand-500/10 text-brand-700 dark:text-brand-300 border-brand-500/20',
      reviewing: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      accepted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
    };
    return (
      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${styles[status] || styles.applied}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">Track Applicants</h1>
        <p className="text-xs text-slate-400">Review resumes, verify qualifications, and manage screening status.</p>
      </div>

      <div className="space-y-4">
        {applicants.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-3xl text-slate-400 text-sm bg-white/40">
            No applicant submissions received for your job postings yet.
          </div>
        ) : (
          applicants.map((app) => (
            <div
              key={app._id}
              className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 shadow-md space-y-4 hover:shadow-lg transition-shadow"
            >
              {/* Applicant Header Row */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  {app.candidate?.avatar ? (
                    <img
                      src={app.candidate.avatar.startsWith('/') ? `http://localhost:5000${app.candidate.avatar}` : app.candidate.avatar}
                      alt={app.candidate.name}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <FaUserCircle className="text-5xl text-slate-300 dark:text-slate-700" />
                  )}
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                      {app.candidate?.name || 'Unknown Candidate'}
                      {getStatusBadge(app.status)}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5 capitalize">
                      {app.candidate?.title || 'Job Seeker'} • {app.job?.title || 'Role'}
                    </p>
                  </div>
                </div>

                {/* Screening controls */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleStatusChange(app._id, 'accepted')}
                    disabled={updatingId === app._id || app.status === 'accepted'}
                    className="p-2 px-3.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <FaCheck /> Accept
                  </button>
                  <button
                    onClick={() => handleStatusChange(app._id, 'rejected')}
                    disabled={updatingId === app._id || app.status === 'rejected'}
                    className="p-2 px-3.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <FaTimes /> Reject
                  </button>
                  <button
                    onClick={() => handleStatusChange(app._id, 'reviewing')}
                    disabled={updatingId === app._id || app.status === 'reviewing'}
                    className="p-2 px-3.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Reviewing
                  </button>
                </div>
              </div>

              {/* Stats & Links Row */}
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 border-t border-slate-100 dark:border-white/5 pt-4 font-semibold">
                <span className="flex items-center gap-1.5">
                  <FaEnvelope className="text-slate-400" />
                  {app.candidate?.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <FaRegCalendarAlt className="text-slate-400" />
                  Applied: {new Date(app.createdAt).toLocaleDateString()}
                </span>
                <a
                  href={app.resume.startsWith('/') ? `http://localhost:5000${app.resume}` : app.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline"
                >
                  <FaPaperclip /> Open resume.pdf
                </a>
                <button
                  onClick={() => setExpandedId(expandedId === app._id ? null : app._id)}
                  className="text-brand-600 dark:text-brand-400 hover:underline ml-auto font-bold"
                >
                  {expandedId === app._id ? 'Hide application profile' : 'Inspect cover letter & details'}
                </button>
              </div>

              {/* Expanded Application details */}
              <AnimatePresence>
                {expandedId === app._id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-4 border-t border-slate-100 dark:border-white/5 pt-4 text-xs"
                  >
                    {/* Cover Letter */}
                    {app.coverLetter && (
                      <div className="space-y-1.5 bg-slate-100/50 dark:bg-navy-800/40 p-4 rounded-2xl border border-slate-200/40 dark:border-white/5">
                        <p className="font-bold text-slate-600 dark:text-slate-400">Cover Letter</p>
                        <p className="text-slate-700 dark:text-slate-355 leading-relaxed whitespace-pre-line">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}

                    {/* Candidate Details (Bio, Experience, Education) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {app.candidate?.experience && (
                        <div className="space-y-1 bg-white/20 p-4 rounded-2xl border border-slate-100/40">
                          <p className="font-bold text-slate-500 flex items-center gap-1"><FaBriefcase /> Work History</p>
                          <p className="text-slate-650 dark:text-slate-350 leading-relaxed whitespace-pre-line">{app.candidate.experience}</p>
                        </div>
                      )}
                      {app.candidate?.education && (
                        <div className="space-y-1 bg-white/20 p-4 rounded-2xl border border-slate-100/40">
                          <p className="font-bold text-slate-500 flex items-center gap-1"><FaGraduationCap /> Education</p>
                          <p className="text-slate-650 dark:text-slate-350 leading-relaxed whitespace-pre-line">{app.candidate.education}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills required */}
                    {app.candidate?.skills?.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-bold text-slate-500">Applicant Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {app.candidate.skills.map((s, idx) => (
                            <span key={idx} className="bg-slate-200/60 dark:bg-navy-800 text-[10px] font-bold text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default Applicants;
