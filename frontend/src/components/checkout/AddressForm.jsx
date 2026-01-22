import { useState } from 'react';
import { FiX } from 'react-icons/fi';

const MUMBAI_AREAS = [
  'Andheri East', 'Andheri West', 'Bandra East', 'Bandra West',
  'Borivali', 'Chembur', 'Churchgate', 'Colaba', 'Dadar',
  'Fort', 'Goregaon', 'Juhu', 'Kandivali', 'Khar', 'Kurla',
  'Lower Parel', 'Malad', 'Matunga', 'Mulund', 'Powai',
  'Santacruz', 'Versova', 'Vile Parle', 'Worli'
];

const AddressForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    label: initialData?.label || 'Home',
    fullName: initialData?.fullName || '',
    phone: initialData?.phone || '',
    addressLine1: initialData?.addressLine1 || '',
    addressLine2: initialData?.addressLine2 || '',
    landmark: initialData?.landmark || '',
    area: initialData?.area || '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: initialData?.pincode || '',
    isDefault: initialData?.isDefault || false
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Enter valid 10-digit phone number';
    }

    if (!formData.addressLine1.trim()) {
      newErrors.addressLine1 = 'Address is required';
    }

    if (!formData.area) {
      newErrors.area = 'Please select an area';
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Enter valid 6-digit pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        phone: formData.phone.startsWith('+91')
          ? formData.phone
          : `+91${formData.phone.replace(/\D/g, '')}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Label Selector */}
      <div className="flex gap-2">
        {['Home', 'Work', 'Other'].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, label }))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              formData.label === label
                ? 'bg-ocean-600 text-white'
                : 'bg-ocean-100 text-ocean-600 hover:bg-ocean-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Name & Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={`input-field ${errors.fullName ? 'border-coral-500' : ''}`}
            placeholder="Enter full name"
          />
          {errors.fullName && (
            <p className="text-coral-500 text-xs mt-1">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            Phone Number *
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 bg-ocean-100 border border-r-0 border-ocean-200 rounded-l-lg text-ocean-600 text-sm">
              +91
            </span>
            <input
              type="tel"
              name="phone"
              value={formData.phone.replace('+91', '')}
              onChange={handleChange}
              className={`input-field rounded-l-none ${errors.phone ? 'border-coral-500' : ''}`}
              placeholder="9876543210"
              maxLength={10}
            />
          </div>
          {errors.phone && (
            <p className="text-coral-500 text-xs mt-1">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Address Line 1 */}
      <div>
        <label className="block text-sm font-medium text-ocean-700 mb-1">
          Address Line 1 *
        </label>
        <input
          type="text"
          name="addressLine1"
          value={formData.addressLine1}
          onChange={handleChange}
          className={`input-field ${errors.addressLine1 ? 'border-coral-500' : ''}`}
          placeholder="House/Flat no., Building name"
        />
        {errors.addressLine1 && (
          <p className="text-coral-500 text-xs mt-1">{errors.addressLine1}</p>
        )}
      </div>

      {/* Address Line 2 */}
      <div>
        <label className="block text-sm font-medium text-ocean-700 mb-1">
          Address Line 2
        </label>
        <input
          type="text"
          name="addressLine2"
          value={formData.addressLine2}
          onChange={handleChange}
          className="input-field"
          placeholder="Street, Colony (optional)"
        />
      </div>

      {/* Landmark */}
      <div>
        <label className="block text-sm font-medium text-ocean-700 mb-1">
          Landmark
        </label>
        <input
          type="text"
          name="landmark"
          value={formData.landmark}
          onChange={handleChange}
          className="input-field"
          placeholder="Near landmark (optional)"
        />
      </div>

      {/* Area, Pincode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            Area *
          </label>
          <select
            name="area"
            value={formData.area}
            onChange={handleChange}
            className={`input-field ${errors.area ? 'border-coral-500' : ''}`}
          >
            <option value="">Select area</option>
            {MUMBAI_AREAS.map((area) => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
          {errors.area && (
            <p className="text-coral-500 text-xs mt-1">{errors.area}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            Pincode *
          </label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            className={`input-field ${errors.pincode ? 'border-coral-500' : ''}`}
            placeholder="400001"
            maxLength={6}
          />
          {errors.pincode && (
            <p className="text-coral-500 text-xs mt-1">{errors.pincode}</p>
          )}
        </div>
      </div>

      {/* City & State (readonly) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            City
          </label>
          <input
            type="text"
            value={formData.city}
            className="input-field bg-ocean-50"
            readOnly
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ocean-700 mb-1">
            State
          </label>
          <input
            type="text"
            value={formData.state}
            className="input-field bg-ocean-50"
            readOnly
          />
        </div>
      </div>

      {/* Set as default */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
          className="w-4 h-4 text-ocean-600 border-ocean-300 rounded focus:ring-ocean-500"
        />
        <span className="text-sm text-ocean-700">Set as default address</span>
      </label>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex-1"
        >
          {loading ? 'Saving...' : 'Save Address'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;
