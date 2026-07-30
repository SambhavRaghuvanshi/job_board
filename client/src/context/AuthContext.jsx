import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        setCompany(null);
        setLoading(false);
        return;
      }

      const res = await api.get('/users/profile');
      if (res.data.success) {
        setUser(res.data.user);
        if (res.data.company) {
          setCompany(res.data.company);
        } else {
          setCompany(null);
        }
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error fetching profile:', err.response?.data?.message || err.message);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        // Trigger profile refetch to get company details if employer
        await fetchProfile();
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid credentials or login failure.'
      };
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed. Try again.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setCompany(null);
  };

  const updateProfileState = (updatedUser, updatedCompany) => {
    if (updatedUser) setUser(updatedUser);
    if (updatedCompany) setCompany(updatedCompany);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        loading,
        login,
        register,
        logout,
        fetchProfile,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
