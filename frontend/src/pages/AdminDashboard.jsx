import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Users, Briefcase, Mail, ShieldAlert, BarChart3, 
  Trash2, ShieldCheck, UserMinus, ToggleLeft, ToggleRight, CheckSquare
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [filterRole, setFilterRole] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchAdminStats();
    fetchUsers();
  }, [filterRole]);

  const fetchAdminStats = async () => {
    try {
      const res = await api.get('adminpanel/dashboard/');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get(`adminpanel/users/${filterRole ? `?role=${filterRole}` : ''}`);
      setUsersList(res.data.results || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      const res = await api.post(`adminpanel/users/${userId}/toggle/`);
      setSuccessMsg(res.data.message);
      fetchUsers();
      fetchAdminStats();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyUser = async (userId) => {
    try {
      const res = await api.post(`adminpanel/users/${userId}/verify/`);
      setSuccessMsg(res.data.message);
      fetchUsers();
      fetchAdminStats();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-850 text-white rounded-3xl p-6 sm:p-8 shadow flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 border border-red-500/20 shadow-md">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold">System Administration Panel</h1>
            <p className="text-xs text-slate-300 font-semibold mt-1">Admin User: {user?.first_name} {user?.last_name} | Full Access</p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm font-semibold">
          <CheckSquare className="w-5 h-5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total User Base</span>
          <span className="text-2xl font-extrabold my-1 text-gov-blue">{stats?.users?.total || 0}</span>
          <span className="text-[9px] text-slate-400 font-medium">All registered accounts</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Job Openings</span>
          <span className="text-2xl font-extrabold my-1 text-gov-green">{stats?.jobs?.total || 0}</span>
          <span className="text-[9px] text-slate-400 font-medium">Job postings database</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Emails Sent</span>
          <span className="text-2xl font-extrabold my-1 text-orange-500">{stats?.platform?.emails_sent || 0}</span>
          <span className="text-[9px] text-slate-400 font-medium">Through celery queues</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">A.I. Predictions</span>
          <span className="text-2xl font-extrabold my-1 text-indigo-600">{stats?.platform?.predictions || 0}</span>
          <span className="text-[9px] text-slate-400 font-medium">Model queries run</span>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-3 gap-3">
          <h3 className="font-extrabold text-lg text-gov-navy flex items-center">
            <Users className="w-5 h-5 text-gov-blue mr-2" />
            User Registries Management
          </h3>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-semibold">Filter:</span>
            <select 
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-gov-blue cursor-pointer"
            >
              <option value="">All Roles</option>
              <option value="citizen">Citizens</option>
              <option value="employer">Employers</option>
              <option value="government">Government</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        {/* Table of Users */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold text-slate-700">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-2">Name</th>
                <th className="py-3 px-2">Email</th>
                <th className="py-3 px-2">Role</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400 italic">No registered users matching filters.</td>
                </tr>
              ) : (
                usersList.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-2 text-slate-900 font-extrabold">{usr.first_name} {usr.last_name}</td>
                    <td className="py-3.5 px-2">{usr.email}</td>
                    <td className="py-3.5 px-2 capitalize">{usr.role}</td>
                    <td className="py-3.5 px-2">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                        usr.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {usr.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-right space-x-1">
                      {!usr.is_verified && (
                        <button 
                          onClick={() => handleVerifyUser(usr.id)}
                          className="bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 px-2 py-1 rounded font-bold"
                        >
                          Verify
                        </button>
                      )}
                      <button 
                        onClick={() => handleToggleUser(usr.id)}
                        className={`px-2 py-1 rounded font-bold border ${
                          usr.is_active 
                            ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200' 
                            : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
                        }`}
                      >
                        {usr.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
