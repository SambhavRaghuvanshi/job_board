import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Loading } from '../../components/common/Loading';
import { FaPaperPlane, FaBookmark, FaBell, FaUser, FaCheckCircle, FaHourglassHalf, FaTimesCircle } from 'react-icons/fa';

export const Dashboard = () => {
  const [stats, setStats] = useState({ applied: 0, saved: 0, reviewing: 0 });
  const [recentApps, setRecentApps] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const appsRes = await api.get('/applications');
        const savedRes = await api.get('/users/saved-jobs');
        const notifRes = await api.get('/users/notifications');

        if (appsRes.data.success && savedRes.data.success) {
          const apps = appsRes.data.applications;
          setRecentApps(apps.slice(0, 3));
          
          setStats({
            applied: apps.length,
            saved: savedRes.data.savedJobs.length,
            reviewing: apps.filter(a => a.status === 'reviewing' || a.status === 'applied').length
          });
        }

        if (notifRes.data.success) {
          setNotifications(notifRes.data.notifications.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      applied: 'bg-brand-500/10 text-brand-700 dark:text-brand-300',
      reviewing: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
      accepted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
    };
    return (
      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${styles[status] || styles.applied}`}>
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
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">Candidate Dashboard</h1>
        <p className="text-xs text-slate-400">Track and manage your professional job applications and bookmarks.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Submitted Applications', val: stats.applied, icon: <FaPaperPlane />, color: 'text-brand-600 bg-brand-500/10' },
          { label: 'Bookmarked Positions', val: stats.saved, icon: <FaBookmark />, color: 'text-indigo-600 bg-indigo-500/10' },
          { label: 'Pending Review', val: stats.reviewing, icon: <FaHourglassHalf />, color: 'text-amber-600 bg-amber-500/10' },
        ].map((item, i) => (
          <div key={i} className="glass-card p-6 rounded-2xl flex items-center justify-between border border-slate-200/50 dark:border-white/5 bg-white/40">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{item.label}</p>
              <p className="font-display font-extrabold text-3xl text-slate-800 dark:text-slate-100 mt-1">{item.val}</p>
            </div>
            <div className={`p-4 rounded-2xl text-xl ${item.color}`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Dashboard Columns split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Recent applications */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/5 mb-6">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">Recent Applications</h3>
              <Link to="/candidate/applied-jobs" className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline">View All</Link>
            </div>

            {recentApps.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                You haven't submitted any job applications yet.{' '}
                <Link to="/jobs" className="text-brand-500 hover:underline">Search jobs</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentApps.map((app) => (
                  <div
                    key={app._id}
                    className="p-4 rounded-2xl border border-slate-200/40 dark:border-white/5 bg-white/30 dark:bg-navy-900/10 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">
                        {app.job?.title || 'Unknown Title'}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {app.job?.company?.name || 'Company Profile'} • {app.job?.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(app.status)}
                      <span className="text-[10px] text-slate-400">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Alert notifications */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/5 mb-6">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <FaBell /> Alert Logs
            </h3>
          </div>

          <div className="space-y-4">
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">No recent notifications</div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`p-3 rounded-xl border border-slate-100 dark:border-white/5 text-xs text-left ${
                    !notif.read ? 'bg-brand-500/5 border-brand-500/15' : 'bg-transparent'
                  }`}
                >
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{notif.title}</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-[11px] leading-relaxed">{notif.message}</p>
                  <span className="text-[9px] text-slate-400 block mt-1">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
