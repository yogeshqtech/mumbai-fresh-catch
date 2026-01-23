import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiPlus, FiCheck, FiInfo } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CartSummary from '../components/cart/CartSummary';
import AddressForm from '../components/checkout/AddressForm';
import MockPaymentModal from '../components/checkout/MockPaymentModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';

// Get base URL for images (remove /api suffix)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const IMAGE_BASE_URL = API_URL.replace(/\/api$/, '');

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user, addAddress } = useAuth();
  const { items, summary, clearCart } = useCart();

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [showMockPayment, setShowMockPayment] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);

  // Set default address
  useEffect(() => {
    if (user?.addresses?.length > 0) {
      const defaultAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setSelectedAddressId(defaultAddr._id);
    }
  }, [user]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items, navigate]);

  const handleAddAddress = async (addressData) => {
    const result = await addAddress(addressData);
    if (result.success) {
      setShowAddressForm(false);
      // Select the newly added address
      if (user.addresses.length === 0) {
        setSelectedAddressId(addressData._id);
      }
    }
    return result;
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleMockPaymentSuccess = async () => {
    try {
      // Get mock payment credentials from backend
      const mockPaymentResponse = await orderAPI.processMockPayment(currentOrder._id);

      if (!mockPaymentResponse.data.success) {
        throw new Error('Failed to process mock payment');
      }

      const mockPayment = mockPaymentResponse.data.data;

      // Verify the mock payment
      const verifyResponse = await orderAPI.verifyPayment(currentOrder._id, {
        razorpay_order_id: mockPayment.razorpay_order_id,
        razorpay_payment_id: mockPayment.razorpay_payment_id,
        razorpay_signature: mockPayment.razorpay_signature
      });

      if (verifyResponse.data.success) {
        // Clear frontend cart
        clearCart();
        toast.success('Payment successful!');
        setShowMockPayment(false);
        navigate(`/order-success/${currentOrder._id}`);
      } else {
        throw new Error('Payment verification failed');
      }
    } catch (error) {
      console.error('Mock payment error:', error);
      toast.error('Payment processing failed. Please try again.');
      setShowMockPayment(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedAddressId) {
      toast.error('Please select a delivery address');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderResponse = await orderAPI.create({
        addressId: selectedAddressId,
        paymentMethod: 'razorpay',
        specialInstructions
      });

      if (!orderResponse.data.success) {
        throw new Error(orderResponse.data.message);
      }

      const { order, razorpayOrder, mockMode } = orderResponse.data.data;

      // If in mock mode, show mock payment modal
      if (mockMode) {
        setCurrentOrder(order);
        setShowMockPayment(true);
        setLoading(false);
        return;
      }

      // Load Razorpay for real payment
      const loaded = await loadRazorpay();
      if (!loaded) {
        throw new Error('Failed to load payment gateway');
      }

      // Initialize Razorpay
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Mumbai Fresh Catch',
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            // Verify payment
            const verifyResponse = await orderAPI.verifyPayment(order._id, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyResponse.data.success) {
              // Clear frontend cart
              clearCart();
              toast.success('Payment successful!');
              navigate(`/order-success/${order._id}`);
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone?.replace('+91', '') || ''
        },
        theme: {
          color: '#0284c7'
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-ocean-900 mb-6">
          Checkout
        </h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Address & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-ocean-900 flex items-center gap-2">
                  <FiMapPin className="w-5 h-5 text-ocean-500" />
                  Delivery Address
                </h2>
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="text-sm text-ocean-600 hover:text-ocean-800 font-medium flex items-center gap-1"
                >
                  <FiPlus className="w-4 h-4" />
                  Add New
                </button>
              </div>

              {showAddressForm ? (
                <AddressForm
                  onSubmit={handleAddAddress}
                  onCancel={() => setShowAddressForm(false)}
                />
              ) : user?.addresses?.length > 0 ? (
                <div className="space-y-3">
                  {user.addresses.map((address) => (
                    <label
                      key={address._id}
                      className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        selectedAddressId === address._id
                          ? 'border-ocean-500 bg-ocean-50'
                          : 'border-ocean-200 hover:border-ocean-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="address"
                          value={address._id}
                          checked={selectedAddressId === address._id}
                          onChange={() => setSelectedAddressId(address._id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-ocean-900">
                              {address.fullName}
                            </span>
                            {address.isDefault && (
                              <span className="badge-info">Default</span>
                            )}
                          </div>
                          <p className="text-sm text-ocean-600 mt-1">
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
                        {selectedAddressId === address._id && (
                          <FiCheck className="w-5 h-5 text-ocean-600" />
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-ocean-600 mb-4">No saved addresses</p>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="btn-primary"
                  >
                    Add Address
                  </button>
                </div>
              )}
            </div>

            {/* Special Instructions */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-ocean-900 mb-4">
                Special Instructions (Optional)
              </h2>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any specific instructions for delivery or preparation..."
                rows={3}
                className="input-field resize-none"
                maxLength={500}
              />
              <p className="text-xs text-ocean-500 mt-1">
                {specialInstructions.length}/500 characters
              </p>
            </div>

            {/* Order Items Preview */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-ocean-900 mb-4">
                Order Items ({items.length})
              </h2>
              <div className="divide-y divide-ocean-100">
                {items.map((item) => {
                  const processing = item.processing || {};
                  const hasProcessing = processing.cleaning || processing.peeling || processing.cutting || processing.deveining;
                  const processingLabels = [];
                  if (processing.cleaning) processingLabels.push('Cleaning');
                  if (processing.peeling) processingLabels.push('Peeling');
                  if (processing.cutting) processingLabels.push('Cutting');
                  if (processing.deveining) processingLabels.push('Deveining');

                  return (
                    <div key={item._id} className="py-3 flex items-center gap-2 sm:gap-4">
                      <img
                        src={item.product.images?.[0] ? `${IMAGE_BASE_URL}${item.product.images[0]}` : (item.product.image ? `${IMAGE_BASE_URL}${item.product.image}` : '/placeholder-fish.png')}
                        alt={item.product.name}
                        className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ocean-900">{item.product.name}</p>
                        <p className="text-sm text-ocean-500">
                          {item.quantity} {item.unit} × ₹{item.product.price}
                        </p>
                        {hasProcessing && (
                          <p className="text-xs text-ocean-600 mt-1">
                            + {processingLabels.join(', ')}
                          </p>
                        )}
                      </div>
                      <p className="font-bold text-ocean-700">
                        ₹{(item.product.price * item.quantity).toFixed(0)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Weight reduction notice for processed items */}
              {items.some(item => item.processing?.cleaning || item.processing?.peeling || item.processing?.deveining) && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800 flex items-start gap-2">
                    <FiInfo className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>About processed items:</strong> After cleaning and processing, the final weight will be reduced by approximately 30-40% as shells, heads, and waste are removed. The price is based on the raw weight, and you'll receive the cleaned, ready-to-cook portion.
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="font-bold text-lg text-ocean-900 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-ocean-700">
                  <span>Subtotal</span>
                  <span>₹{summary.subtotal.toFixed(0)}</span>
                </div>
                {summary.processingCharge > 0 && (
                  <div className="flex justify-between text-ocean-700">
                    <span>Processing (cleaning/peeling)</span>
                    <span>₹{summary.processingCharge.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ocean-700">
                  <span>Delivery</span>
                  <span className={summary.deliveryCharge === 0 ? 'text-green-600' : ''}>
                    {summary.deliveryCharge === 0 ? 'FREE' : `₹${summary.deliveryCharge}`}
                  </span>
                </div>
                <div className="flex justify-between text-ocean-700">
                  <span>Packaging</span>
                  <span>₹{summary.packagingCharge}</span>
                </div>
                <hr className="border-ocean-200" />
                <div className="flex justify-between text-xl font-bold text-ocean-900">
                  <span>Total</span>
                  <span>₹{summary.total.toFixed(0)}</span>
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading || !selectedAddressId}
                className="btn-primary w-full py-3 text-lg disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    Processing...
                  </span>
                ) : (
                  `Pay ₹${summary.total.toFixed(0)}`
                )}
              </button>

              <p className="text-xs text-ocean-500 text-center mt-4">
                By placing this order, you agree to our Terms of Service
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mock Payment Modal */}
      <MockPaymentModal
        isOpen={showMockPayment}
        onClose={() => setShowMockPayment(false)}
        order={currentOrder}
        onPaymentSuccess={handleMockPaymentSuccess}
      />
    </div>
  );
};

export default CheckoutPage;
