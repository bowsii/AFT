import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔁 Check token on app load
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser({ token });
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  // 🔐 LOGIN
  const login = async (email, password) => {
    try {
      const formData = new FormData();

      // ⚠️ Backend expects "username"
      formData.append('username', email);
      formData.append('password', password);

      const res = await api.post('/auth/login', formData);

      const token = res.data.access_token;

      // ✅ Save token
      localStorage.setItem('token', token);

      // ✅ Attach token to future requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // ✅ Set user
      setUser({ token });

    } catch (err) {
      console.error("Login error:", err.response?.data || err.message);
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      // Backend expects JSON payload: { name, email, password }
      await api.post('/auth/register', userData);

      // Auto-login after registration
      await login(userData.email, userData.password);

    } catch (err) {
      console.error(err.response?.data);
      throw err;
    }
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  // ⏳ Loading state
  if (loading) return <div>Loading...</div>;

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};