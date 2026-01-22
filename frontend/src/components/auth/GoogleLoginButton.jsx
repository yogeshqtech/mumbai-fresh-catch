import { useGoogleLogin, GoogleLogin } from '@react-oauth/google';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../../context/AuthContext';

// Option 1: Custom styled button with popup
export const GoogleLoginButtonCustom = ({ onSuccess, onError, text = 'Continue with Google' }) => {
  const { loginWithGoogle } = useAuth();

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      // Note: This returns an access token, not the ID token
      // For ID token, use the GoogleLogin component
      try {
        const result = await loginWithGoogle(tokenResponse.credential);
        if (result.success && onSuccess) {
          onSuccess(result);
        }
      } catch (error) {
        console.error('Login error:', error);
        if (onError) onError(error);
      }
    },
    onError: (error) => {
      console.error('Google login error:', error);
      if (onError) onError(error);
    },
    flow: 'implicit'
  });

  return (
    <button
      onClick={() => login()}
      className="w-full flex items-center justify-center gap-3 px-4 py-3
                 bg-white border-2 border-ocean-200 rounded-lg
                 hover:bg-ocean-50 hover:border-ocean-300
                 transition-all duration-200 font-medium text-ocean-800"
    >
      <FcGoogle className="w-5 h-5" />
      {text}
    </button>
  );
};

// Option 2: Google's default styled button (recommended for better UX)
const GoogleLoginButton = ({ onSuccess, onError }) => {
  const { loginWithGoogle } = useAuth();

  const handleSuccess = async (credentialResponse) => {
    const result = await loginWithGoogle(credentialResponse.credential);
    if (result.success && onSuccess) {
      onSuccess(result);
    } else if (!result.success && onError) {
      onError(result.error);
    }
  };

  const handleError = () => {
    console.error('Google login failed');
    if (onError) onError('Google login failed');
  };

  return (
    <div className="w-full flex justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        useOneTap={false}
        theme="outline"
        size="large"
        text="continue_with"
        shape="rectangular"
        locale="en"
        width="300"
      />
    </div>
  );
};

export default GoogleLoginButton;
