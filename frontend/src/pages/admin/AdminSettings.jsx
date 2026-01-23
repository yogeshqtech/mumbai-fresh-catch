import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSave, FiRefreshCw } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    freeDeliveryThreshold: 500,
    deliveryCharge: 40,
    packagingCharge: 20,
    businessName: '',
    tagline: '',
    heroText: '',
    phone: '',
    email: '',
    address: '',
    minOrderAmount: 0,
    operatingHours: '',
    socialLinks: {
      whatsapp: '',
      instagram: '',
      facebook: '',
      twitter: ''
    }
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getSettings();
      if (response.data.success) {
        const data = response.data.data;
        // Convert operatingHours array to newline-separated string for textarea
        if (Array.isArray(data.operatingHours)) {
          data.operatingHours = data.operatingHours.join('\n');
        }
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [name]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Prepare settings for submission
      const settingsToSave = {
        ...settings,
        // Convert operatingHours from newline-separated string to array
        operatingHours: settings.operatingHours
          .split('\n')
          .map(line => line.trim())
          .filter(line => line !== '')
      };

      const response = await adminAPI.updateSettings(settingsToSave);
      if (response.data.success) {
        toast.success('Settings saved successfully');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ocean-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Header */}
      <header className="bg-ocean-900 text-white">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFish className="w-8 h-8 text-ocean-400" />
              <h1 className="text-xl font-bold">Store Settings</h1>
            </div>
            <button onClick={logout} className="text-sm text-ocean-300 hover:text-white">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm overflow-x-auto">
        <div className="container-custom">
          <div className="flex gap-1 min-w-max">
            <Link to="/admin" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Dashboard
            </Link>
            <Link to="/admin/products" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Products
            </Link>
            <Link to="/admin/orders" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Orders
            </Link>
            <Link to="/admin/customers" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Customers
            </Link>
            <Link to="/admin/pages" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Pages
            </Link>
            <Link to="/admin/settings" className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600">
              Settings
            </Link>
          </div>
        </div>
      </nav>

      <main className="container-custom py-6">
        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Delivery Settings */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-ocean-900 mb-4">Delivery Settings</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Free Delivery Threshold (₹)
                  </label>
                  <input
                    type="number"
                    name="freeDeliveryThreshold"
                    value={settings.freeDeliveryThreshold}
                    onChange={handleChange}
                    className="input-field"
                    min="0"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Orders above this amount get free delivery
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    name="deliveryCharge"
                    value={settings.deliveryCharge}
                    onChange={handleChange}
                    className="input-field"
                    min="0"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Charged when order is below free delivery threshold
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Packaging Charge (₹)
                  </label>
                  <input
                    type="number"
                    name="packagingCharge"
                    value={settings.packagingCharge}
                    onChange={handleChange}
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Minimum Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    name="minOrderAmount"
                    value={settings.minOrderAmount}
                    onChange={handleChange}
                    className="input-field"
                    min="0"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Set to 0 for no minimum order requirement
                  </p>
                </div>
              </div>
            </div>

            {/* Business Info */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-ocean-900 mb-4">Business Information</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    name="businessName"
                    value={settings.businessName}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    name="tagline"
                    value={settings.tagline}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Hero Text (Homepage)
                  </label>
                  <textarea
                    name="heroText"
                    value={settings.heroText}
                    onChange={handleChange}
                    className="input-field"
                    rows={2}
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Displayed on homepage before the free delivery message
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Operating Hours
                  </label>
                  <textarea
                    name="operatingHours"
                    value={settings.operatingHours}
                    onChange={handleChange}
                    className="input-field"
                    rows={3}
                    placeholder="e.g., Mon-Fri: 6:00 AM - 8:00 PM&#10;Saturday: 7:00 AM - 6:00 PM&#10;Sunday: Closed"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Enter each time slot on a new line
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-ocean-900 mb-4">Contact Information</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={settings.phone}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="+91 9876543210"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={settings.address}
                    onChange={handleChange}
                    className="input-field"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-ocean-900 mb-4">Social Media Links</h2>
              <p className="text-sm text-ocean-600 mb-4">
                Add your social media links to display in the footer
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    WhatsApp Link
                  </label>
                  <input
                    type="url"
                    name="whatsapp"
                    value={settings.socialLinks?.whatsapp || ''}
                    onChange={handleSocialChange}
                    className="input-field"
                    placeholder="https://wa.me/919876543210"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Format: https://wa.me/919876543210
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Instagram Link
                  </label>
                  <input
                    type="url"
                    name="instagram"
                    value={settings.socialLinks?.instagram || ''}
                    onChange={handleSocialChange}
                    className="input-field"
                    placeholder="https://instagram.com/yourbusiness"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Facebook Link
                  </label>
                  <input
                    type="url"
                    name="facebook"
                    value={settings.socialLinks?.facebook || ''}
                    onChange={handleSocialChange}
                    className="input-field"
                    placeholder="https://facebook.com/yourbusiness"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Twitter/X Link
                  </label>
                  <input
                    type="url"
                    name="twitter"
                    value={settings.socialLinks?.twitter || ''}
                    onChange={handleSocialChange}
                    className="input-field"
                    placeholder="https://twitter.com/yourbusiness"
                  />
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="card p-6 bg-ocean-800 text-white">
              <h2 className="text-lg font-bold mb-4">Preview</h2>
              <div className="text-center p-4 bg-ocean-700 rounded-lg">
                <p className="text-ocean-200 text-sm">
                  {settings.heroText} Free delivery on orders above ₹{settings.freeDeliveryThreshold}.
                </p>
              </div>
              <div className="mt-4 p-3 bg-yellow-100 rounded-lg text-center">
                <p className="text-yellow-800 text-sm">
                  Add <strong>₹{settings.freeDeliveryThreshold}</strong> for FREE delivery!
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="mt-6 flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2"
            >
              <FiSave className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
            <button
              type="button"
              onClick={fetchSettings}
              disabled={saving}
              className="btn-secondary flex items-center gap-2"
            >
              <FiRefreshCw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AdminSettings;
