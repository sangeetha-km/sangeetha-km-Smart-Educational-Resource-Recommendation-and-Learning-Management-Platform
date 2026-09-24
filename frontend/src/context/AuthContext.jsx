import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, getStoredToken, setStoredToken, clearStoredToken } from '../api/client';

const AuthContext = createContext(null);

export const DEMO_CREDENTIALS = {
  student: { email: 'student@smartlearn.edu', password: 'password123', label: 'Alex Rivera (Student)' },
  teacher: { email: 'teacher@smartlearn.edu', password: 'password123', label: 'Dr. Elena Vance (Teacher)' },
  admin:   { email: 'admin@smartlearn.edu',   password: 'password123', label: 'Sarah Connor (Admin)' }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(true);

  // Load user on start if token exists
  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const profile = await api.getProfile();
          setUser(profile);
        } catch (err) {
          console.error("Token validation failed, clearing session:", err);
          clearStoredToken();
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.login(email, password);
      setStoredToken(data.access_token);
      setToken(data.access_token);
      const profile = await api.getProfile();
      setUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (role) => {
    const creds = DEMO_CREDENTIALS[role];
    if (creds) {
      return await login(creds.email, creds.password);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await api.register(userData);
      setStoredToken(data.access_token);
      setToken(data.access_token);
      const profile = await api.getProfile();
      setUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const profile = await api.getProfile();
      setUser(profile);
      return profile;
    } catch (err) {
      console.error("Failed to refresh profile:", err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      quickLogin,
      register,
      logout,
      refreshProfile,
      isAuthenticated: !!user,
      isStudent: user?.role === 'student',
      isTeacher: user?.role === 'teacher',
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
