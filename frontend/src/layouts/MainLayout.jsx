import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, X, Bell, User as UserIcon, LogOut, ChevronDown, 
  Building2, ShieldAlert, BookOpen, BarChart3, HelpCircle, 
  FileSpreadsheet, Sparkles, Send, Settings, UserCheck
} from 'lucide-react';
import api from '../services/api';

const MainLayout = ({ children }) => {
  const { user, logout, isAuthenticated, role } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll notifications every 30s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('notifications/list/');
      setNotifications(res.data.results || res.data || []);
      const countRes = await api.get('notifications/unread-count/');
      setUnreadCount(countRes.data.unread_count || 0);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('notifications/read-all/');
      setUnreadCount(0);
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark read:", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (role === 'citizen') return '/citizen/dashboard';
    if (role === 'employer') return '/employer/dashboard';
    if (role === 'government') return '/government/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/';
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Explore Jobs', path: '/jobs' },
    { label: 'Forecasting & ML', path: '/forecaster' },
    { label: 'Govt Stats', path: '/stats' },
    { label: 'About', path: '/about' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Govt Bar */}
      <div className="bg-gradient-to-r from-orange-600 via-white to-green-700 text-xs py-1 px-4 border-b border-slate-200 flex justify-between items-center shadow-sm font-semibold select-none">
        <div className="flex items-center space-x-2 text-slate-800">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
          <span>GOVERNMENT OF INDIA</span>
          <span className="text-slate-400">|</span>
          <span>MINISTRY OF LABOUR & EMPLOYMENT</span>
        </div>
        <div className="flex items-center space-x-4 text-slate-700">
          <span className="hidden sm:inline">Skip to main content</span>
          <span>English</span>
          <span>हिन्दी</span>
        </div>
      </div>

      {/* Main Government Header */}
      <header className="bg-white border-b border-slate-200 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo and Branding */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
              {/* Ashoka Emblem SVG representation */}
              <div className="w-12 h-16 flex items-center justify-center bg-slate-50 rounded p-1 border border-slate-100 shadow-sm">
                <svg className="w-10 h-14" viewBox="0 0 100 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M50 5C45 5 40 15 40 25C40 35 45 45 50 45C55 45 60 35 60 25C60 15 55 5 50 5Z" fill="#B8860B" />
                  <path d="M50 40C40 40 30 50 30 70C30 90 40 100 50 100C60 100 70 90 70 70C70 50 60 40 50 40Z" fill="#1A237E" />
                  <circle cx="50" cy="70" r="15" stroke="white" strokeWidth="2" />
                  <path d="M40 115H60V135H40V115Z" fill="#B8860B" />
                  <line x1="30" y1="110" x2="70" y2="110" stroke="#B8860B" strokeWidth="4" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-gov-navy leading-none">
                  NATIONAL JOB MARKET
                </span>
                <span className="font-bold text-xs sm:text-sm tracking-wide text-orange-600">
                  DEMAND FORECASTER
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  An Official Employment Intelligence Portal
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-6 items-center">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    className={`text-sm font-semibold tracking-wide transition-all ${
                      isActive 
                        ? 'text-gov-blue border-b-2 border-gov-blue pb-1' 
                        : 'text-slate-600 hover:text-gov-blue'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* User Controls */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <div className="relative">
                    <button
                      onClick={() => setNotificationsOpen(!notificationsOpen)}
                      className="p-2 text-slate-500 hover:text-gov-blue bg-slate-100 hover:bg-slate-200 rounded-full transition-colors relative"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 block h-4 w-4 rounded-full ring-2 ring-white bg-red-500 text-[10px] text-white text-center font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {/* Notifications Dropdown */}
                    {notificationsOpen && (
                      <div className="absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-xl py-2 border border-slate-200 z-50">
                        <div className="flex justify-between items-center px-4 py-2 border-b border-slate-100">
                          <span className="font-semibold text-slate-800">Notifications</span>
                          {unreadCount > 0 && (
                            <button onClick={markAllRead} className="text-xs text-gov-blue font-semibold hover:underline">
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-4 text-center text-slate-400 text-sm">No notifications</div>
                          ) : (
                            notifications.map((n) => (
                              <div key={n.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 ${!n.is_read ? 'bg-indigo-50/50' : ''}`}>
                                <h4 className="font-semibold text-xs text-slate-800">{n.title}</h4>
                                <p className="text-[11px] text-slate-500 mt-1">{n.message}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center space-x-2 p-1.5 pr-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-all border border-slate-200"
                    >
                      <div className="w-8 h-8 rounded-full bg-gov-blue text-white flex items-center justify-center font-bold text-sm overflow-hidden shadow-inner">
                        {user.profile_picture ? (
                          <img src={`http://127.0.0.1:8000${user.profile_picture}`} alt="profile" className="w-full h-full object-cover" />
                        ) : (
                          user.first_name[0]
                        )}
                      </div>
                      <div className="text-left leading-tight hidden lg:block">
                        <div className="text-xs font-bold text-slate-800 truncate max-w-[100px]">{user.first_name}</div>
                        <div className="text-[10px] text-slate-500 capitalize">{user.role}</div>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-3 w-48 bg-white rounded-lg shadow-xl py-2 border border-slate-200 z-50">
                        <Link
                          to={getDashboardLink()}
                          className="flex items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 font-semibold"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <UserIcon className="w-4 h-4 mr-2 text-gov-blue" />
                          Dashboard
                        </Link>
                        <button
                          onClick={() => { setUserMenuOpen(false); handleLogout(); }}
                          className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-semibold text-left"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex space-x-3">
                  <Link to="/login" className="px-4 py-2 border border-gov-blue text-gov-blue font-bold text-sm rounded-lg hover:bg-slate-50 transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="px-4 py-2 bg-gov-blue text-white font-bold text-sm rounded-lg hover:bg-gov-navy shadow transition-all">
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-gov-blue bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 py-3 shadow-lg">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-semibold text-slate-700 hover:bg-slate-50 hover:text-gov-blue"
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link
                    to={getDashboardLink()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-bold text-gov-blue hover:bg-slate-50"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                    className="w-full text-left block px-3 py-2 rounded-md text-base font-bold text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="pt-4 pb-2 border-t border-slate-100 flex flex-col space-y-2 px-3">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full py-2 text-center border border-gov-blue text-gov-blue font-bold rounded-lg hover:bg-slate-50">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="w-full py-2 text-center bg-gov-blue text-white font-bold rounded-lg hover:bg-gov-navy">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Government Standard Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-white">
                <span className="font-extrabold text-lg tracking-wide">NJMDF Portal</span>
              </div>
              <p className="text-xs leading-relaxed">
                National Job Market Demand Forecaster is an official Employment Intelligence platform under the Ministry of Labour & Employment, Government of India. Powered by Machine Learning.
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Official Links</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="https://www.ncs.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">National Career Service (NCS)</a></li>
                <li><a href="https://www.digitalindia.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Digital India</a></li>
                <li><a href="https://www.skillindia.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Skill India</a></li>
                <li><a href="https://labour.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Ministry of Labour & Employment</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Intelligence Platform</h3>
              <ul className="space-y-2 text-xs">
                <li><Link to="/forecaster" className="hover:text-white transition-colors">Demand Forecasting</Link></li>
                <li><Link to="/stats" className="hover:text-white transition-colors">Employment Stats</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">AI Bot Insights</Link></li>
                <li><Link to="/jobs" className="hover:text-white transition-colors">Job Openings</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Info</h3>
              <p className="text-xs leading-relaxed">
                National Employment Exchange Intelligence Division,<br />
                Shram Shakti Bhawan, Rafi Marg,<br />
                New Delhi - 110001, India.<br />
                <span className="block mt-2 font-semibold">Email: support@njmdf.gov.in</span>
              </p>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-xs">
            <p>&copy; {new Date().getFullYear()} National Job Market Demand Forecaster (NJMDF). All rights reserved.</p>
            <p className="mt-2 md:mt-0 text-slate-500">Designed and Developed by National Informatics Centre (NIC)</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
