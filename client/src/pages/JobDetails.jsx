import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Loading } from '../components/common/Loading';
import {
  FaMapMarkerAlt,
  FaDollarSign,
  FaBriefcase,
  FaGraduationCap,
  FaGlobe,
  FaArrowLeft,
  FaBookmark,
  FaRegBookmark,
  FaRegEnvelope,
  FaStar,
  FaCheck
} from 'react-icons/fa';

export const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [togglingBookmark, setTogglingBookmark] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data.success) {
          setJob(res.data.job);
          
          // Check if candidate already applied
          if (user && user.role === 'candidate') {
            const appRes = await api.get('/applications');
            if (appRes.data.success) {
              const applied = appRes.data.applications.some(app => app.job?._id === id);
              setHasApplied(applied);
            }

            // Check if job is bookmarked
            const savedRes = await api.get('/users/saved-jobs');
            if (savedRes.data.success) {
              const saved = savedRes.data.savedJobs.some(sj => sj.job?._id === id);
              setIsSaved(saved);
            }
          }
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Error fetching job details', 'error');
        navigate('/jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id, user]);

  const handleBookmarkToggle = async () => {
    if (!user) {
      showToast('Please login to save jobs', 'info');
      navigate('/login');
      return;
    }

    if (user.role !== 'candidate') {
      showToast('Only candidate accounts can bookmark jobs', 'info');
      return;
    }

    setTogglingBookmark(true);
    try {
      const res = await api.post(`/users/save-job/${id}`);
      if (res.data.success) {
        setIsSaved(res.data.saved);
        showToast(res.data.message, 'success');
      }
    } catch (err) {
      showToast('Error toggling bookmark status', 'error');
    } finally {
      setTogglingBookmark(false);
    }
  };

  if (loading) {
    return <Loading fullPage />;
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400">Job posting not found.</p>
        <Link to="/jobs" className="text-brand-500 font-semibold mt-4 block">Back to Listings</Link>
      </div>
    );
  }

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'CH';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Back button link */}
      <Link to="/jobs" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
        <FaArrowLeft /> Back to Listings
      </Link>

      {/* Main card panel */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          {job.company?.logo ? (
            <img
              src={job.company.logo.startsWith('/') ? `http://localhost:5000${job.company.logo}` : job.company.logo}
              alt={job.company.name}
              className="h-16 w-16 rounded-2xl object-cover border border-slate-200 dark:border-white/10 bg-white"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xl tracking-wide">
              {getInitials(job.company?.name)}
            </div>
          )}
          <div>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
              {job.company?.industry || 'Technology'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mt-1">
              {job.title}
            </h1>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span>{job.company?.name}</span>
              {job.company?.rating > 0 && (
                <span className="flex items-center gap-0.5 text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">
                  <FaStar className="text-[10px]" /> {job.company.rating.toFixed(1)}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Bookmark Button */}
          <button
            onClick={handleBookmarkToggle}
            disabled={togglingBookmark}
            className="p-3.5 rounded-2xl bg-slate-100/50 dark:bg-navy-800/40 hover:bg-slate-200/50 dark:hover:bg-navy-800/70 border border-slate-200/40 dark:border-white/5 transition-colors text-slate-500 dark:text-slate-400 flex items-center justify-center"
          >
            {isSaved ? <FaBookmark className="text-brand-600 dark:text-brand-400" /> : <FaRegBookmark />}
          </button>

          {/* Apply button */}
          {user && user.role !== 'candidate' ? (
            <div className="text-xs font-bold text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-white/10 p-3 rounded-xl">
              Employers cannot apply for jobs
            </div>
          ) : hasApplied ? (
            <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold text-sm">
              <FaCheck /> Applied
            </div>
          ) : (
            <Link to={`/apply-job/${job._id}`} className="btn-primary py-3.5 px-8 w-full md:w-auto rounded-2xl text-sm">
              Apply Now
            </Link>
          )}
        </div>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: description info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Job description card */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6">
            <div className="space-y-3">
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">Job Description</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">Requirements</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.requirements}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">Responsibilities</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.responsibilities}
              </p>
            </div>

            {job.benefits && (
              <div className="space-y-3">
                <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">Benefits & Perks</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.benefits}
                </p>
              </div>
            )}
          </div>

          {/* Company details card */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">About the Company</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {job.company?.description || 'No description provided by employer.'}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-white/5 text-xs text-slate-500">
              <div>
                <p className="font-bold text-slate-400">Headquarters</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{job.company?.location || 'Not Specified'}</p>
              </div>
              <div>
                <p className="font-bold text-slate-400">Company Size</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{job.company?.size || '1-10'} Employees</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Summary sidebar */}
        <aside className="col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6">
            <h3 className="font-display font-bold text-md text-slate-800 dark:text-white">Job Summary</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FaDollarSign className="text-slate-400 text-lg flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Salary Range (Annual)</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FaMapMarkerAlt className="text-slate-400 text-lg flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Location</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{job.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FaBriefcase className="text-slate-400 text-lg flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Job Type</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 capitalize">{job.jobType}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FaGraduationCap className="text-slate-400 text-lg flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-bold">Experience Level</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 capitalize">{job.experienceLevel} Level</p>
                </div>
              </div>
            </div>

            {/* Skills required */}
            <div className="border-t border-slate-100 dark:border-white/5 pt-4 space-y-3">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Required Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {job.skillsRequired.length === 0 ? (
                  <span className="text-xs text-slate-500">None specified</span>
                ) : (
                  job.skillsRequired.map((skill, idx) => (
                    <span key={idx} className="text-[10px] font-semibold bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded">
                      {skill}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Website details */}
            {job.company?.website && (
              <div className="border-t border-slate-100 dark:border-white/5 pt-4">
                <a
                  href={job.company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-2"
                >
                  <FaGlobe /> Visit Website
                </a>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
export default JobDetails;
