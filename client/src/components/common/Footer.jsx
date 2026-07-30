import React from 'react';
import { Link } from 'react-router-dom';
import { FaBriefcase, FaTwitter, FaLinkedin, FaGithub, FaEnvelope } from 'react-icons/fa';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-white/5 bg-white dark:bg-navy-800/20 backdrop-blur-md mt-auto py-12 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & description */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
              <FaBriefcase className="text-brand-600 dark:text-brand-400 text-lg" />
              CareerHub
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Connecting premium talent with top-tier companies globally. Build your profile, match with roles, and scale your career.
            </p>
            <div className="flex items-center gap-3 text-slate-400 dark:text-slate-500">
              <a href="#" className="hover:text-brand-500 transition-colors"><FaTwitter /></a>
              <a href="#" className="hover:text-brand-500 transition-colors"><FaLinkedin /></a>
              <a href="#" className="hover:text-brand-500 transition-colors"><FaGithub /></a>
              <a href="#" className="hover:text-brand-500 transition-colors"><FaEnvelope /></a>
            </div>
          </div>

          {/* Candidates columns */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-4">For Candidates</h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/jobs" className="hover:text-brand-500 transition-colors">Browse Jobs</Link></li>
              <li><Link to="/candidate/dashboard" className="hover:text-brand-500 transition-colors">Candidate Dashboard</Link></li>
              <li><Link to="/candidate/profile" className="hover:text-brand-500 transition-colors">Build Resume Profile</Link></li>
              <li><Link to="/jobs" className="hover:text-brand-500 transition-colors">Job Alerts</Link></li>
            </ul>
          </div>

          {/* Employers columns */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-4">For Employers</h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/employer/post-job" className="hover:text-brand-500 transition-colors">Post a Job Listing</Link></li>
              <li><Link to="/employer/dashboard" className="hover:text-brand-500 transition-colors">Employer Portal</Link></li>
              <li><Link to="/jobs" className="hover:text-brand-500 transition-colors">Candidate Sourcing</Link></li>
              <li><Link to="/register" className="hover:text-brand-500 transition-colors">Enterprise Pricing</Link></li>
            </ul>
          </div>

          {/* Platform info */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-4">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-brand-500 transition-colors">About CareerHub</a></li>
              <li><a href="#" className="hover:text-brand-500 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-brand-500 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-brand-500 transition-colors">Support Center</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-white/5 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-400 dark:text-slate-500 text-[10px]">
          <span>© {new Date().getFullYear()} CareerHub Inc. All rights reserved.</span>
          <span>Designed with premium glassmorphism layouts.</span>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
