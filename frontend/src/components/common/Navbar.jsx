import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiShoppingCart, FiUser, FiSearch, FiLogOut, FiPackage } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import GoogleLoginButton from '../auth/GoogleLoginButton';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setShowLoginModal(false);
    setShowUserMenu(false);
  }, [location]);

  // Check for login prompt from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('login') === 'required') {
      setShowLoginModal(true);
    }
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { to: '/products', label: 'Shop' },
    { to: '/category/fish', label: 'Fish' },
    { to: '/category/shellfish', label: 'Shellfish' },
    { to: '/category/crustaceans', label: 'Crustaceans' },
  ];

  const isAdmin = location.pathname.startsWith('/admin');
  if (isAdmin) return null; // Hide navbar on admin pages

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-md' : 'bg-white/90 backdrop-blur-sm'
      }`}>
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <FaFish className="w-8 h-8 text-ocean-600" />
              <span className="font-display font-bold text-xl text-ocean-800">
                Mumbai Fresh Catch
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`nav-link ${location.pathname === link.to ? 'active text-ocean-900' : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden lg:flex items-center">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fish..."
                  className="w-48 xl:w-64 pl-4 pr-10 py-2 bg-ocean-50 border border-ocean-200 rounded-full
                           focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent
                           text-sm placeholder:text-ocean-400"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ocean-500 hover:text-ocean-700"
                >
                  <FiSearch className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 text-ocean-700 hover:text-ocean-900 transition-colors"
              >
                <FiShoppingCart className="w-6 h-6" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-coral-500 text-white text-xs
                                   font-bold rounded-full flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-2 text-ocean-700 hover:text-ocean-900"
                  >
                    {user?.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                    ) : null}
                    <FiUser className={`w-6 h-6 ${user?.profilePicture ? 'hidden' : ''}`} />
                    <span className="hidden md:inline text-sm font-medium">
                      {user?.name?.split(' ')[0]}
                    </span>
                  </button>

                  {/* Dropdown */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-ocean-100 py-2">
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
                      >
                        <FiUser className="w-4 h-4" />
                        My Profile
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
                      >
                        <FiPackage className="w-4 h-4" />
                        My Orders
                      </Link>
                      <hr className="my-2 border-ocean-100" />
                      <button
                        onClick={logout}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-coral-600 hover:bg-coral-50 w-full"
                      >
                        <FiLogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="btn-primary text-sm"
                >
                  Login
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-ocean-700"
              >
                {isMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-t border-ocean-100">
            <div className="container-custom py-4">
              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search fish..."
                    className="w-full pl-4 pr-10 py-3 bg-ocean-50 border border-ocean-200 rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-ocean-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ocean-500"
                  >
                    <FiSearch className="w-5 h-5" />
                  </button>
                </div>
              </form>

              {/* Mobile Nav Links */}
              <div className="space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block px-4 py-3 rounded-lg font-medium transition-colors ${
                      location.pathname === link.to
                        ? 'bg-ocean-100 text-ocean-900'
                        : 'text-ocean-700 hover:bg-ocean-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-16 lg:h-20" />

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-ocean-400 hover:text-ocean-600"
            >
              <FiX className="w-6 h-6" />
            </button>

            <div className="text-center mb-6">
              <FaFish className="w-12 h-12 text-ocean-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-ocean-900">Welcome!</h2>
              <p className="text-ocean-600 mt-2">
                Sign in to order fresh seafood
              </p>
            </div>

            <GoogleLoginButton
              onSuccess={() => setShowLoginModal(false)}
            />

            <p className="text-xs text-ocean-500 text-center mt-4">
              By signing in, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
