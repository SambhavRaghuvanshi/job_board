import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaSun,
  FaMoon,
  FaBell,
  FaUserCircle,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaBriefcase,
  FaChartLine,
  FaUserCog
} from 'react-icons/fa';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Fetch notifications if logged in
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/users/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.notifications.filter(n => !n.read).length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // poll notifications every 30 seconds
    return () => clearInterval(interval);
  }, [user]);

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await api.put(`/users/notifications/${id}/read`);
      if (res.data.success) {
        setNotifications(prev =>
          prev.map(n => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 glass-panel shadow-sm w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
              <FaBriefcase className="text-brand-600 dark:text-brand-400 text-xl" />
              CareerHub
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Home</Link>
            <Link to="/jobs" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Jobs</Link>
            {user && user.role === 'candidate' && (
              <>
                <Link to="/candidate/dashboard" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Dashboard</Link>
                <Link to="/candidate/applied-jobs" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Applications</Link>
              </>
            )}
            {user && user.role === 'employer' && (
              <>
                <Link to="/employer/dashboard" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Recruiting</Link>
                <Link to="/employer/post-job" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors">Post Job</Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <Link to="/admin/dashboard" className="text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium transition-colors flex items-center gap-1">
                <FaUserCog /> Admin
              </Link>
            )}
          </nav>

          {/* Action buttons & controls */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800 text-slate-500 dark:text-slate-400 transition-colors"
              aria-label="Toggle Theme"
            >
              {darkMode ? <FaSun className="text-lg" /> : <FaMoon className="text-lg" />}
            </button>

            {user ? (
              <>
                {/* Notifications Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800 text-slate-500 dark:text-slate-400 transition-colors relative"
                  >
                    <FaBell className="text-lg" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="absolute right-0 mt-2 w-80 glass-panel rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-white/5 py-1 text-slate-800 dark:text-slate-200"
                      >
                        <div className="px-4 py-2 border-b border-slate-200 dark:border-white/5 font-semibold text-sm flex justify-between items-center">
                          <span>Notifications</span>
                          {unreadCount > 0 && <span className="text-xs text-brand-500">{unreadCount} unread</span>}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-400">No notifications</div>
                          ) : (
                            notifications.map(notif => (
                              <div
                                key={notif._id}
                                onClick={() => handleMarkAsRead(notif._id)}
                                className={`px-4 py-3 border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-navy-800/40 cursor-pointer transition-colors text-left ${
                                  !notif.read ? 'bg-brand-50/40 dark:bg-brand-950/10' : ''
                                }`}
                              >
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{notif.title}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{notif.message}</p>
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                                  {new Date(notif.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile drop Menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar.startsWith('/') ? `http://localhost:5000${user.avatar}` : user.avatar}
                        alt="Avatar"
                        className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                      />
                    ) : (
                      <FaUserCircle className="text-2xl text-slate-400" />
                    )}
                    <span className="text-sm font-semibold max-w-[100px] truncate">{user.name}</span>
                  </button>

                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="absolute right-0 mt-2 w-48 glass-panel rounded-xl shadow-xl border border-slate-200 dark:border-white/5 py-1 text-slate-700 dark:text-slate-200"
                      >
                        <div className="px-4 py-2 border-b border-slate-100 dark:border-white/5">
                          <p className="text-xs font-bold truncate">{user.name}</p>
                          <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
                        </div>
                        {user.role === 'candidate' && (
                          <>
                            <Link to="/candidate/profile" className="px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800 flex items-center gap-2">Profile Settings</Link>
                            <Link to="/candidate/saved-jobs" className="px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800 flex items-center gap-2">Saved Bookmarks</Link>
                          </>
                        )}
                        {user.role === 'employer' && (
                          <Link to="/employer/dashboard" className="px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-navy-800 flex items-center gap-2">Company Profile</Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 flex items-center gap-2 border-t border-slate-100 dark:border-white/5"
                        >
                          <FaSignOutAlt /> Log Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-700 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-semibold text-sm px-3 py-2 transition-colors">Sign In</Link>
                <Link to="/register" className="btn-primary py-2 text-sm">Join Now</Link>
              </div>
            )}
          </div>

          {/* Hamburger Mobile Menu Toggle */}
          <div className="flex items-center md:hidden gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
            >
              {darkMode ? <FaSun className="text-lg" /> : <FaMoon className="text-lg" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
            >
              {mobileMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-white/5 bg-white dark:bg-navy-900 px-4 py-3 flex flex-col gap-3 shadow-lg"
          >
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Home</Link>
            <Link to="/jobs" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Search Jobs</Link>
            {user ? (
              <>
                {user.role === 'candidate' && (
                  <>
                    <Link to="/candidate/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Dashboard</Link>
                    <Link to="/candidate/applied-jobs" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Applied Jobs</Link>
                    <Link to="/candidate/profile" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">My Profile</Link>
                  </>
                )}
                {user.role === 'employer' && (
                  <>
                    <Link to="/employer/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Recruiting Dashboard</Link>
                    <Link to="/employer/post-job" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Post a Job</Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-800 text-sm font-semibold">Admin Dashboard</Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="px-3 py-2 rounded-lg text-left text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-sm font-semibold flex items-center gap-2 border-t border-slate-100 dark:border-white/5"
                >
                  <FaSignOutAlt /> Log Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-secondary py-2">Sign In</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary py-2">Join Now</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
export default Navbar;
