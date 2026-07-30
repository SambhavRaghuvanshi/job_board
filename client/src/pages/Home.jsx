import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { JobCard } from '../components/common/JobCard';
import { Skeleton } from '../components/common/Skeleton';
import {
  FaSearch,
  FaMapMarkerAlt,
  FaArrowRight,
  FaChevronDown,
  FaChevronUp,
  FaUsers,
  FaBuilding,
  FaBriefcase,
  FaUserCheck,
  FaQuoteLeft
} from 'react-icons/fa';

export const Home = () => {
  const navigate = useNavigate();
  const [searchWord, setSearchWord] = useState('');
  const [locationWord, setLocationWord] = useState('');
  const [recentJobs, setRecentJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [faqOpen, setFaqOpen] = useState({});

  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const res = await api.get('/jobs?limit=3');
        if (res.data.success) {
          setRecentJobs(res.data.jobs);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingJobs(false);
      }
    };
    fetchRecentJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    let queryStr = '/jobs';
    const params = [];
    if (searchWord) params.push(`search=${encodeURIComponent(searchWord)}`);
    if (locationWord) params.push(`location=${encodeURIComponent(locationWord)}`);
    if (params.length) queryStr += `?${params.join('&')}`;
    navigate(queryStr);
  };

  const categories = [
    { title: 'Software Engineering', count: '1.2k+ jobs', icon: '💻', color: 'from-blue-500/10 to-indigo-500/10' },
    { title: 'Product Design', count: '850+ jobs', icon: '🎨', color: 'from-purple-500/10 to-pink-500/10' },
    { title: 'Data Analytics', count: '430+ jobs', icon: '📊', color: 'from-amber-500/10 to-orange-500/10' },
    { title: 'Marketing & Sales', count: '620+ jobs', icon: '📈', color: 'from-emerald-500/10 to-teal-500/10' },
    { title: 'Product Management', count: '290+ jobs', icon: '💼', color: 'from-rose-500/10 to-red-500/10' },
    { title: 'Customer Success', count: '510+ jobs', icon: '🤝', color: 'from-cyan-500/10 to-sky-500/10' },
  ];

  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'Lead UX Designer at Google',
      text: 'CareerHub completely transformed my job hunt. The glassmorphic interface and tailored search filters helped me land my dream design role in just two weeks.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
    },
    {
      name: 'David Chen',
      role: 'Senior Software Engineer at Stripe',
      text: 'As an engineer, I appreciate clean dashboards and fast APIs. CareerHub is extremely slick and saved jobs sync flawlessly. Highly recommended!',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    }
  ];

  const faqs = [
    {
      q: 'How does CareerHub match me with jobs?',
      a: 'We index job listings using advanced tag filtering, required skills arrays, and company locations. By complete candidate profiles, employers can search your qualifications directly.'
    },
    {
      q: 'Is my resume data safe on CareerHub?',
      a: 'Yes, CareerHub uses secure JWT authentication and hashes all passwords with bcryptjs. Uploaded resumes are securely hosted and only visible to companies you explicitly apply to.'
    },
    {
      q: 'Can employers contact me directly?',
      a: 'Absolutely. When you submit applications, employers receive in-app notifications and email summaries, allowing them to review your social links and contact details immediately.'
    }
  ];

  const toggleFaq = (idx) => {
    setFaqOpen(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-24 pb-20 relative">
      {/* Decorative Background Blur Circles */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-brand-500/10 dark:bg-brand-500/5 rounded-full blur-[100px] animate-pulse-glow-1 pointer-events-none" />
      <div className="absolute top-40 right-10 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[100px] animate-pulse-glow-2 pointer-events-none" />

      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 text-center space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            🚀 The Premium Talent Pipeline
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-none text-slate-900 dark:text-white max-w-4xl mx-auto">
            Discover Your Next Premium{' '}
            <span className="bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
              Career Leap
            </span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Skip the noise. Connect directly with hiring managers at top-tier companies. Explore thousands of validated high-salary technical and creative roles.
          </p>
        </div>

        {/* Search Bar Container */}
        <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto p-2 glass-panel rounded-2xl sm:rounded-full flex flex-col sm:flex-row gap-2 shadow-2xl items-center">
          <div className="flex items-center gap-2 w-full px-4 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/5 py-2">
            <FaSearch className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Job Title, Skills or Company..."
              value={searchWord}
              onChange={(e) => setSearchWord(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-sm placeholder:text-slate-400 dark:text-slate-100"
            />
          </div>
          <div className="flex items-center gap-2 w-full px-4 py-2">
            <FaMapMarkerAlt className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Location or 'Remote'..."
              value={locationWord}
              onChange={(e) => setLocationWord(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-sm placeholder:text-slate-400 dark:text-slate-100"
            />
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto py-3 px-8 rounded-xl sm:rounded-full">
            Search
          </button>
        </form>
      </section>

      {/* 2. STATS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Active Jobs', val: '12k+', icon: <FaBriefcase /> },
            { label: 'Top Companies', val: '450+', icon: <FaBuilding /> },
            { label: 'Total Candidates', val: '80k+', icon: <FaUsers /> },
            { label: 'Monthly Placements', val: '2.5k+', icon: <FaUserCheck /> },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-slate-200/50 dark:border-white/5 bg-white/40">
              <div className="p-3 bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-xl text-xl">
                {stat.icon}
              </div>
              <div>
                <p className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">{stat.val}</p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Popular Job Categories</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Explore hiring trends across major industry fields.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, i) => (
            <Link
              key={i}
              to={`/jobs?search=${encodeURIComponent(cat.title)}`}
              className="glass-card p-6 rounded-2xl hover:border-brand-500/35 hover:-translate-y-1 transition-all duration-300 text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl shadow-inner`}>
                  {cat.icon}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{cat.title}</h4>
                  <p className="text-[10px] text-slate-400 font-medium">{cat.count}</p>
                </div>
              </div>
              <FaArrowRight className="text-slate-400 group-hover:text-brand-500 text-xs transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED JOBS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Featured Job Listings</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs">Hand-picked premium positions active today.</p>
          </div>
          <Link to="/jobs" className="text-xs font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline">
            Explore all listings <FaArrowRight className="text-[10px]" />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton variant="card" count={3} />
          </div>
        ) : recentJobs.length === 0 ? (
          <div className="text-center py-12 glass-panel rounded-2xl text-slate-400 text-sm">
            No active jobs found. Be the first to post!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* 5. TOP COMPANIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-y border-slate-200/50 dark:border-white/5">
        <p className="text-center text-xs uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 mb-8">
          Leading organizations hiring talent on CareerHub
        </p>
        <div className="flex flex-wrap items-center justify-center gap-12 opacity-50 dark:opacity-40">
          {['Google', 'Stripe', 'Figma', 'Amazon', 'Netflix', 'Airbnb'].map((comp, idx) => (
            <span key={idx} className="font-display font-extrabold text-xl tracking-wider text-slate-600 dark:text-slate-300">
              {comp}
            </span>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">What Candidates Say</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Stories of engineers, designers, and managers landing global roles.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-panel p-8 rounded-3xl text-left space-y-4 border border-slate-200/50 relative overflow-hidden bg-white/40">
              <FaQuoteLeft className="text-4xl text-brand-500/10 absolute top-4 left-4" />
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic relative z-10 font-medium leading-relaxed">
                "{t.text}"
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover border border-slate-200" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">{t.name}</h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">Got questions? We have quick answers.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass-panel rounded-2xl overflow-hidden border border-slate-200/50 dark:border-white/5 bg-white/30">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full px-6 py-4 flex items-center justify-between font-bold text-slate-800 dark:text-slate-100 text-sm hover:bg-slate-50/40 dark:hover:bg-navy-800/10 text-left transition-colors"
              >
                <span>{faq.q}</span>
                {faqOpen[idx] ? <FaChevronUp className="text-xs text-brand-500" /> : <FaChevronDown className="text-xs text-brand-500" />}
              </button>
              {faqOpen[idx] && (
                <div className="px-6 pb-4 pt-1 border-t border-slate-100 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
export default Home;
