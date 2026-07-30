import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { JobCard } from '../components/common/JobCard';
import { Skeleton } from '../components/common/Skeleton';
import { FaFilter, FaSearch, FaMapMarkerAlt, FaSortAmountDown, FaTimes } from 'react-icons/fa';

export const JobListings = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState(new Set());

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [salaryMin, setSalaryMin] = useState(0);
  const [experienceLevel, setExperienceLevel] = useState('');
  const [jobType, setJobType] = useState('');
  const [sort, setSort] = useState('newest');

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  // Mobile filters panel toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Fetch candidate's saved job IDs for bookmark matching
  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (user && user.role === 'candidate') {
        try {
          const res = await api.get('/users/saved-jobs');
          if (res.data.success) {
            const ids = res.data.savedJobs.map(sj => sj.job?._id).filter(Boolean);
            setSavedJobIds(new Set(ids));
          }
        } catch (err) {
          console.error(err);
        }
      }
    };
    fetchSavedJobs();
  }, [user]);

  // Load jobs based on filters
  const fetchJobs = async (resetPage = false) => {
    const currentPage = resetPage ? 1 : page;
    if (resetPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '6',
        sort,
      });

      if (search) params.append('search', search);
      if (location) params.append('location', location);
      if (salaryMin > 0) params.append('salaryMin', salaryMin.toString());
      if (experienceLevel) params.append('experienceLevel', experienceLevel);
      if (jobType) params.append('jobType', jobType);

      const res = await api.get(`/jobs?${params.toString()}`);
      if (res.data.success) {
        if (resetPage) {
          setJobs(res.data.jobs);
        } else {
          setJobs(prev => [...prev, ...res.data.jobs]);
        }
        setTotalPages(res.data.totalPages);
        setTotalJobs(res.data.totalJobs);
      }
    } catch (err) {
      showToast('Failed to retrieve job listings', 'error');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Trigger search when parameters change
  useEffect(() => {
    setPage(1);
    fetchJobs(true);
  }, [search, location, salaryMin, experienceLevel, jobType, sort]);

  // Handle pagination load more
  useEffect(() => {
    if (page > 1) {
      fetchJobs(false);
    }
  }, [page]);

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setSalaryMin(0);
    setExperienceLevel('');
    setJobType('');
    setSort('newest');
    setPage(1);
  };

  const SidebarFiltersContent = () => (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-white/5">
        <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FaFilter /> Filters
        </h3>
        <button
          onClick={handleClearFilters}
          className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Salary Filter */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Min Annual Salary ($)</label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="200000"
            step="10000"
            value={salaryMin}
            onChange={(e) => setSalaryMin(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
          />
        </div>
        <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400">${salaryMin.toLocaleString()}</p>
      </div>

      {/* Job Type */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-bold">Job Type</label>
        <div className="flex flex-col gap-2">
          {['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'].map((type) => (
            <label key={type} className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="jobType"
                checked={jobType === type}
                onChange={() => setJobType(type)}
                className="rounded border-slate-300 dark:border-white/10 text-brand-600 focus:ring-brand-500 accent-brand-500"
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      {/* Experience Level */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-bold">Experience Level</label>
        <div className="flex flex-col gap-2">
          {['Entry', 'Mid', 'Senior'].map((level) => (
            <label key={level} className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="experienceLevel"
                checked={experienceLevel === level}
                onChange={() => setExperienceLevel(level)}
                className="rounded border-slate-300 dark:border-white/10 text-brand-600 focus:ring-brand-500 accent-brand-500"
              />
              {level}
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Search Header panel */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-4 justify-between items-center shadow-xl border border-slate-200/50 dark:border-white/5 bg-white/40">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:max-w-3xl">
          {/* Keyword Search */}
          <div className="relative flex items-center w-full">
            <FaSearch className="absolute left-4 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search by keywords (react, designer, engineer...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-11 py-2.5 w-full text-xs"
            />
          </div>
          {/* Location Search */}
          <div className="relative flex items-center w-full">
            <FaMapMarkerAlt className="absolute left-4 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Location or 'Remote'..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="glass-input pl-11 py-2.5 w-full text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <button
            onClick={() => setShowMobileFilters(true)}
            className="md:hidden flex items-center gap-2 btn-secondary py-2.5 text-xs"
          >
            <FaFilter /> Filters
          </button>
          
          <div className="flex items-center gap-2">
            <FaSortAmountDown className="text-slate-400 text-sm" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="glass-input py-2.5 text-xs outline-none bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-white/10 rounded-xl"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="salary_desc">Highest Salary</option>
              <option value="salary_asc">Lowest Salary</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main double column grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Left column: Desktop Sidebar Filters */}
        <aside className="hidden md:block col-span-1 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 h-fit bg-white/40">
          <SidebarFiltersContent />
        </aside>

        {/* Right column: Listings Feed */}
        <main className="col-span-1 md:col-span-3 space-y-6">
          <div className="flex justify-between items-center text-xs text-slate-400 font-semibold px-2">
            <span>Showing {jobs.length} of {totalJobs} jobs</span>
          </div>

          {loading && page === 1 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Skeleton variant="card" count={4} />
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 glass-panel rounded-3xl text-slate-400 text-sm bg-white/40">
              No matching listings found. Try adjusting your filter tags or search terms.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  initialIsSaved={savedJobIds.has(job._id)}
                />
              ))}
            </div>
          )}

          {/* Load More Button */}
          {page < totalPages && (
            <div className="text-center pt-8">
              <button
                onClick={() => setPage(prev => prev + 1)}
                disabled={loadingMore}
                className="btn-secondary py-3 px-8 text-xs font-semibold"
              >
                {loadingMore ? (
                  <span className="h-4 w-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin inline-block" />
                ) : (
                  'Load More Listings'
                )}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Drawer Slide-out filters */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowMobileFilters(false)} />
          <div className="relative w-80 max-w-full bg-slate-50 dark:bg-navy-900 p-6 shadow-2xl h-full overflow-y-auto flex flex-col gap-6 border-l border-slate-200 dark:border-white/5">
            <button
              onClick={() => setShowMobileFilters(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-500 hover:text-slate-700"
            >
              <FaTimes />
            </button>
            <div className="mt-8">
              <SidebarFiltersContent />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default JobListings;
