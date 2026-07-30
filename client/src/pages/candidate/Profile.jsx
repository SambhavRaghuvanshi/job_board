import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Loading } from '../../components/common/Loading';
import { FaUserCircle, FaPaperclip, FaSave, FaGithub, FaLinkedin, FaGlobe, FaBriefcase, FaGraduationCap } from 'react-icons/fa';
import { motion } from 'framer-motion';

export const Profile = () => {
  const { user, fetchProfile, updateProfileState } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    bio: '',
    location: '',
    skills: '',
    website: '',
    github: '',
    linkedin: '',
    experience: '',
    education: '',
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        title: user.title || '',
        bio: user.bio || '',
        location: user.location || '',
        skills: user.skills ? user.skills.join(', ') : '',
        website: user.website || '',
        github: user.github || '',
        linkedin: user.linkedin || '',
        experience: user.experience || '',
        education: user.education || '',
      });
      if (user.avatar) {
        setAvatarPreview(user.avatar.startsWith('/') ? `http://localhost:5000${user.avatar}` : user.avatar);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      if (avatarFile) {
        data.append('avatar', avatarFile);
      }
      if (resumeFile) {
        data.append('resume', resumeFile);
      }

      const res = await api.put('/users/profile', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        showToast('Candidate profile updated successfully!', 'success');
        updateProfileState(res.data.user);
        // Refresh session profile details
        fetchProfile();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 text-left">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-slate-800 dark:text-white">Profile Settings</h1>
        <p className="text-xs text-slate-400">Manage your candidate profile information, uploads, and career links.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Main layout grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left panel: avatar & resume upload */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 h-fit space-y-6 text-center">
            {/* Avatar block */}
            <div className="space-y-4">
              <div className="relative inline-block">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="User Avatar"
                    className="h-28 w-28 rounded-3xl object-cover border-2 border-brand-500/20 mx-auto"
                  />
                ) : (
                  <FaUserCircle className="text-[112px] text-slate-300 dark:text-slate-700 mx-auto" />
                )}
                <input
                  type="file"
                  id="avatar"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <label
                  htmlFor="avatar"
                  className="absolute bottom-1 right-1 bg-brand-600 hover:bg-brand-500 text-white rounded-xl px-2.5 py-1 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  Change
                </label>
              </div>
              <div>
                <h4 className="font-bold text-sm">{formData.name}</h4>
                <p className="text-[10px] text-slate-400 capitalize">{user?.role || 'Candidate'}</p>
              </div>
            </div>

            {/* Resume File selection */}
            <div className="border-t border-slate-200/60 dark:border-white/5 pt-6 space-y-4 text-left">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Attached Resume (PDF/DOC)</label>
              
              {user?.resume && (
                <div className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-navy-800 rounded-xl border border-slate-200/50 dark:border-white/5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  <FaPaperclip className="text-slate-400" />
                  <a
                    href={user.resume.startsWith('/') ? `http://localhost:5000${user.resume}` : user.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand-500 truncate hover:underline"
                  >
                    View Current Resume
                  </a>
                </div>
              )}

              <div className="relative">
                <input
                  type="file"
                  id="resume"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="hidden"
                />
                <label
                  htmlFor="resume"
                  className="w-full btn-secondary text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  {resumeFile ? resumeFile.name : 'Upload New Resume'}
                </label>
              </div>
            </div>
          </div>

          {/* Right panel: inputs fields */}
          <div className="md:col-span-2 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/40 space-y-6">
            <h3 className="font-display font-bold text-md text-slate-800 dark:text-white border-b border-slate-100 dark:border-white/5 pb-3">
              Personal Information
            </h3>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="glass-input text-xs"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Professional Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Lead Frontend Engineer"
                  value={formData.title}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Skills (comma-separated)</label>
                <input
                  type="text"
                  name="skills"
                  placeholder="React, Node.js, Python"
                  value={formData.skills}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Professional Bio</label>
              <textarea
                name="bio"
                rows="3"
                placeholder="Briefly describe your career achievements and specialization..."
                value={formData.bio}
                onChange={handleChange}
                className="glass-input text-xs leading-relaxed"
              />
            </div>

            {/* Socials Link inputs */}
            <h3 className="font-display font-bold text-md text-slate-800 dark:text-white border-b border-slate-100 dark:border-white/5 pt-4 pb-3">
              Social Profiles & Portfolio
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <FaGlobe className="text-slate-400" /> Portfolio Website
                </label>
                <input
                  type="url"
                  name="website"
                  placeholder="https://myportfolio.com"
                  value={formData.website}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <FaGithub className="text-slate-400" /> GitHub URL
                </label>
                <input
                  type="url"
                  name="github"
                  placeholder="https://github.com/user"
                  value={formData.github}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <FaLinkedin className="text-slate-400" /> LinkedIn URL
                </label>
                <input
                  type="url"
                  name="linkedin"
                  placeholder="https://linkedin.com/in/user"
                  value={formData.linkedin}
                  onChange={handleChange}
                  className="glass-input text-xs"
                />
              </div>
            </div>

            {/* Experience & Education */}
            <h3 className="font-display font-bold text-md text-slate-800 dark:text-white border-b border-slate-100 dark:border-white/5 pt-4 pb-3">
              Work History & Credentials
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <FaBriefcase className="text-slate-400" /> Work Experience
              </label>
              <textarea
                name="experience"
                rows="4"
                placeholder="Senior Engineer at Stripe (2024-Present)&#10;- Architected cloud scaling pipelines&#10;- Led team of 5 Frontend developers"
                value={formData.experience}
                onChange={handleChange}
                className="glass-input text-xs leading-relaxed"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <FaGraduationCap className="text-slate-400" /> Education History
              </label>
              <textarea
                name="education"
                rows="4"
                placeholder="B.S. in Computer Science at Stanford University (2020-2024)"
                value={formData.education}
                onChange={handleChange}
                className="glass-input text-xs leading-relaxed"
              />
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 rounded-2xl flex items-center justify-center gap-2 mt-4 text-sm font-semibold"
            >
              {loading ? (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FaSave /> Save Profile Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
export default Profile;
