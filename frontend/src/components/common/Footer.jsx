import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaFish, FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';
import { FiPhone, FiMail, FiMapPin } from 'react-icons/fi';
import { settingsAPI } from '../../services/api';

const Footer = () => {
  const location = useLocation();
  const [settings, setSettings] = useState({
    businessName: 'Mumbai Fresh Catch',
    phone: '+91 9876543210',
    email: 'contact@mumbaifreshcatch.com',
    address: 'Versova Fishing Village, Mumbai',
    operatingHours: ['6:00 AM - 8:00 PM'],
    socialLinks: {
      whatsapp: '',
      instagram: '',
      facebook: ''
    }
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.get();
        if (response.data.success) {
          setSettings(prev => ({ ...prev, ...response.data.data }));
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();
  }, []);

  // Hide footer on admin pages
  if (location.pathname.startsWith('/admin')) return null;

  // Format phone for display (add space after +91)
  const formatPhone = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.startsWith('+91') && cleaned.length === 13) {
      return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
    }
    return phone;
  };

  // Format phone for tel: link
  const phoneLink = settings.phone?.replace(/\s/g, '') || '';

  return (
    <footer className="bg-ocean-900 text-ocean-100">
      {/* Wave decoration */}
      <div className="h-16 bg-ocean-50 relative overflow-hidden">
        <svg
          className="absolute bottom-0 w-full"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          <path
            fill="#0c4a6e"
            d="M0,50 C150,100 350,0 500,50 C650,100 850,0 1000,50 C1150,100 1350,0 1440,50 L1440,100 L0,100 Z"
          />
        </svg>
      </div>

      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <FaFish className="w-8 h-8 text-ocean-400" />
              <span className="font-display font-bold text-xl text-white">
                {settings.businessName}
              </span>
            </Link>
            <p className="text-ocean-300 text-sm leading-relaxed">
              Fresh seafood caught daily from Mumbai's seas. From our boats to your doorstep,
              we deliver the freshest catch with care and quality.
            </p>
            <div className="flex gap-4 mt-4">
              {settings.socialLinks?.whatsapp && (
                <a href={settings.socialLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="text-ocean-400 hover:text-white transition-colors">
                  <FaWhatsapp className="w-6 h-6" />
                </a>
              )}
              {settings.socialLinks?.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-ocean-400 hover:text-white transition-colors">
                  <FaInstagram className="w-6 h-6" />
                </a>
              )}
              {settings.socialLinks?.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-ocean-400 hover:text-white transition-colors">
                  <FaFacebook className="w-6 h-6" />
                </a>
              )}
              {/* Show placeholder icons if no social links configured */}
              {!settings.socialLinks?.whatsapp && !settings.socialLinks?.instagram && !settings.socialLinks?.facebook && (
                <>
                  <span className="text-ocean-400 opacity-50"><FaWhatsapp className="w-6 h-6" /></span>
                  <span className="text-ocean-400 opacity-50"><FaInstagram className="w-6 h-6" /></span>
                  <span className="text-ocean-400 opacity-50"><FaFacebook className="w-6 h-6" /></span>
                </>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/category/fish" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Fresh Fish
                </Link>
              </li>
              <li>
                <Link to="/category/shellfish" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Shellfish
                </Link>
              </li>
              <li>
                <Link to="/category/crustaceans" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Crustaceans
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-bold text-white mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/orders" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/page/delivery-areas" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Delivery Areas
                </Link>
              </li>
              <li>
                <Link to="/page/return-policy" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link to="/page/faqs" className="text-ocean-300 hover:text-white transition-colors text-sm">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <FiMapPin className="w-5 h-5 text-ocean-400 flex-shrink-0 mt-0.5" />
                <span className="text-ocean-300 text-sm whitespace-pre-line">
                  {settings.address}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="w-5 h-5 text-ocean-400" />
                <a href={`tel:${phoneLink}`} className="text-ocean-300 hover:text-white text-sm">
                  {formatPhone(settings.phone)}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="w-5 h-5 text-ocean-400" />
                <a href={`mailto:${settings.email}`} className="text-ocean-300 hover:text-white text-sm">
                  {settings.email}
                </a>
              </li>
            </ul>

            <div className="mt-4 p-3 bg-ocean-800 rounded-lg">
              <p className="text-ocean-300 text-xs">
                <strong className="text-white">Delivery Hours:</strong><br />
                {Array.isArray(settings.operatingHours)
                  ? settings.operatingHours.map((hours, index) => (
                      <span key={index}>
                        {hours}
                        {index < settings.operatingHours.length - 1 && <br />}
                      </span>
                    ))
                  : settings.operatingHours}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-ocean-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-ocean-400 text-sm">
              © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link to="/page/privacy-policy" className="text-ocean-400 hover:text-white text-sm">
                Privacy Policy
              </Link>
              <Link to="/page/terms-of-service" className="text-ocean-400 hover:text-white text-sm">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
