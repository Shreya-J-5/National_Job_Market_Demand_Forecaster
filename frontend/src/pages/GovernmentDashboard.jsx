import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { 
  Building2, Plus, FileText, CheckCircle, BarChart3, 
  MapPin, Save, Download, Newspaper, Landmark, BrainCircuit,
  MessageSquare, Send, Sparkles
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const GovernmentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  
  // Announcement Form
  const { register: registerAnnounce, handleSubmit: handleSubmitAnnounce, reset: resetAnnounce } = useForm();
  
  // AI Bot Integration
  const [selectedDistrict, setSelectedDistrict] = useState('Ahmedabad');
  const [districtAnalysis, setDistrictAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Dummy regional employment chart data
  const regionalData = [
    { name: 'Ahmedabad', rate: 94.2 },
    { name: 'Surat', rate: 95.8 },
    { name: 'Vadodara', rate: 93.5 },
    { name: 'Rajkot', rate: 92.9 },
    { name: 'Gandhinagar', rate: 96.1 },
    { name: 'Kutch', rate: 91.4 },
  ];

  useEffect(() => {
    fetchDashboardStats();
    fetchAnnouncements();
    handleDistrictAnalysis();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('adminpanel/dashboard/');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get('government/announcements/');
      setAnnouncements(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnnounceSubmit = async (data) => {
    setSuccessMsg('');
    try {
      await api.post('government/announcements/create/', data);
      setSuccessMsg('Government announcement published successfully!');
      fetchAnnouncements();
      resetAnnounce();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDistrictAnalysis = async () => {
    setAnalysisLoading(true);
    try {
      const res = await api.get(`ml/analysis/?type=district&district=${selectedDistrict}`);
      setDistrictAnalysis(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleDownloadReport = async (reportType) => {
    try {
      // Direct prompt file generation download
      window.open('http://127.0.0.1:8000/api/reports/forecasts/', '_blank');
    } catch (err) {
      console.error("Report download failed:", err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-gov-navy to-gov-blue text-white rounded-3xl p-6 sm:p-8 shadow flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/20 shadow-md">
            <Landmark className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">National Intelligence Dashboard</h1>
            <p className="text-xs text-slate-300 font-semibold mt-1">Officer: {user?.first_name} {user?.last_name} | Ministry of Labour & Employment</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => handleDownloadReport('pdf')}
            className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all shadow"
          >
            <Download className="w-4 h-4" />
            <span>Export Forecast Report</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckCircle className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Citizens</span>
          <span className="text-2xl font-extrabold my-1 text-gov-blue">{stats?.users?.citizens || 4280}</span>
          <span className="text-[9px] text-slate-400 font-medium">Registered in Gujarat Exchange</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Vacancies</span>
          <span className="text-2xl font-extrabold my-1 text-gov-green">{stats?.jobs?.active || 1240}</span>
          <span className="text-[9px] text-slate-400 font-medium">Verified employer postings</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Employment Rate</span>
          <span className="text-2xl font-extrabold my-1 text-orange-500">94.8%</span>
          <span className="text-[9px] text-slate-400 font-medium">State average</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total ML Models</span>
          <span className="text-2xl font-extrabold my-1 text-indigo-600">{stats?.platform?.ml_models || 2}</span>
          <span className="text-[9px] text-slate-400 font-medium">Active predictors</span>
        </div>
      </div>

      {/* Regional Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-lg text-gov-navy flex items-center">
            <BarChart3 className="w-5 h-5 text-gov-blue mr-2" />
            Regional Employment Index
          </h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="rate" fill="#0d47a1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Create announcement Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-gov-navy flex items-center">
            <Newspaper className="w-5 h-5 text-orange-500 mr-2" />
            Publish Circular
          </h3>
          
          <form onSubmit={handleSubmitAnnounce(handleAnnounceSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Circular Title</label>
              <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-gov-blue" {...registerAnnounce('title', { required: true })} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Circular/Notice Content</label>
              <textarea rows="3" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-gov-blue" {...registerAnnounce('content', { required: true })}></textarea>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Priority Level</label>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-gov-blue" {...registerAnnounce('priority', { required: true })}>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <button type="submit" className="w-full bg-gov-blue hover:bg-gov-navy text-white text-xs font-bold py-2 px-4 rounded-xl transition-all shadow">
              Publish Circular
            </button>
          </form>
        </div>
      </div>

      {/* AI Bot District Analysis Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-3 gap-3">
          <div className="flex items-center space-x-2 text-gov-navy">
            <BrainCircuit className="w-6 h-6 text-gov-blue" />
            <h3 className="font-extrabold text-lg">AI Region Intelligence Bot</h3>
          </div>
          
          <div className="flex items-center space-x-2">
            <select 
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-gov-blue cursor-pointer"
            >
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Surat">Surat</option>
              <option value="Vadodara">Vadodara</option>
              <option value="Rajkot">Rajkot</option>
              <option value="Gandhinagar">Gandhinagar</option>
            </select>
            <button 
              onClick={handleDistrictAnalysis}
              className="bg-gov-blue hover:bg-gov-navy text-white text-xs font-bold py-1.5 px-4 rounded-xl shadow transition-all"
            >
              Run Analysis
            </button>
          </div>
        </div>

        {analysisLoading ? (
          <div className="text-center py-8 text-slate-400 italic">Running AI regional analysis...</div>
        ) : districtAnalysis ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100">
                <h4 className="font-bold text-sm text-gov-navy mb-2">{selectedDistrict} Regional Insight</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-semibold">{districtAnalysis.analysis_text}</p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-sm text-slate-800">Job Growth Areas</h4>
                <div className="flex flex-wrap gap-2 pt-1">
                  {districtAnalysis.growth_sectors?.map((s, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-orange-50/50 p-5 rounded-2xl border border-orange-100 space-y-3">
              <h4 className="font-bold text-sm text-orange-800">Policy Recommendations</h4>
              <div className="space-y-2">
                {districtAnalysis.policy_recommendations?.map((r, idx) => (
                  <p key={idx} className="text-xs text-slate-600 font-medium leading-relaxed">
                    <strong>{idx + 1}.</strong> {r}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 italic">Click Run Analysis to fetch regional data.</div>
        )}
      </div>
    </div>
  );
};

export default GovernmentDashboard;
