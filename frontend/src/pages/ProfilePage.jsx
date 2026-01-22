import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiUser, FiPhone, FiMapPin, FiEdit2, FiTrash2, FiPlus, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import PhoneVerification from '../components/auth/PhoneVerification';
import AddressForm from '../components/checkout/AddressForm';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const [searchParams] = useSearchParams();
  const {
    user, updateProfile, addAddress, updateAddress, deleteAddress, setDefaultAddress
  } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone?.replace('+91', '') || ''
  });

  // Show phone prompt from URL param
  useEffect(() => {
    if (searchParams.get('addPhone') === 'true' && !user?.phone) {
      setShowPhoneVerification(true);
    }
  }, [searchParams, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile({
      name: profileData.name,
      phone: profileData.phone ? `+91${profileData.phone.replace(/\D/g, '')}` : undefined
    });

    if (result.success) {
      setIsEditingProfile(false);
      if (profileData.phone && !user?.phoneVerified) {
        toast.success('Profile updated! Please verify your phone number.');
        setShowPhoneVerification(true);
      }
    }
  };

  const handleAddAddress = async (addressData) => {
    const result = await addAddress(addressData);
    if (result.success) {
      setShowAddressForm(false);
    }
    return result;
  };

  const handleEditAddress = (address) => {
    setEditingAddressId(address._id);
    setShowAddressForm(true);
  };

  const handleUpdateAddress = async (addressData) => {
    const result = await updateAddress(editingAddressId, addressData);
    if (result.success) {
      setShowAddressForm(false);
      setEditingAddressId(null);
    }
    return result;
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      await deleteAddress(addressId);
    }
  };

  const handleSetDefault = async (addressId) => {
    await setDefaultAddress(addressId);
  };

  const editingAddress = editingAddressId
    ? user?.addresses?.find(a => a._id === editingAddressId)
    : null;

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            {user?.profilePicture && (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-16 h-16 rounded-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            )}
            <div className={`w-16 h-16 bg-ocean-200 rounded-full items-center justify-center ${user?.profilePicture ? 'hidden' : 'flex'}`}>
              <FiUser className="w-8 h-8 text-ocean-500" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-ocean-900">
              {user?.name}
            </h1>
            <p className="text-ocean-600">{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-ocean-200">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-3 font-medium transition-colors relative ${
              activeTab === 'profile'
                ? 'text-ocean-900'
                : 'text-ocean-500 hover:text-ocean-700'
            }`}
          >
            Profile
            {activeTab === 'profile' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-ocean-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`px-4 py-3 font-medium transition-colors relative ${
              activeTab === 'addresses'
                ? 'text-ocean-900'
                : 'text-ocean-500 hover:text-ocean-700'
            }`}
          >
            Addresses
            {activeTab === 'addresses' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-ocean-600" />
            )}
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Profile Info Card */}
            <div className="card p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="font-bold text-lg text-ocean-900">Personal Information</h2>
                {!isEditingProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="text-ocean-600 hover:text-ocean-800 text-sm font-medium flex items-center gap-1"
                  >
                    <FiEdit2 className="w-4 h-4" />
                    Edit
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData(p => ({ ...p, name: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={user?.email}
                      className="input-field bg-ocean-50"
                      disabled
                    />
                    <p className="text-xs text-ocean-500 mt-1">Email cannot be changed</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-ocean-500">Name</p>
                    <p className="text-ocean-900">{user?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-ocean-500">Email</p>
                    <p className="text-ocean-900">{user?.email}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Phone Verification Card */}
            <div className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-bold text-lg text-ocean-900 flex items-center gap-2">
                  <FiPhone className="w-5 h-5" />
                  Phone Number
                </h2>
              </div>

              {showPhoneVerification ? (
                <PhoneVerification
                  onComplete={() => {
                    setShowPhoneVerification(false);
                    toast.success('Phone verified successfully!');
                  }}
                  onSkip={() => setShowPhoneVerification(false)}
                />
              ) : user?.phone ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-ocean-900">{user.phone}</p>
                    <span className={`text-sm ${user.phoneVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                      {user.phoneVerified ? 'Verified' : 'Not verified'}
                    </span>
                  </div>
                  {!user.phoneVerified && (
                    <button
                      onClick={() => setShowPhoneVerification(true)}
                      className="btn-secondary text-sm"
                    >
                      Verify
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-ocean-600 mb-4">
                    Add your phone number for delivery updates
                  </p>
                  <button
                    onClick={() => setShowPhoneVerification(true)}
                    className="btn-primary"
                  >
                    Add Phone Number
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg text-ocean-900 flex items-center gap-2">
                <FiMapPin className="w-5 h-5" />
                Saved Addresses
              </h2>
              {!showAddressForm && (
                <button
                  onClick={() => {
                    setEditingAddressId(null);
                    setShowAddressForm(true);
                  }}
                  className="btn-primary text-sm flex items-center gap-1"
                >
                  <FiPlus className="w-4 h-4" />
                  Add New
                </button>
              )}
            </div>

            {showAddressForm ? (
              <div className="card p-6">
                <h3 className="font-bold text-ocean-900 mb-4">
                  {editingAddressId ? 'Edit Address' : 'Add New Address'}
                </h3>
                <AddressForm
                  initialData={editingAddress}
                  onSubmit={editingAddressId ? handleUpdateAddress : handleAddAddress}
                  onCancel={() => {
                    setShowAddressForm(false);
                    setEditingAddressId(null);
                  }}
                />
              </div>
            ) : user?.addresses?.length > 0 ? (
              <div className="space-y-4">
                {user.addresses.map((address) => (
                  <div key={address._id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-ocean-900">{address.fullName}</span>
                          <span className="badge badge-info">{address.label}</span>
                          {address.isDefault && (
                            <span className="badge badge-success">Default</span>
                          )}
                        </div>
                        <p className="text-sm text-ocean-600">
                          {address.addressLine1}
                          {address.addressLine2 && `, ${address.addressLine2}`}
                        </p>
                        <p className="text-sm text-ocean-600">
                          {address.area}, {address.city} - {address.pincode}
                        </p>
                        <p className="text-sm text-ocean-500 mt-1">
                          Phone: {address.phone}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditAddress(address)}
                          className="p-2 text-ocean-500 hover:text-ocean-700"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(address._id)}
                          className="p-2 text-coral-500 hover:text-coral-700"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address._id)}
                        className="mt-3 text-sm text-ocean-600 hover:text-ocean-800 flex items-center gap-1"
                      >
                        <FiCheck className="w-4 h-4" />
                        Set as default
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <FiMapPin className="w-12 h-12 text-ocean-300 mx-auto mb-4" />
                <p className="text-ocean-600 mb-4">No saved addresses yet</p>
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="btn-primary"
                >
                  Add Address
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
