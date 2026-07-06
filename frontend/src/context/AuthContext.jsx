import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on mount
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const res = await api.get('auth/profile/');
          setUser(res.data);
        } catch (err) {
          console.error("Error loading user profile on mount:", err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('auth/login/', { email, password });
      localStorage.setItem('access_token', res.data.tokens.access);
      localStorage.setItem('refresh_token', res.data.tokens.refresh);
      
      // Fetch full profile info
      const profileRes = await api.get('auth/profile/');
      setUser(profileRes.data);
      setLoading(false);
      return profileRes.data.user;
    } catch (err) {
      setLoading(false);
      throw err.response?.data || { message: 'Authentication failed' };
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await api.post('auth/register/', userData);
      localStorage.setItem('access_token', res.data.tokens.access);
      localStorage.setItem('refresh_token', res.data.tokens.refresh);
      
      // Fetch full profile info
      const profileRes = await api.get('auth/profile/');
      setUser(profileRes.data);
      setLoading(false);
      return profileRes.data.user;
    } catch (err) {
      setLoading(false);
      throw err.response?.data || { message: 'Registration failed' };
    }
  };

  const logout = () => {
    const refresh = localStorage.getItem('refresh_token');
    if (refresh) {
      api.post('auth/logout/', { refresh }).catch(err => console.error("Logout API error:", err));
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  };

  const updateProfile = async (role, profileData) => {
    try {
      const endpoint = role === 'citizen' ? 'auth/profile/citizen/' : 'auth/profile/employer/';
      const res = await api.put(endpoint, profileData);
      
      // Refresh context profile
      const profileRes = await api.get('auth/profile/');
      setUser(profileRes.data);
      return res.data;
    } catch (err) {
      throw err.response?.data || { message: 'Failed to update profile' };
    }
  };

  const uploadProfilePic = async (formData) => {
    try {
      const res = await api.post('auth/profile/picture/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      // Refresh profile
      const profileRes = await api.get('auth/profile/');
      setUser(profileRes.data);
      return res.data;
    } catch (err) {
      throw err.response?.data || { message: 'Failed to upload profile picture' };
    }
  };

  const value = {
    user: user?.user || null,
    profile: user?.profile || null,
    loading,
    login,
    register,
    logout,
    updateProfile,
    uploadProfilePic,
    isAuthenticated: !!user?.user,
    role: user?.user?.role || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
