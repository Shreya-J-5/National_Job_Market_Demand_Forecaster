import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Search, Briefcase, MapPin, DollarSign, Calendar, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

const ExploreJobs = () => {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState(queryParams.get('search') || '');
  const [industry, setIndustry] = useState(queryParams.get('industry') || '');
  const [jobType, setJobType] = useState('');
  
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchJobs();
    if (isAuthenticated && role === 'citizen') {
      fetchMyApplications();
    }
  }, [search, industry, jobType, isAuthenticated]);

  const fetchJobs = async () => {
    try {
      const url = `jobs/public/?search=${search}&industry=${industry}&job_type=${jobType}`;
      const res = await api.get(url);
      setJobs(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const res = await api.get('jobs/my-applications/');
      const list = res.data.results || res.data || [];
      setAppliedJobIds(new Set(list.map(app => app.job)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = async (jobId) => {
    if (!isAuthenticated) {
      alert("Please sign in as a Citizen to apply for job postings.");
      return;
    }
    if (role !== 'citizen') {
      alert("Only Citizen accounts can submit job applications.");
      return;
    }

    try {
      await api.post(`jobs/${jobId}/apply/`);
      setMsg("Successfully applied! A confirmation email has been dispatched.");
      fetchMyApplications();
      setTimeout(() => setMsg(''), 5000);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to submit application.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Filters Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h1 className="text-xl font-extrabold text-gov-navy">National Job Registry</h1>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <input 
              type="text" 
              placeholder="Search keyword..." 
              className="w-full bg-transparent text-xs font-semibold focus:outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Briefcase className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <select 
              className="w-full bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              <option value="">All Industries</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Finance & Banking">Finance & Banking</option>
            </select>
          </div>

          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <select 
              className="w-full bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">All Job Types</option>
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>
        </div>
      </div>

      {msg && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{msg}</span>
        </div>
      )}

      {/* Jobs grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 italic font-semibold">No active job vacancies matching your criteria.</div>
        ) : (
          jobs.map((job) => {
            const hasApplied = appliedJobIds.has(job.id);
            return (
              <div key={job.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-800">{job.title}</h3>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{job.company_name || 'Verified Employer'}</span>
                    </div>
                    <span className="text-[9px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold capitalize">
                      {job.job_type?.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{job.description}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-bold">
                    <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1" /> {job.location || 'Gujarat'}</span>
                    <span className="flex items-center"><DollarSign className="w-3.5 h-3.5 mr-0.5" /> ₹{job.salary?.toLocaleString('en-IN') || 'N/A'} / year</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {job.required_skills?.map((sk, idx) => (
                      <span key={idx} className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-100">{sk}</span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-semibold">Published: {new Date(job.created_at).toLocaleDateString()}</span>
                  
                  <button 
                    onClick={() => handleApply(job.id)}
                    disabled={hasApplied}
                    className={`text-xs font-bold py-2 px-4 rounded-xl shadow transition-all ${
                      hasApplied 
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 shadow-none cursor-default' 
                        : 'bg-gov-blue hover:bg-gov-navy text-white hover:shadow-md'
                    }`}
                  >
                    {hasApplied ? 'Applied' : 'Apply Now'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ExploreJobs;
