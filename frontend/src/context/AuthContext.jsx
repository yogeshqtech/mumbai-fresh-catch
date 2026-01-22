import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await api.get('/auth/me');
          if (response.data.success) {
            setUser(response.data.data.user);
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Google login handler
  const loginWithGoogle = useCallback(async (credential) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/google', { credential });

      if (response.data.success) {
        const { token, user: userData } = response.data.data;

        // Store token
        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        setUser(userData);
        setIsAuthenticated(true);
        toast.success(`Welcome, ${userData.name}!`);

        // Redirect to products or phone verification
        if (!userData.phone) {
          navigate('/profile?addPhone=true');
        } else {
          navigate('/products');
        }

        return { success: true, user: userData };
      }
    } catch (error) {
      console.error('Google login error:', error);
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Admin login handler
  const loginAsAdmin = useCallback(async (email, password) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/admin/login', { email, password });

      if (response.data.success) {
        const { token, user: userData } = response.data.data;

        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        setUser(userData);
        setIsAuthenticated(true);
        toast.success('Admin login successful');
        navigate('/admin');

        return { success: true };
      }
    } catch (error) {
      console.error('Admin login error:', error);
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Logout handler
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
      navigate('/');
    }
  }, [navigate]);

  // Update user data
  const updateUser = useCallback((updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  }, []);

  // Update profile
  const updateProfile = useCallback(async (data) => {
    try {
      const response = await api.put('/auth/profile', data);
      if (response.data.success) {
        setUser(response.data.data.user);
        toast.success('Profile updated successfully');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Send phone OTP
  const sendPhoneOTP = useCallback(async (phone) => {
    try {
      const response = await api.post('/auth/verify-phone', { phone });
      if (response.data.success) {
        toast.success(response.data.message);
        return { success: true, mockOTP: response.data.mockOTP };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send OTP';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Verify phone OTP
  const verifyPhoneOTP = useCallback(async (otp) => {
    try {
      const response = await api.post('/auth/confirm-phone', { otp });
      if (response.data.success) {
        setUser(prev => ({ ...prev, phoneVerified: true }));
        toast.success('Phone verified successfully');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Add address
  const addAddress = useCallback(async (addressData) => {
    try {
      const response = await api.post('/auth/addresses', addressData);
      if (response.data.success) {
        setUser(prev => ({ ...prev, addresses: response.data.data.addresses }));
        toast.success('Address added successfully');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add address';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Update address
  const updateAddress = useCallback(async (addressId, addressData) => {
    try {
      const response = await api.put(`/auth/addresses/${addressId}`, addressData);
      if (response.data.success) {
        setUser(prev => ({ ...prev, addresses: response.data.data.addresses }));
        toast.success('Address updated successfully');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update address';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Delete address
  const deleteAddress = useCallback(async (addressId) => {
    try {
      const response = await api.delete(`/auth/addresses/${addressId}`);
      if (response.data.success) {
        setUser(prev => ({
          ...prev,
          addresses: prev.addresses.filter(a => a._id !== addressId)
        }));
        toast.success('Address deleted');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete address';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Set default address
  const setDefaultAddress = useCallback(async (addressId) => {
    try {
      const response = await api.put(`/auth/addresses/${addressId}/default`);
      if (response.data.success) {
        setUser(prev => ({ ...prev, addresses: response.data.data.addresses }));
        toast.success('Default address updated');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update default address';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated,
    isAdmin: user?.role === 'admin',
    loginWithGoogle,
    loginAsAdmin,
    logout,
    updateUser,
    updateProfile,
    sendPhoneOTP,
    verifyPhoneOTP,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
