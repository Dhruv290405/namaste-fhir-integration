import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Configure axios defaults
axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

// Add request interceptor to include auth token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token refresh
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const original = error.config;
    
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post('/api/auth/refresh', {
            refreshToken: refreshToken
          });
          
          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Retry original request
          return axios(original);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem('accessToken');
      const userData = localStorage.getItem('user');
      
      if (accessToken && userData) {
        try {
          // Verify token is still valid
          const response = await axios.get('/api/auth/profile');
          setUser(response.data.user);
          setIsAuthenticated(true);
        } catch (error) {
          // Token is invalid, clear storage
          logout();
        }
      }
      
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const initiateABHAAuth = async (abhaId) => {
    try {
      setIsLoading(true);
      const response = await axios.post('/api/auth/abha/initiate', {
        abhaId: abhaId
      });
      
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to initiate ABHA authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyABHAOTP = async (sessionId, otp) => {
    try {
      setIsLoading(true);
      const response = await axios.post('/api/auth/abha/verify', {
        sessionId: sessionId,
        otp: otp
      });
      
      const { accessToken, refreshToken, user: userData } = response.data;
      
      // Store tokens and user data
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await axios.post('/api/auth/refresh', {
        refreshToken: refreshToken
      });
      
      const { accessToken } = response.data;
      localStorage.setItem('accessToken', accessToken);
      
      return accessToken;
    } catch (error) {
      logout();
      throw error;
    }
  };

  const logout = () => {
    // Clear storage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    // Reset state
    setUser(null);
    setIsAuthenticated(false);
    
    // Call logout endpoint (optional)
    axios.post('/api/auth/logout').catch(() => {
      // Ignore errors on logout
    });
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/auth/profile', profileData);
      const updatedUser = response.data.user;
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      return updatedUser;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to update profile');
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    initiateABHAAuth,
    verifyABHAOTP,
    refreshAccessToken,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// API utility functions
export const api = {
  // Code search
  searchCodes: async (query, type = null, limit = 20, language = 'en') => {
    const params = new URLSearchParams({
      query,
      limit,
      language
    });
    
    if (type) {
      params.append('type', type);
    }
    
    const response = await axios.get(`/api/codes/search?${params}`);
    return response.data;
  },

  // Get code mappings
  getMappings: async (page = 1, limit = 20, filters = {}) => {
    const params = new URLSearchParams({
      page,
      limit,
      ...filters
    });
    
    const response = await axios.get(`/api/mappings?${params}`);
    return response.data;
  },

  // Create new mapping
  createMapping: async (mappingData) => {
    const response = await axios.post('/api/mappings', mappingData);
    return response.data;
  },

  // Update mapping
  updateMapping: async (mappingId, mappingData) => {
    const response = await axios.put(`/api/mappings/${mappingId}`, mappingData);
    return response.data;
  },

  // Get patients
  getPatients: async (page = 1, limit = 20, search = '') => {
    const params = new URLSearchParams({
      page,
      limit
    });
    
    if (search) {
      params.append('search', search);
    }
    
    const response = await axios.get(`/api/patients?${params}`);
    return response.data;
  },

  // Get patient diagnoses
  getPatientDiagnoses: async (patientId, page = 1, limit = 10) => {
    const params = new URLSearchParams({
      page,
      limit
    });
    
    const response = await axios.get(`/api/patients/${patientId}/diagnoses?${params}`);
    return response.data;
  },

  // Create diagnosis
  createDiagnosis: async (patientId, diagnosisData) => {
    const response = await axios.post(`/api/patients/${patientId}/diagnoses`, diagnosisData);
    return response.data;
  },

  // Get analytics data
  getAnalytics: async (timeframe = '7d') => {
    const response = await axios.get(`/api/analytics?timeframe=${timeframe}`);
    return response.data;
  },

  // Get activity logs
  getActivityLogs: async (page = 1, limit = 50, filters = {}) => {
    const params = new URLSearchParams({
      page,
      limit,
      ...filters
    });
    
    const response = await axios.get(`/api/activity?${params}`);
    return response.data;
  },

  // Translate text
  translateText: async (text, targetLanguage, sourceLanguage = 'auto') => {
    const response = await axios.post('/api/translate', {
      text,
      targetLanguage,
      sourceLanguage
    });
    return response.data;
  },

  // Get system health
  getSystemHealth: async () => {
    const response = await axios.get('/health');
    return response.data;
  }
};

export default AuthContext;
