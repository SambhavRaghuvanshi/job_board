import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Loading } from '../../components/common/Loading';
import {
  FaBriefcase,
  FaUsers,
  FaFileInvoiceDollar,
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaBuilding,
  FaGlobe,
  FaMapMarkerAlt,
  FaCloudUploadAlt,
  FaStar
} from 'react-icons/fa';

export const Dashboard = () => {
  const { user, company, fetchProfile, updateProfileState } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('postings'); // 'postings', 'company_settings'
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [myJobs, setMyJobs] = useState([]);
  const [applicantsCount, setApplicantsCount] = useState(0);

  // Company Profile form state
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    companyIndustry: '',
    companyDescription: '',
    companyLocation: '',
    companySize: '1-10',
    companyWebsite: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const loadEmployerData = async () => {
    try {
      // Get all jobs and count matching applicants
      const jobsRes = await api.get('/jobs');
      if (jobsRes.data.success) {
        // Filter jobs posted by this user
        const list = jobsRes.data.jobs.filter(j => j.postedBy?._id === user._id || j.postedBy === user._id);
        setMyJobs(list);
      }

      const appsRes = await api.get('/applications');
      if (appsRes.data.success) {
        setApplicantsCount(appsRes.data.applications.length);
      }

      if (company) {
        setCompanyForm({
          companyName: company.name || '',
          companyIndustry: company.industry || '',
          companyDescription: company.description || '',
          companyLocation: company.location || '',
          companySize: company.size || '1-10',
          companyWebsite: company.website || '',
        });
        if (company.logo) {
          setLogoPreview(company.logo.startsWith('/') ? `http://localhost:5000${company.logo}` : company.logo);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadEmployerData();
    }
  }, [user, company]);

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setLoadingAction(true);

    try {
      const data = new FormData();
      Object.keys(companyForm).forEach(key => {
        data.append(key, companyForm[key]);
      });
      if (logoFile) {
        data.append('logo', logoFile);
      }

      const res = await api.put('/users/profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast('Company profile details saved successfully!', 'success');
        updateProfileState(res.data.user, res.data.company);
        await fetchProfile();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating company profile', 'error');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to permanently delete this job listing?')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        showToast('Job listing deleted successfully', 'success');
        setMyJobs(prev => prev.filter(j => j._id !== jobId));
      }
    } catch (err) {
      showToast('Error deleting job listing', 'error');
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">Employer Portal</h1>
          <p className="text-xs text-slate-400">Handle job postings, check applicants, and update company settings.</p>
        </div>
        <Link to="/employer/post-job" className="btn-primary py-2.5 text-xs">
          <FaPlus /> Post a New Job
        </Link>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Active Listings', val: myJobs.length, icon: <FaBriefcase />, color: 'text-brand-600 bg-brand-500/10' },
          { label: 'Total Applicants', val: applicantsCount, icon: <FaUsers />, color: 'text-indigo-600 bg-indigo-500/10' },
          { label: 'Company Rating', val: company?.rating > 0 ? `${company.rating.toFixed(1)} ★` : 'No rating', icon: <FaStar />, color: 'text-amber-600 bg-amber-500/10' },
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

      {/* Tabs Menu */}
      <div className="flex gap-4 border-b border-slate-200 dark:border-white/5">
        <button
          onClick={() => setActiveTab('postings')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'postings'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          My Job Listings
        </button>
        <button
          onClick={() => setActiveTab('company_settings')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'company_settings'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Company Profile
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'postings' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">Active Postings</h3>
            <Link to="/employer/applicants" className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline">
              Track Applicants ({applicantsCount}) →
            </Link>
          </div>

          <div className="glass-panel rounded-3xl overflow-hidden border border-slate-200/50 dark:border-white/5 bg-white/40 shadow-xl">
            {myJobs.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-sm">
                No jobs posted yet. Click "Post a New Job" to begin.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/50 dark:bg-navy-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200/50 dark:border-white/5 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-6 py-4">Job Title</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4">Salary Range</th>
                      <th className="px-6 py-4">Date Created</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                    {myJobs.map((job) => (
                      <tr key={job._id} className="hover:bg-slate-50/50 dark:hover:bg-navy-800/20 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-850 dark:text-slate-250">
                          <Link to={`/jobs/${job._id}`} className="hover:text-brand-500 hover:underline">{job.title}</Link>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5 capitalize">{job.jobType} • {job.experienceLevel} level</p>
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-semibold">{job.location}</td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-semibold">
                          ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {new Date(job.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Link
                            to={`/employer/edit-job/${job._id}`}
                            className="inline-flex items-center gap-1 p-2 bg-slate-100 dark:bg-navy-800 text-slate-650 hover:bg-brand-500/10 hover:text-brand-600 rounded-lg transition-colors"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            onClick={() => handleDeleteJob(job._id)}
                            className="inline-flex items-center gap-1 p-2 bg-slate-100 dark:bg-navy-800 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                          >
                            <FaTrashAlt />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'company_settings' && (
        <form onSubmit={handleCompanySubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6">
          <h3 className="font-display font-bold text-md text-slate-800 dark:text-white border-b border-slate-100 dark:border-white/5 pb-3">
            Company profile configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
            {/* Logo upload */}
            <div className="col-span-1 text-center space-y-3">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block text-left">Company Logo</label>
              <div className="relative inline-block">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Company logo preview"
                    className="h-24 w-24 rounded-2xl object-cover bg-white border border-slate-200 mx-auto"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold mx-auto shadow-md">
                    <FaBuilding />
                  </div>
                )}
                <input
                  type="file"
                  id="logo"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <label
                  htmlFor="logo"
                  className="absolute bottom-1 right-1 bg-brand-600 hover:bg-brand-500 text-white rounded-lg p-1.5 text-xs cursor-pointer shadow-md"
                >
                  <FaCloudUploadAlt />
                </label>
              </div>
            </div>

            {/* Form Inputs */}
            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Company Name</label>
                <input
                  type="text"
                  value={companyForm.companyName}
                  onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                  className="glass-input text-xs"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Industry / Domain</label>
                <input
                  type="text"
                  placeholder="e.g. Technology, Finance, Health"
                  value={companyForm.companyIndustry}
                  onChange={(e) => setCompanyForm({ ...companyForm, companyIndustry: e.target.value })}
                  className="glass-input text-xs"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Location (HQ)</label>
                <input
                  type="text"
                  placeholder="e.g. London, UK"
                  value={companyForm.companyLocation}
                  onChange={(e) => setCompanyForm({ ...companyForm, companyLocation: e.target.value })}
                  className="glass-input text-xs"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Company Size</label>
                <select
                  value={companyForm.companySize}
                  onChange={(e) => setCompanyForm({ ...companyForm, companySize: e.target.value })}
                  className="glass-input text-xs outline-none bg-slate-100 dark:bg-navy-800"
                >
                  <option value="1-10">1-10 Employees</option>
                  <option value="11-50">11-50 Employees</option>
                  <option value="51-200">51-200 Employees</option>
                  <option value="201-500">201-500 Employees</option>
                  <option value="501-1000">501-1000 Employees</option>
                  <option value="1000+">1000+ Employees</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <FaGlobe /> Website URL
              </label>
              <input
                type="url"
                placeholder="https://companywebsite.com"
                value={companyForm.companyWebsite}
                onChange={(e) => setCompanyForm({ ...companyForm, companyWebsite: e.target.value })}
                className="glass-input text-xs"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Company Description</label>
              <textarea
                rows="4"
                placeholder="Detail your company statement, culture, and projects..."
                value={companyForm.companyDescription}
                onChange={(e) => setCompanyForm({ ...companyForm, companyDescription: e.target.value })}
                className="glass-input text-xs leading-relaxed"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingAction}
            className="btn-primary w-full py-3 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold"
          >
            {loadingAction ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Save Company Details'
            )}
          </button>
        </form>
      )}
    </div>
  );
};
export default Dashboard;
