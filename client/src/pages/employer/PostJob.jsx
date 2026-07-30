import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Loading } from '../../components/common/Loading';
import { FaSave, FaPlus, FaArrowLeft, FaBriefcase } from 'react-icons/fa';
import { motion } from 'framer-motion';

export const PostJob = () => {
  const { id } = useParams(); // If editing
  const { company } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isEdit = !!id;
  const [loading, setLoading] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(isEdit);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    location: '',
    jobType: 'Full-time',
    experienceLevel: 'Entry',
    salaryMin: 0,
    salaryMax: 0,
    skillsRequired: '',
  });

  useEffect(() => {
    // If employer does not have a company setup, block posting
    if (!company) {
      showToast('You must set up a company profile before listing a job.', 'warning');
      navigate('/employer/dashboard');
    }
  }, [company]);

  useEffect(() => {
    const fetchJobForEdit = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data.success) {
          const j = res.data.job;
          setFormData({
            title: j.title || '',
            description: j.description || '',
            requirements: j.requirements || '',
            responsibilities: j.responsibilities || '',
            benefits: j.benefits || '',
            location: j.location || '',
            jobType: j.jobType || 'Full-time',
            experienceLevel: j.experienceLevel || 'Entry',
            salaryMin: j.salaryMin || 0,
            salaryMax: j.salaryMax || 0,
            skillsRequired: j.skillsRequired ? j.skillsRequired.join(', ') : '',
          });
        }
      } catch (err) {
        showToast('Error retrieving job specifications', 'error');
        navigate('/employer/dashboard');
      } finally {
        setLoadingFetch(false);
      }
    };
    if (isEdit) {
      fetchJobForEdit();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        salaryMin: Number(formData.salaryMin),
        salaryMax: Number(formData.salaryMax),
      };

      let res;
      if (isEdit) {
        res = await api.put(`/jobs/${id}`, payload);
      } else {
        res = await api.post('/jobs', payload);
      }

      if (res.data.success) {
        showToast(`Job listing ${isEdit ? 'updated' : 'posted'} successfully!`, 'success');
        navigate('/employer/dashboard');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error processing job posting', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loadingFetch) {
    return <Loading fullPage />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 text-left">
      <Link to="/employer/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800">
        <FaArrowLeft /> Back to Portal
      </Link>

      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">
          {isEdit ? 'Edit Job Posting' : 'Post a New Job'}
        </h1>
        <p className="text-xs text-slate-400">Describe the role, candidate criteria, and compensations.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6">
        <h3 className="font-display font-bold text-md text-slate-800 dark:text-white border-b border-slate-100 dark:border-white/5 pb-3">
          Job Specifications
        </h3>

        {/* Title & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Job Title</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Lead React Developer"
              value={formData.title}
              onChange={handleChange}
              className="glass-input text-xs"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Job Location</label>
            <input
              type="text"
              name="location"
              placeholder="e.g. San Francisco (or 'Remote')"
              value={formData.location}
              onChange={handleChange}
              className="glass-input text-xs"
              required
            />
          </div>
        </div>

        {/* Selectors and Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Job Type</label>
            <select
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              className="glass-input text-xs outline-none bg-slate-100 dark:bg-navy-800"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Experience Level</label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              className="glass-input text-xs outline-none bg-slate-100 dark:bg-navy-800"
            >
              <option value="Entry">Entry Level</option>
              <option value="Mid">Mid Level</option>
              <option value="Senior">Senior Level</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Skills (comma-separated)</label>
            <input
              type="text"
              name="skillsRequired"
              placeholder="React, TypeScript, CSS"
              value={formData.skillsRequired}
              onChange={handleChange}
              className="glass-input text-xs"
            />
          </div>
        </div>

        {/* Salary sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Minimum Annual Salary ($)</label>
            <input
              type="number"
              name="salaryMin"
              value={formData.salaryMin}
              onChange={handleChange}
              className="glass-input text-xs"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Maximum Annual Salary ($)</label>
            <input
              type="number"
              name="salaryMax"
              value={formData.salaryMax}
              onChange={handleChange}
              className="glass-input text-xs"
              required
            />
          </div>
        </div>

        {/* Job descriptions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Job Description</label>
          <textarea
            name="description"
            rows="5"
            placeholder="Outline the role goals, environment, and company overview..."
            value={formData.description}
            onChange={handleChange}
            className="glass-input text-xs leading-relaxed"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Candidate Criteria / Requirements</label>
          <textarea
            name="requirements"
            rows="4"
            placeholder="Specify skills, qualification certifications, or experience requirements..."
            value={formData.requirements}
            onChange={handleChange}
            className="glass-input text-xs leading-relaxed"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Responsibilities</label>
          <textarea
            name="responsibilities"
            rows="4"
            placeholder="Describe the day-to-day tasks and operations in this role..."
            value={formData.responsibilities}
            onChange={handleChange}
            className="glass-input text-xs leading-relaxed"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Benefits & Perks (Optional)</label>
          <textarea
            name="benefits"
            rows="3"
            placeholder="e.g. 401(k) matching, health coverage, flexible hours..."
            value={formData.benefits}
            onChange={handleChange}
            className="glass-input text-xs leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold"
        >
          {loading ? (
            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {isEdit ? <FaSave /> : <FaPlus />} {isEdit ? 'Save Listing Changes' : 'Post Listing'}
            </>
          )}
        </button>
      </form>
    </div>
  );
};
export default PostJob;
