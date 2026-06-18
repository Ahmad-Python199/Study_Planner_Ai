import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('study_token');
      if (token) {
        try {
          const userData = await authService.getMe();
          setUser(userData);
        } catch (err) {
          console.error("Auth initialization failed", err);
          authService.logout();
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      await authService.login(email, password);
      const userData = await authService.getMe();
      setUser(userData);
      setLoading(false);
      return userData;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Login failed. Please check credentials.';
      setError(errMsg);
      setLoading(false);
      throw new Error(errMsg);
    }
  };

  const signup = async (name, email, password, educationLevel) => {
    setLoading(true);
    setError(null);
    try {
      await authService.signup(name, email, password, educationLevel);
      // Automatically log in after signup
      await authService.login(email, password);
      const userData = await authService.getMe();
      setUser(userData);
      setLoading(false);
      return userData;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Signup failed. Please try again.';
      setError(errMsg);
      setLoading(false);
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setError(null);
  };

  const updateUser = async (updatedData) => {
    try {
      const response = await authService.updateMe(updatedData);
      setUser(response);
      return response;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update profile details.';
      throw new Error(errMsg);
    }
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
