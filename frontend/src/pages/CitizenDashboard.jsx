import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { 
  User as UserIcon, Mail, Phone, Calendar, MapPin, 
  GraduationCap, Briefcase, FileText, Upload, Save, CheckCircle
} from 'lucide-react';

const CitizenDashboard = () => {
  const { user, profile, updateProfile, uploadProfilePic } = useAuth();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (profile) {
      reset({
        date_of_birth: profile.date_of_birth || '',
        gender: profile.gender || '',
        address: profile.address || '',
        city: profile.city || '',
        district: profile.district || '',
        state: profile.state || 'Gujarat',
        pincode: profile.pincode || '',
        highest_education: profile.highest_education || '',
        university: profile.university || '',
        graduation_year: profile.graduation_year || '',
        specialization: profile.specialization || '',
        experience_years: profile.experience_years || 0,
        current_employment: profile.current_employment || '',
        preferred_job_role: profile.preferred_job_role || '',
        preferred_location: profile.preferred_location || '',
        expected_salary: profile.expected_salary || '',
        skills: profile.skills || '',
        certifications: profile.certifications || '',
      });
    }
  }, [profile, reset]);

  const fetchDashboardData = async () => {
    try {
      const statsRes = await api.get('auth/dashboard-stats/');
      setStats(statsRes.data);

      const appsRes = await api.get('jobs/my-applications/');
      setApplications(appsRes.data.results || appsRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileSubmit = async (data) => {
    setSuccessMsg('');
    try {
      await updateProfile('citizen', data);
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePicUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profile_picture', file);

    setUploadLoading(true);
    try {
      await uploadProfilePic(formData);
      setSuccessMsg('Profile picture updated!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-gov-navy to-gov-blue text-white rounded-3xl p-6 sm:p-8 shadow flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-white text-gov-blue flex items-center justify-center font-bold text-xl overflow-hidden border-2 border-white shadow-md">
            {user?.profile_picture ? (
              <img src={`http://127.0.0.1:8000${user.profile_picture}`} alt="profile" className="w-full h-full object-cover" />
            ) : (
              user?.first_name?.[0]
            )}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">Welcome, {user?.first_name} {user?.last_name}</h1>
            <p className="text-xs text-slate-300 font-semibold mt-1">Application ID: {user?.application_id || 'NJMDF-XXXX'}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <span className="bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold border border-white/10">Citizen Account</span>
          <span className="bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl">Verified Portal Profile</span>
        </div>
      </div>

      {/* Profile Pic Upload & Status Banner */}
      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckCircle className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Applied Jobs', count: stats?.applied_jobs || 0, color: 'text-gov-blue' },
          { label: 'Saved Jobs', count: stats?.saved_jobs || 0, color: 'text-orange-500' },
          { label: 'Shortlisted', count: stats?.shortlisted || 0, color: 'text-green-600' },
          { label: 'Interviews Scheduled', count: stats?.interviews || 0, color: 'text-indigo-600' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.label}</span>
            <span className={`text-2xl font-extrabold my-1 ${item.color}`}>{item.count}</span>
            <span className="text-[9px] text-slate-400 font-medium">Automatic system tracking</span>
          </div>
        ))}
      </div>

      {/* Multi-column layout: Form & Application Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Edit Profile */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3">
            <h2 className="font-extrabold text-lg text-gov-navy">Edit Portal Profile</h2>
            <div className="relative">
              <label className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2 px-4 rounded-xl border border-slate-200 cursor-pointer flex items-center space-x-1.5 transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploadLoading ? 'Uploading...' : 'Upload Picture'}</span>
                <input type="file" className="hidden" accept="image/*" onChange={handlePicUpload} />
              </label>
            </div>
          </div>

          <form onSubmit={handleSubmit(handleProfileSubmit)} className="space-y-6">
            {/* General Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Date of Birth</label>
                  <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('date_of_birth')} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Gender</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('gender')}>
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">City</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('city')} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">District</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('district')} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Pincode</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('pincode')} />
                </div>
              </div>
            </div>

            {/* Education Info */}
            <div className="space-y-4 border-t border-slate-100 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Education Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Highest Education</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('highest_education')}>
                    <option value="">Select Level</option>
                    <option value="High School">High School</option>
                    <option value="Diploma">Diploma / Vocational</option>
                    <option value="Bachelor">Bachelor Degree</option>
                    <option value="Master">Master Degree</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Specialization / Branch</label>
                  <input type="text" placeholder="e.g. Computer Science" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('specialization')} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">University / College</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('university')} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Graduation Year</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('graduation_year')} />
                </div>
              </div>
            </div>

            {/* Career/Professional Info */}
            <div className="space-y-4 border-t border-slate-100 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">3. Skills & Career</h3>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Skills (comma-separated)</label>
                <input type="text" placeholder="Python, Django, AWS, SQL" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('skills')} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Preferred Location</label>
                  <input type="text" placeholder="e.g. Ahmedabad" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('preferred_location')} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Expected Salary (Annual)</label>
                  <input type="number" placeholder="e.g. 500000" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-gov-blue" {...register('expected_salary')} />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-gov-blue hover:bg-gov-navy text-white font-bold py-3 rounded-xl transition-all shadow flex items-center justify-center space-x-1.5">
              <Save className="w-4 h-4" />
              <span>Save Profile Details</span>
            </button>
          </form>
        </div>

        {/* Right Column: Applications */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-extrabold text-lg text-gov-navy border-b border-slate-200 pb-3">Applied Jobs</h2>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {applications.length === 0 ? (
              <div className="text-slate-400 text-sm italic font-semibold py-8 text-center">No active job applications found.</div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <h4 className="font-extrabold text-sm text-slate-800 leading-tight">{app.job_title}</h4>
                  <span className="text-[10px] text-slate-400 font-semibold block">{app.applicant_name}</span>
                  <div className="flex justify-between items-center pt-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                      app.status === 'applied' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      app.status === 'shortlisted' ? 'bg-green-50 text-green-700 border-green-200' :
                      app.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    }`}>
                      {app.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">{new Date(app.applied_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
