import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Loading } from '../../components/common/Loading';
import {
  FaChartBar,
  FaUsers,
  FaBuilding,
  FaBriefcase,
  FaBan,
  FaCheck,
  FaTrashAlt,
  FaGlobe,
  FaUserShield
} from 'react-icons/fa';

export const Dashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'users', 'companies'
  
  // States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchAdminData = async () => {
    try {
      const statsRes = await api.get('/admin/stats');
      const usersRes = await api.get('/admin/users');
      const compRes = await api.get('/admin/companies');

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (compRes.data.success) setCompanies(compRes.data.companies);
    } catch (err) {
      showToast('Error fetching administrative records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleBlock = async (userId) => {
    setActionLoadingId(userId);
    try {
      const res = await api.put(`/admin/users/${userId}/block`);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        setUsers(prev =>
          prev.map(u => (u._id === userId ? { ...u, isBlocked: res.data.user.isBlocked } : u))
        );
      }
    } catch (err) {
      showToast('Error modifying block status', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteCompany = async (compId) => {
    if (!window.confirm('Delete this company? This will permanently erase all associated jobs and applicant histories.')) return;
    setActionLoadingId(compId);
    try {
      const res = await api.delete(`/admin/companies/${compId}`);
      if (res.data.success) {
        showToast('Company deleted successfully', 'success');
        setCompanies(prev => prev.filter(c => c._id !== compId));
        // Refresh stats
        const statsRes = await api.get('/admin/stats');
        if (statsRes.data.success) setStats(statsRes.data.stats);
      }
    } catch (err) {
      showToast('Error removing company details', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <FaUserShield className="text-brand-600 dark:text-brand-400" /> Admin Console
        </h1>
        <p className="text-xs text-slate-400">Moderate accounts, check system growth metrics, and audit platforms.</p>
      </div>

      {/* Aggregate metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', val: stats?.totalUsers || 0, icon: <FaUsers />, color: 'text-brand-600 bg-brand-500/10' },
          { label: 'Registered Companies', val: stats?.totalCompanies || 0, icon: <FaBuilding />, color: 'text-indigo-600 bg-indigo-500/10' },
          { label: 'Total Jobs Listed', val: stats?.totalJobs || 0, icon: <FaBriefcase />, color: 'text-emerald-600 bg-emerald-500/10' },
          { label: 'Applications Filed', val: stats?.totalApplications || 0, icon: <FaChartBar />, color: 'text-rose-600 bg-rose-500/10' },
        ].map((item, idx) => (
          <div key={idx} className="glass-card p-6 rounded-2xl flex items-center justify-between border border-slate-200/50 dark:border-white/5 bg-white/40">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{item.label}</p>
              <p className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100 mt-1">{item.val}</p>
            </div>
            <div className={`p-4 rounded-2xl text-xl ${item.color}`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs list */}
      <div className="flex gap-4 border-b border-slate-200 dark:border-white/5">
        {[
          { id: 'stats', label: 'Metrics Overview' },
          { id: 'users', label: 'Manage Accounts' },
          { id: 'companies', label: 'Manage Companies' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === t.id
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-400 hover:text-slate-650'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Stats Tab */}
      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 bg-white/40 space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">User Accounts Breakdown</h3>
            <div className="space-y-3 font-semibold text-xs">
              <div className="flex justify-between p-3 bg-slate-100/50 dark:bg-navy-800/40 rounded-xl">
                <span>Candidates (Job Seekers)</span>
                <span>{stats?.usersBreakdown?.candidate || 0}</span>
              </div>
              <div className="flex justify-between p-3 bg-slate-100/50 dark:bg-navy-800/40 rounded-xl">
                <span>Employers (Hiring Managers)</span>
                <span>{stats?.usersBreakdown?.employer || 0}</span>
              </div>
              <div className="flex justify-between p-3 bg-slate-100/50 dark:bg-navy-800/40 rounded-xl">
                <span>Administrators</span>
                <span>{stats?.usersBreakdown?.admin || 0}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 bg-white/40 space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">Job Listings by Category</h3>
            <div className="space-y-2 max-h-56 overflow-y-auto text-xs font-semibold">
              {stats?.jobTypes?.length === 0 ? (
                <p className="text-slate-400 py-4">No jobs posted yet</p>
              ) : (
                stats?.jobTypes?.map((jt, idx) => (
                  <div key={idx} className="flex justify-between p-2.5 bg-slate-50 dark:bg-navy-800/20 border border-slate-100 dark:border-white/5 rounded-xl capitalize">
                    <span>{jt._id} listings</span>
                    <span>{jt.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Users Accounts Tab */}
      {activeTab === 'users' && (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-200/50 bg-white/40 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100/50 dark:bg-navy-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200/50 dark:border-white/5 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">User Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-800/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{u.name}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{u.email}</td>
                    <td className="px-6 py-4 capitalize font-semibold">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        u.role === 'admin' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-slate-200/60 dark:bg-navy-850'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.isBlocked ? (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/15">Blocked</span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/15">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleToggleBlock(u._id)}
                          disabled={actionLoadingId === u._id}
                          className={`p-2 px-3 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ml-auto border ${
                            u.isBlocked
                              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                              : 'bg-rose-500/10 text-rose-600 border-rose-500/20 hover:bg-rose-500 hover:text-white'
                          }`}
                        >
                          {u.isBlocked ? <FaCheck /> : <FaBan />}
                          {u.isBlocked ? 'Activate' : 'Block User'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Companies tab */}
      {activeTab === 'companies' && (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-200/50 bg-white/40 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100/50 dark:bg-navy-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200/50 dark:border-white/5 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Industry</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Owner Profile</th>
                  <th className="px-6 py-4 text-right">Delete Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-800/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        {c.name}
                        {c.website && (
                          <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-brand-500"><FaGlobe /></a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{c.industry}</td>
                    <td className="px-6 py-4 font-semibold">{c.location}</td>
                    <td className="px-6 py-4 font-semibold text-slate-650">
                      {c.owner?.name} <p className="text-[10px] text-slate-400 font-semibold">{c.owner?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteCompany(c._id)}
                        disabled={actionLoadingId === c._id}
                        className="p-2 bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white rounded-lg transition-colors ml-auto flex items-center justify-center border border-rose-500/15"
                      >
                        <FaTrashAlt />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default Dashboard;
