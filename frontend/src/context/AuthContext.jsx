import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load user data if token is present
  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await API.get('/auth/me');
      if (response.data && response.data.status === 'success') {
        setUser(response.data.data.user);
        setAccounts(response.data.data.accounts || []);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Failed to load user session:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const { token, data } = response.data;
      
      localStorage.setItem('token', token);
      setUser(data.user);
      
      // After login, we fetch /auth/me or /accounts to load accounts list
      const meResponse = await API.get('/auth/me');
      if (meResponse.data && meResponse.data.status === 'success') {
        setAccounts(meResponse.data.data.accounts || []);
      }
      
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message };
    }
  };

  // Registration handler
  const register = async (name, email, password, role = 'user') => {
    try {
      const response = await API.post('/auth/register', { name, email, password, role });
      const { token, data } = response.data;
      
      localStorage.setItem('token', token);
      setUser(data.user);

      // A default savings account is automatically created on registration. Let's load the accounts
      const meResponse = await API.get('/auth/me');
      if (meResponse.data && meResponse.data.status === 'success') {
        setAccounts(meResponse.data.data.accounts || []);
      }

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed. Email might already be taken.';
      return { success: false, message };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setAccounts([]);
    setLoading(false);
  };

  // Refresh user accounts
  const refreshAccounts = async () => {
    try {
      const response = await API.get('/accounts');
      if (response.data && response.data.status === 'success') {
        setAccounts(response.data.data.accounts || []);
      }
    } catch (err) {
      console.error('Failed to refresh accounts:', err);
    }
  };

  // Open a new account
  const openNewAccount = async (accountType) => {
    try {
      const response = await API.post('/accounts/open', { accountType });
      if (response.data && response.data.status === 'success') {
        await refreshAccounts();
        return { success: true, account: response.data.data.account };
      }
      return { success: false, message: 'Failed to open account.' };
    } catch (err) {
      const message = err.response?.data?.message || 'Error opening account.';
      return { success: false, message };
    }
  };

  const value = {
    user,
    accounts,
    loading,
    login,
    register,
    logout,
    refreshAccounts,
    openNewAccount,
    isAdmin: user?.role === 'admin'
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
