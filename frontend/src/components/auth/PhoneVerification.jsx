import { useState, useRef, useEffect } from 'react';
import { FiPhone, FiCheck, FiX } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const PhoneVerification = ({ onComplete, onSkip }) => {
  const { user, sendPhoneOTP, verifyPhoneOTP } = useAuth();
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phone, setPhone] = useState(user?.phone?.replace('+91', '') || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mockOTP, setMockOTP] = useState(null);
  const [countdown, setCountdown] = useState(0);

  const otpRefs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(value);
    setError('');
  };

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    setError('');

    const result = await sendPhoneOTP(`+91${phone}`);

    setLoading(false);

    if (result.success) {
      setStep('otp');
      setCountdown(30);
      if (result.mockOTP) {
        setMockOTP(result.mockOTP);
      }
    } else {
      setError(result.error || 'Failed to send OTP');
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits entered
    if (newOtp.every(digit => digit !== '') && newOtp.join('').length === 6) {
      handleVerifyOTP(newOtp.join(''));
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      handleVerifyOTP(pastedData);
    }
  };

  const handleVerifyOTP = async (otpValue = otp.join('')) => {
    if (otpValue.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    const result = await verifyPhoneOTP(otpValue);

    setLoading(false);

    if (result.success) {
      if (onComplete) onComplete();
    } else {
      setError(result.error || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    }
  };

  const handleResendOTP = () => {
    setOtp(['', '', '', '', '', '']);
    setMockOTP(null);
    handleSendOTP();
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-ocean-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiPhone className="w-8 h-8 text-ocean-600" />
        </div>
        <h2 className="text-xl font-bold text-ocean-900">
          {step === 'phone' ? 'Add Phone Number' : 'Verify OTP'}
        </h2>
        <p className="text-ocean-600 mt-2">
          {step === 'phone'
            ? 'Add your phone number for order updates and delivery coordination'
            : `Enter the OTP sent to +91 ${phone}`}
        </p>
      </div>

      {step === 'phone' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ocean-700 mb-1">
              Phone Number
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-4 py-2 bg-ocean-100 border border-r-0 border-ocean-200 rounded-l-lg text-ocean-700 font-medium">
                +91
              </span>
              <input
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="9876543210"
                className="flex-1 input-field rounded-l-none"
                maxLength={10}
              />
            </div>
          </div>

          {error && (
            <p className="text-coral-500 text-sm flex items-center gap-1">
              <FiX className="w-4 h-4" />
              {error}
            </p>
          )}

          <button
            onClick={handleSendOTP}
            disabled={loading || phone.length !== 10}
            className="w-full btn-primary"
          >
            {loading ? 'Sending...' : 'Send OTP'}
          </button>

          {onSkip && (
            <button
              onClick={onSkip}
              className="w-full text-ocean-600 hover:text-ocean-800 text-sm font-medium"
            >
              Skip for now
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Mock OTP Display (Development Only) */}
          {mockOTP && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <p className="text-sm text-yellow-700">
                <strong>Mock Mode:</strong> Your OTP is <span className="font-mono font-bold">{mockOTP}</span>
              </p>
            </div>
          )}

          {/* OTP Input */}
          <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (otpRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                className="w-12 h-12 text-center text-xl font-bold border-2 border-ocean-200
                         rounded-lg focus:border-ocean-500 focus:outline-none
                         transition-colors duration-200"
                maxLength={1}
              />
            ))}
          </div>

          {error && (
            <p className="text-coral-500 text-sm text-center flex items-center justify-center gap-1">
              <FiX className="w-4 h-4" />
              {error}
            </p>
          )}

          <button
            onClick={() => handleVerifyOTP()}
            disabled={loading || otp.some(d => !d)}
            className="w-full btn-primary"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>

          <div className="text-center">
            {countdown > 0 ? (
              <p className="text-ocean-600 text-sm">
                Resend OTP in {countdown}s
              </p>
            ) : (
              <button
                onClick={handleResendOTP}
                className="text-ocean-600 hover:text-ocean-800 text-sm font-medium"
              >
                Resend OTP
              </button>
            )}
          </div>

          <button
            onClick={() => setStep('phone')}
            className="w-full text-ocean-600 hover:text-ocean-800 text-sm font-medium"
          >
            Change phone number
          </button>
        </div>
      )}
    </div>
  );
};

export default PhoneVerification;
