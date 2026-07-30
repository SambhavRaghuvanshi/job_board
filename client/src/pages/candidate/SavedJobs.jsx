import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Loading } from '../../components/common/Loading';
import { JobCard } from '../../components/common/JobCard';
import { FaRegBookmark, FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';

export const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const res = await api.get('/users/saved-jobs');
        if (res.data.success) {
          // Extract job lists from SavedJob bookmarks objects
          const list = res.data.savedJobs.map(item => item.job).filter(Boolean);
          setSavedJobs(list);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSavedJobs();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">Saved Positions</h1>
        <p className="text-xs text-slate-400">Review jobs you bookmarked during your career searches.</p>
      </div>

      {savedJobs.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-3xl text-slate-400 text-sm bg-white/40 border border-slate-200/50">
          <FaRegBookmark className="text-4xl text-slate-300 mx-auto mb-4" />
          No saved jobs found.
          <Link to="/jobs" className="text-brand-500 font-semibold hover:underline mt-2 block flex items-center justify-center gap-1">
            Browse jobs <FaArrowRight className="text-[10px]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedJobs.map((job) => (
            <JobCard key={job._id} job={job} initialIsSaved={true} />
          ))}
        </div>
      )}
    </div>
  );
};
export default SavedJobs;
