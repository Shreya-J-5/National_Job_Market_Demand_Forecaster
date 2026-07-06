import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { 
  Building2, Briefcase, Plus, FileText, CheckCircle, 
  MapPin, Globe, Save, Trash2, X, PlusCircle, Check, ShieldCheck
} from 'lucide-react';

const EmployerDashboard = () => {
  const { user, profile, updateProfile } = useAuth();
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('profile');
  const [isPosting, setIsPosting] = useState(false);

  const { register: registerProfile, handleSubmit: handleSubmitProfile, reset: resetProfile } = useForm();
  const { register: registerJob, handleSubmit: handleSubmitJob, reset: resetJob } = useForm();

  useEffect(() => {
    fetchDashboardData();
    fetchJobs();
    fetchApplications();
  }, []);

  useEffect(() => {
    if (profile) {
      resetProfile({
        company_name: profile.company_name || '',
        company_description: profile.company_description || '',
        website: profile.website || '',
        contact_email: profile.contact_email || '',
        gstin: profile.gstin || '',
        industry: profile.industry || 'Information Technology',
        location: profile.location || '',
      });
    }
  }, [profile, resetProfile]);

  const fetchDashboardData = async () => {
    try {
      const statsRes = await api.get('auth/dashboard-stats/');
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await api.get('employer/jobs/');
      setJobs(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await api.get('employer/applications/');
      setApplications(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileSubmit = async (data) => {
    setSuccessMsg('');
    try {
      await updateProfile('employer', data);
      setSuccessMsg('Company details updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJobSubmit = async (data) => {
    setSuccessMsg('');
    try {
      const payload = {
        ...data,
        required_skills: data.required_skills.split(',').map(s => s.trim()).filter(Boolean),
      };
      await api.post('employer/jobs/create/', payload);
      setSuccessMsg('Job opening posted successfully!');
      fetchJobs();
      setIsPosting(false);
      resetJob();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (appId, status) => {
    try {
      await api.put(`employer/applications/${appId}/update/`, { status });
      setSuccessMsg(`Application marked as ${status}!`);
      fetchApplications();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to close this job post?")) return;
    try {
      await api.delete(`employer/jobs/${jobId}/delete/`);
      setSuccessMsg('Job posting deleted/closed.');
      fetchJobs();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-gov-navy to-gov-blue text-white rounded-3xl p-6 sm:p-8 shadow flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/20 shadow-md">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">{profile?.company_name || 'Employer Account'}</h1>
            <p className="text-xs text-slate-300 font-semibold mt-1">Authorized Contact: {user?.first_name} {user?.last_name}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <span className="bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold border border-white/10 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Verified Employer
          </span>
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckCircle className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: 'Jobs Posted', count: stats?.jobs_posted || jobs.length, color: 'text-gov-blue' },
          { label: 'Applications Received', count: stats?.applications_received || applications.length, color: 'text-orange-500' },
          { label: 'Shortlisted Candidates', count: stats?.shortlisted_candidates || applications.filter(a => a.status === 'shortlisted').length, color: 'text-green-600' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.label}</span>
            <span className={`text-2xl font-extrabold my-1 ${item.color}`}>{item.count}</span>
            <span className="text-[9px] text-slate-400 font-medium">Automatic system tracking</span>
          </div>
        ))}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-px">
        {[
          { id: 'profile', label: 'Company Details' },
          { id: 'jobs', label: 'Job Listings' },
          { id: 'applications', label: 'Candidate Applications' },
        ].map((subTab) => (
          <button
            key={subTab.id}
            onClick={() => setActiveSubTab(subTab.id)}
            className={`px-5 py-3 rounded-t-xl text-sm font-bold border-t border-x transition-all ${
              activeSubTab === subTab.id
                ? 'border-slate-200 bg-white text-gov-blue border-b-2 border-b-gov-blue'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {subTab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm min-h-[400px]">
        {/* Profile Details Panel */}
        {activeSubTab === 'profile' && (
          <form onSubmit={handleSubmitProfile(handleProfileSubmit)} className="space-y-6 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Official Company Name</label>
                <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('company_name', { required: true })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">GSTIN / Business Registration ID</label>
                <input type="text" placeholder="24AAAAA0000A1Z5" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('gstin')} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Company Description</label>
              <textarea rows="4" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('company_description')}></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Company Website</label>
                <input type="url" placeholder="https://example.com" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('website')} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Corporate Contact Email</label>
                <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('contact_email')} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Industry / Sector</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('industry')}>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance & Banking">Finance & Banking</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Headquarters Location</label>
                <input type="text" placeholder="e.g. Ahmedabad" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerProfile('location')} />
              </div>
            </div>

            <button type="submit" className="bg-gov-blue hover:bg-gov-navy text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow flex items-center space-x-1.5">
              <Save className="w-4 h-4" />
              <span>Update Details</span>
            </button>
          </form>
        )}

        {/* Job Listings Panel */}
        {activeSubTab === 'jobs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-800 text-base">Active Postings</h3>
              <button 
                onClick={() => setIsPosting(true)} 
                className="bg-gov-blue hover:bg-gov-navy text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Post A New Job</span>
              </button>
            </div>

            {/* Posting Form Modal */}
            {isPosting && (
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <h4 className="font-extrabold text-sm text-gov-navy">Create Job Opening</h4>
                  <button onClick={() => setIsPosting(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                </div>
                
                <form onSubmit={handleSubmitJob(handleJobSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Job Title</label>
                      <input type="text" placeholder="e.g. Python Developer" className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('title', { required: true })} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Job Category / Type</label>
                      <select className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('job_type', { required: true })}>
                        <option value="full_time">Full Time</option>
                        <option value="part_time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Description</label>
                    <textarea rows="3" className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('description', { required: true })}></textarea>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Education Requirement</label>
                      <input type="text" placeholder="e.g. Bachelor's Degree" className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('education_requirement')} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Experience Requirement (Years)</label>
                      <input type="number" min="0" placeholder="e.g. 2" className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('experience_requirement')} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Salary Package (Annual INR)</label>
                      <input type="number" placeholder="e.g. 600000" className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('salary')} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Required Skills (Comma-separated)</label>
                    <input type="text" placeholder="Python, Django, React" className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...registerJob('required_skills')} />
                  </div>

                  <button type="submit" className="bg-gov-blue hover:bg-gov-navy text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow">
                    Publish Opening
                  </button>
                </form>
              </div>
            )}

            {/* Jobs list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.length === 0 ? (
                <div className="text-slate-400 text-sm italic font-semibold col-span-2 py-8 text-center">No active job listings posted.</div>
              ) : (
                jobs.map((job) => (
                  <div key={job.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-start">
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-sm text-slate-800">{job.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{job.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.required_skills?.map((sk, idx) => (
                          <span key={idx} className="bg-slate-200 text-slate-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-slate-300/40">{sk}</span>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => handleDeleteJob(job.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4.5 h-4.5" /></button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Candidate Applications Panel */}
        {activeSubTab === 'applications' && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-800 text-base">Candidate Applications Received</h3>
            
            <div className="divide-y divide-slate-100">
              {applications.length === 0 ? (
                <div className="text-slate-400 text-sm italic font-semibold py-8 text-center">No candidate applications found.</div>
              ) : (
                applications.map((app) => (
                  <div key={app.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">{app.applicant_name}</h4>
                      <span className="text-xs text-slate-500 font-semibold">{app.job_title}</span>
                      <p className="text-[10px] text-slate-400 font-medium mt-1">Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      {app.status === 'applied' ? (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(app.id, 'shortlisted')} 
                            className="bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center space-x-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Shortlist</span>
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(app.id, 'rejected')} 
                            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold py-1.5 px-3 rounded-lg"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                          app.status === 'shortlisted' ? 'bg-green-50 text-green-700 border-green-200' :
                          'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {app.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;
