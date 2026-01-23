import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { settingsAPI } from '../services/api';

const SettingsContext = createContext(null);

// Default settings (used while loading or on error)
const defaultSettings = {
  freeDeliveryThreshold: 500,
  deliveryCharge: 40,
  packagingCharge: 20,
  businessName: 'Mumbai Fresh Catch',
  tagline: "Fresh daily catch from Mumbai's seas",
  heroText: 'Get the freshest catch delivered to your doorstep.',
  phone: '+91 9876543210',
  email: 'contact@mumbaifreshcatch.com',
  address: 'Versova Fishing Village, Mumbai',
  minOrderAmount: 0,
  operatingHours: ['6:00 AM - 8:00 PM'],
  socialLinks: {
    facebook: '',
    instagram: '',
    twitter: '',
    whatsapp: ''
  }
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await settingsAPI.get();
      if (response.data.success) {
        setSettings(response.data.data);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError('Failed to load settings');
      // Keep using default settings on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Helper to format free delivery message
  const getFreeDeliveryMessage = () => {
    return `Free delivery on orders above ₹${settings.freeDeliveryThreshold}.`;
  };

  // Helper to calculate remaining for free delivery
  const getRemainingForFreeDelivery = (subtotal) => {
    const remaining = settings.freeDeliveryThreshold - subtotal;
    return remaining > 0 ? remaining : 0;
  };

  // Helper to check if order qualifies for free delivery
  const qualifiesForFreeDelivery = (subtotal) => {
    return subtotal >= settings.freeDeliveryThreshold;
  };

  const value = {
    settings,
    loading,
    error,
    refetch: fetchSettings,
    getFreeDeliveryMessage,
    getRemainingForFreeDelivery,
    qualifiesForFreeDelivery
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;
