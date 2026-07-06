import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  TrendingUp, Users, Briefcase, Award, Search, Sparkles, 
  MapPin, ChevronRight, Newspaper, ArrowUpRight, CheckCircle2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../services/api';

const LandingPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  
  // Dummy forecast data for Gujarat future trend graph
  const forecastData = [
    { year: '2020', rate: 92.1 },
    { year: '2021', rate: 93.4 },
    { year: '2022', rate: 94.0 },
    { year: '2023', rate: 94.6 },
    { year: '2024', rate: 95.2 },
    { year: '2025 (Forecast)', rate: 96.1 },
    { year: '2026 (Forecast)', rate: 96.8 },
  ];

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const statsRes = await api.get('jobs/homepage-stats/');
        setStats(statsRes.data);
        
        const announceRes = await api.get('government/announcements/');
        setAnnouncements(announceRes.data.results || announceRes.data || []);
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      }
    };
    fetchHomepageData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${searchQuery}&industry=${selectedIndustry}`);
  };

  return (
    <div className="space-y-12">
      {/* Hero Section with Official NIC Government branding look */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/60 via-slate-900 to-slate-950 -z-10"></div>
        
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-full text-xs font-bold border border-blue-500/30">
            <Sparkles className="w-4 h-4" />
            <span>AI-POWERED GOVERNMENT EMPLOYMENT INTELLIGENCE</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Forecasting the Future of <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-white to-green-400">
              Gujarat's Job Market & Skills
            </span>
          </h1>
          
          <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
            Predicting career trends, salary growth, skill demands, and industry evolution. Empowers citizens with AI-driven career path recommendations.
          </p>

          {/* Quick Search Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 bg-white/10 p-3 rounded-2xl border border-white/10 glass max-w-2xl">
            <div className="flex-1 flex items-center bg-white rounded-xl px-3 py-2 text-slate-800">
              <Search className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search jobs, skills, or job roles..."
                className="w-full bg-transparent focus:outline-none text-sm font-semibold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center bg-white rounded-xl px-3 py-2 text-slate-800 sm:w-48">
              <MapPin className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
              <select 
                className="w-full bg-transparent focus:outline-none text-sm font-semibold cursor-pointer"
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
              >
                <option value="">All Sectors</option>
                {stats?.top_industries?.map((ind, idx) => (
                  <option key={idx} value={ind.name}>{ind.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow hover:shadow-lg">
              Explore
            </button>
          </form>
        </div>
      </section>

      {/* Gujarat Employment Statistics Cards - Large Stats Cards (NIC style) */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-gov-navy">National Statistics Portal</h2>
            <p className="text-sm text-slate-500 font-medium">Real-time metrics from verified employer and citizen registries</p>
          </div>
          <span className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-bold">State: Gujarat</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Total Active Jobs</span>
            <div className="flex items-baseline space-x-2 my-2">
              <span className="text-3xl font-extrabold text-gov-blue">{stats?.total_jobs || 1240}</span>
              <span className="text-xs text-gov-green font-bold flex items-center">
                +12% <TrendingUp className="w-3 h-3 ml-0.5" />
              </span>
            </div>
            <span className="text-[11px] text-slate-500">Live government & private openings</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Registered Citizens</span>
            <div className="flex items-baseline space-x-2 my-2">
              <span className="text-3xl font-extrabold text-gov-blue">{stats?.total_citizens || 4280}</span>
              <span className="text-xs text-gov-green font-bold">Verified</span>
            </div>
            <span className="text-[11px] text-slate-500">Profiles with validated qualifications</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Registered Employers</span>
            <div className="flex items-baseline space-x-2 my-2">
              <span className="text-3xl font-extrabold text-gov-blue">{stats?.total_employers || 310}</span>
              <span className="text-xs text-gov-green font-bold">GST Active</span>
            </div>
            <span className="text-[11px] text-slate-500">Companies & startups verified</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Total Applications</span>
            <div className="flex items-baseline space-x-2 my-2">
              <span className="text-3xl font-extrabold text-gov-blue">{stats?.total_applications || 12850}</span>
              <span className="text-xs text-gov-green font-bold">Auto-tracked</span>
            </div>
            <span className="text-[11px] text-slate-500">Processed through exchange portals</span>
          </div>
        </div>
      </section>

      {/* Two Column Layout: Graph and Announcements */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Future Demand Graph */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-extrabold text-lg text-gov-navy">Gujarat Employment Rate Trend</h3>
              <p className="text-xs text-slate-500 font-medium">Historical data and AI projected employment percentage</p>
            </div>
          </div>
          
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d47a1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0d47a1" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 10 }} />
                <YAxis domain={[90, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="rate" stroke="#0d47a1" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Government Announcements */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-orange-600 mb-2">
              <Newspaper className="w-5 h-5" />
              <h3 className="font-extrabold text-lg text-gov-navy">Announcements</h3>
            </div>
            
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {announcements.length === 0 ? (
                <div className="text-sm text-slate-400 italic">No government announcements published recently.</div>
              ) : (
                announcements.map((ann, idx) => (
                  <div key={idx} className="border-l-4 border-orange-500 pl-3 py-1 space-y-1">
                    <span className="text-[10px] bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-bold uppercase">{ann.priority}</span>
                    <h4 className="font-bold text-xs text-slate-800">{ann.title}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{ann.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <Link to="/stats" className="inline-flex items-center text-xs text-gov-blue font-bold hover:underline mt-4">
            View all official reports & circulars <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </section>

      {/* Top Growing Industries & High-Demand Skills */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Growing Industries */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-extrabold text-lg text-gov-navy flex items-center">
            <TrendingUp className="w-5 h-5 text-gov-blue mr-2" />
            Top Growing Industries
          </h3>
          <div className="divide-y divide-slate-100">
            {stats?.top_industries?.map((ind, idx) => (
              <div key={idx} className="flex justify-between items-center py-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{ind.name}</h4>
                  <span className="text-[10px] text-slate-500">Gujarat Region</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-gov-green">+{ind.growth_rate}%</span>
                  <span className="block text-[10px] text-slate-400 font-semibold">{ind.total_jobs} active vacancies</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills in Demand */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-extrabold text-lg text-gov-navy flex items-center">
            <Award className="w-5 h-5 text-orange-500 mr-2" />
            High-Demand Skills
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {stats?.top_skills?.map((skill, idx) => (
              <div key={idx} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-xl flex items-center space-x-2 transition-all">
                <span className="text-xs font-bold text-slate-800">{skill.name}</span>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                  Score: {skill.demand_score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calling to Action */}
      <section className="bg-gradient-to-r from-gov-navy to-gov-blue text-white rounded-3xl p-8 sm:p-10 shadow-lg text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Ready to map your career path?</h2>
        <p className="text-slate-200 text-sm sm:text-base max-w-xl mx-auto">
          Create an official citizen profile to access the AI Career Recommendation engine, forecast your future salary, and get recommended skill sets.
        </p>
        <div className="flex justify-center space-x-4">
          <Link to="/register" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl text-sm transition-all shadow hover:shadow-lg">
            Create Profile
          </Link>
          <Link to="/forecaster" className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-3 px-8 rounded-xl text-sm transition-all">
            Access Forecaster
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
