import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Loading } from '../components/common/Loading';
import { FaPaperPlane, FaFileUpload, FaLinkedin, FaGlobe, FaArrowLeft, FaBriefcase } from 'react-icons/fa';
import { motion } from 'framer-motion';

export const ApplyJob = () => {
  const { jobId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form states
  const [coverLetter, setCoverLetter] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useProfileResume, setUseProfileResume] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${jobId}`);
        if (res.data.success) {
          setJob(res.data.job);
          if (user?.resume) {
            setUseProfileResume(true);
          }
        }
      } catch (err) {
        showToast('Error loading job specifications', 'error');
        navigate('/jobs');
      } finally {
        setLoadingJob(false);
      }
    };
    fetchJob();
  }, [jobId, user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024 * 10) {
        showToast('File size exceeds the 10MB limit', 'error');
        return;
      }
      setResumeFile(file);
      setUseProfileResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!useProfileResume && !resumeFile) {
      showToast('Please upload a resume or select your profile resume', 'error');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('jobId', jobId);
      formData.append('coverLetter', coverLetter);
      formData.append('portfolioUrl', portfolioUrl);
      formData.append('linkedinUrl', linkedinUrl);

      if (!useProfileResume && resumeFile) {
        formData.append('resume', resumeFile);
      }

      const res = await api.post('/applications/apply', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        showToast('Application submitted successfully!', 'success');
        navigate('/candidate/applied-jobs');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error submitting application', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loadingJob) {
    return <Loading fullPage />;
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400">Job posting not found.</p>
        <Link to="/jobs" className="text-brand-500 font-semibold">Back to Listings</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 relative text-left">
      <div className="absolute top-10 left-10 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px] pointer-events-none" />

      <Link to={`/jobs/${jobId}`} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6">
        <FaArrowLeft /> Back to Details
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6"
      >
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-800 dark:text-white">Submit Application</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Applying for <strong>{job.title}</strong> at <strong>{job.company?.name}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Resume Upload Box */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Resume Document (PDF/DOCX)</label>
            
            {user?.resume && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-semibold cursor-pointer mb-2 bg-slate-100 dark:bg-navy-800 p-2.5 rounded-xl border border-slate-200/60 dark:border-white/5">
                <input
                  type="checkbox"
                  checked={useProfileResume}
                  onChange={(e) => setUseProfileResume(e.target.checked)}
                  className="rounded border-slate-300 dark:border-white/10 text-brand-600 focus:ring-brand-500 accent-brand-500"
                />
                Use resume attached to my candidate profile
              </label>
            )}

            {!useProfileResume && (
              <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:border-brand-500 dark:hover:border-brand-500 transition-colors bg-white/30 dark:bg-navy-900/10 cursor-pointer relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="space-y-2">
                  <FaFileUpload className="mx-auto text-slate-400 text-3xl" />
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {resumeFile ? resumeFile.name : 'Drag & drop or click to upload resume'}
                  </p>
                  <p className="text-[10px] text-slate-400">PDF, DOCX up to 10MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Cover Letter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Cover Letter</label>
            <textarea
              rows="5"
              placeholder="Introduce yourself to the hiring manager and explain why you're a great fit for this position..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="glass-input w-full text-xs font-sans leading-relaxed"
            />
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">LinkedIn Profile URL</label>
              <div className="relative flex items-center">
                <FaLinkedin className="absolute left-4 text-slate-400 text-sm" />
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="glass-input pl-11 py-2.5 w-full text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Portfolio or Website URL</label>
              <div className="relative flex items-center">
                <FaGlobe className="absolute left-4 text-slate-400 text-sm" />
                <input
                  type="url"
                  placeholder="https://myportfolio.com"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="glass-input pl-11 py-2.5 w-full text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FaPaperPlane /> Submit Application
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
export default ApplyJob;
