import { useState } from 'react';
import { FiCreditCard, FiCheck, FiX, FiShield, FiSmartphone } from 'react-icons/fi';
import { FaGooglePay } from 'react-icons/fa';
import LoadingSpinner from '../common/LoadingSpinner';

const PAYMENT_METHODS = [
  { id: 'upi', name: 'UPI', icon: FiSmartphone, description: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', name: 'Card', icon: FiCreditCard, description: 'Credit/Debit Card' },
  { id: 'netbanking', name: 'Net Banking', icon: FiShield, description: 'All major banks' }
];

const MockPaymentModal = ({ isOpen, onClose, order, onPaymentSuccess }) => {
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [step, setStep] = useState('select'); // select, processing, success
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !order) return null;

  const handlePayment = async () => {
    setProcessing(true);
    setStep('processing');

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    setStep('success');
    setProcessing(false);

    // Wait a moment to show success, then complete
    await new Promise(resolve => setTimeout(resolve, 1500));
    onPaymentSuccess();
  };

  const amount = order.pricing?.total || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-ocean-600 to-ocean-800 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FaGooglePay className="w-8 h-8" />
              <span className="font-bold text-lg">Payment Gateway</span>
            </div>
            {step === 'select' && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="text-center">
            <p className="text-ocean-200 text-sm">Amount to Pay</p>
            <p className="text-3xl font-bold">₹{amount.toFixed(0)}</p>
            <p className="text-ocean-200 text-xs mt-1">Order #{order.orderNumber}</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'select' && (
            <>
              <h3 className="font-medium text-ocean-900 mb-4">Select Payment Method</h3>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      selectedMethod === method.id
                        ? 'border-ocean-500 bg-ocean-50'
                        : 'border-gray-200 hover:border-ocean-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={selectedMethod === method.id}
                      onChange={() => setSelectedMethod(method.id)}
                      className="sr-only"
                    />
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedMethod === method.id ? 'bg-ocean-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <method.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-ocean-900">{method.name}</p>
                      <p className="text-sm text-ocean-500">{method.description}</p>
                    </div>
                    {selectedMethod === method.id && (
                      <FiCheck className="w-5 h-5 text-ocean-600" />
                    )}
                  </label>
                ))}
              </div>

              {/* Demo Notice */}
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800 text-center">
                  <strong>Demo Mode:</strong> This is a simulated payment for testing purposes.
                  No actual charges will be made.
                </p>
              </div>

              <button
                onClick={handlePayment}
                className="w-full mt-6 btn-primary py-3 text-lg font-semibold"
              >
                Pay ₹{amount.toFixed(0)}
              </button>
            </>
          )}

          {step === 'processing' && (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
              <p className="mt-4 text-ocean-700 font-medium">Processing Payment...</p>
              <p className="text-sm text-ocean-500 mt-2">Please wait while we confirm your payment</p>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <FiCheck className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-green-700 mb-2">Payment Successful!</h3>
              <p className="text-ocean-600">
                Your payment of ₹{amount.toFixed(0)} has been received
              </p>
              <p className="text-sm text-ocean-500 mt-2">Redirecting to order confirmation...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <FiShield className="w-4 h-4" />
            <span>Secure Payment | 256-bit SSL Encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockPaymentModal;
