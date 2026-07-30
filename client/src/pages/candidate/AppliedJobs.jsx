import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Loading } from '../../components/common/Loading';
import { FaPaperclip, FaExternalLinkAlt, FaRegCalendarAlt, FaFileAlt } from 'react-icons/fa';

export const AppliedJobs = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await api.get('/applications');
        if (res.data.success) {
          setApplications(res.data.applications);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const getStatusStyle = (status) => {
    const styles = {
      applied: 'bg-brand-500/10 text-brand-700 dark:text-brand-300 border-brand-500/20',
      reviewing: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      accepted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
    };
    return styles[status] || styles.applied;
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">My Applications</h1>
        <p className="text-xs text-slate-400">Review status updates for your submitted job applications.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden border border-slate-200/50 dark:border-white/5 bg-white/40 shadow-xl">
        {applications.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-sm">
            <FaFileAlt className="text-4xl text-slate-300 mx-auto mb-4" />
            No applications submitted.
            <Link to="/jobs" className="text-brand-500 hover:underline block mt-2 font-semibold">Search jobs and apply</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100/50 dark:bg-navy-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200/50 dark:border-white/5 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Job Details</th>
                  <th className="px-6 py-4">Date Applied</th>
                  <th className="px-6 py-4">Submitted Resume</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-800/20 transition-colors">
                    {/* Job / Company info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {app.job?.company?.logo ? (
                          <img
                            src={app.job.company.logo.startsWith('/') ? `http://localhost:5000${app.job.company.logo}` : app.job.company.logo}
                            alt=""
                            className="h-8 w-8 rounded-lg object-cover bg-white border border-slate-200"
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-lg bg-brand-500 text-white font-bold flex items-center justify-center">
                            {app.job?.company?.name?.slice(0,2).toUpperCase() || 'CH'}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">{app.job?.title || 'Job Listing Deleted'}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{app.job?.company?.name || 'Company Profile'}</p>
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <FaRegCalendarAlt className="text-slate-400" />
                        {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Resume download */}
                    <td className="px-6 py-4">
                      <a
                        href={app.resume.startsWith('/') ? `http://localhost:5000${app.resume}` : app.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400 hover:underline hover:text-brand-500"
                      >
                        <FaPaperclip /> View PDF
                      </a>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStatusStyle(app.status)}`}>
                        {app.status}
                      </span>
                    </td>

                    {/* Detail link */}
                    <td className="px-6 py-4 text-right">
                      {app.job ? (
                        <Link
                          to={`/jobs/${app.job._id}`}
                          className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:text-brand-500 font-bold"
                        >
                          Details <FaExternalLinkAlt className="text-[9px]" />
                        </Link>
                      ) : (
                        <span className="text-slate-400">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default AppliedJobs;
