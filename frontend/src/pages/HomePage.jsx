import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiShield, FiClock, FiAward } from 'react-icons/fi';
import { FaFish, FaShrimp } from 'react-icons/fa6';
import { GiCrab, GiSquid } from 'react-icons/gi';
import ProductCard from '../components/products/ProductCard';
import { ProductGridSkeleton } from '../components/common/LoadingSpinner';
import { productAPI, categoryAPI } from '../services/api';
import { useSettings } from '../context/SettingsContext';

const HomePage = () => {
  const { settings, getFreeDeliveryMessage } = useSettings();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productAPI.getFeatured(),
          categoryAPI.getAll()
        ]);

        setFeaturedProducts(productsRes.data.data.products);
        setCategories(categoriesRes.data.data.categories);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const categoryIcons = {
    fish: FaFish,
    shellfish: FaShrimp,
    crustaceans: GiCrab,
    mollusks: GiSquid
  };

  const features = [
    {
      icon: FiTruck,
      title: 'Same Day Delivery',
      description: 'Fresh catch delivered to your doorstep within hours'
    },
    {
      icon: FiShield,
      title: 'Quality Assured',
      description: 'Handpicked seafood from trusted local fishermen'
    },
    {
      icon: FiClock,
      title: 'Daily Fresh Catch',
      description: 'Caught fresh every morning from Mumbai waters'
    },
    {
      icon: FiAward,
      title: 'Best Prices',
      description: 'Direct from boats, no middlemen markup'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-ocean text-white py-16 lg:py-24 overflow-hidden">
        {/* Wave decoration */}
        <div className="absolute inset-0 opacity-10">
          <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 200" preserveAspectRatio="none">
            <path fill="white" d="M0,100 C150,150 350,50 500,100 C650,150 850,50 1000,100 C1150,150 1350,50 1440,100 L1440,200 L0,200 Z" />
          </svg>
        </div>

        <div className="container-custom relative">
          <div className="max-w-2xl">
            <h1 className="text-4xl lg:text-6xl font-display font-bold mb-6">
              Fresh Seafood from Mumbai's Seas
            </h1>
            <p className="text-lg lg:text-xl text-ocean-100 mb-8">
              From our fishing trawlers to your table. Experience the freshest Bombay Duck,
              Pomfret, Prawns, and more, delivered daily to your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/products" className="btn-primary bg-white text-ocean-700 hover:bg-ocean-50 text-center">
                Shop Now
              </Link>
              <Link to="/category/fish" className="font-semibold py-2 px-4 rounded-lg border-2 border-white text-white hover:bg-white/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-ocean-700 text-center">
                Browse Categories
              </Link>
            </div>
          </div>
        </div>

        {/* Floating fish animation */}
        <div className="hidden lg:block absolute right-10 top-1/2 -translate-y-1/2">
          <FaFish className="w-48 h-48 text-white/20 animate-float" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-xl hover:bg-ocean-50 transition-colors"
              >
                <feature.icon className="w-10 h-10 text-ocean-500 mx-auto mb-4" />
                <h3 className="font-bold text-ocean-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-ocean-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section bg-ocean-50">
        <div className="container-custom">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-ocean-900 mb-4">
              Shop by Category
            </h2>
            <p className="text-ocean-600 max-w-2xl mx-auto">
              Explore our wide selection of fresh seafood caught daily from Mumbai's waters
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category) => {
              const IconComponent = categoryIcons[category.slug] || FaFish;
              return (
                <Link
                  key={category._id}
                  to={`/category/${category.slug}`}
                  className="card p-6 text-center group hover:bg-ocean-600 transition-all duration-300"
                >
                  <div className="w-16 h-16 bg-ocean-100 group-hover:bg-white/20 rounded-full
                                flex items-center justify-center mx-auto mb-4 transition-colors">
                    <IconComponent className="w-8 h-8 text-ocean-600 group-hover:text-white" />
                  </div>
                  <h3 className="font-bold text-ocean-900 group-hover:text-white mb-1">
                    {category.name}
                  </h3>
                  <p className="text-sm text-ocean-500 group-hover:text-ocean-100">
                    {category.productCount} items
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="section">
        <div className="container-custom">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-ocean-900 mb-2">
                Today's Fresh Catch
              </h2>
              <p className="text-ocean-600">
                Handpicked selection of our freshest seafood
              </p>
            </div>
            <Link
              to="/products"
              className="btn-secondary hidden sm:inline-flex"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to="/products" className="btn-primary">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-ocean-800 text-white">
        <div className="container-custom text-center">
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-4">
            Order Fresh Seafood Today!
          </h2>
          <p className="text-ocean-200 max-w-xl mx-auto mb-8">
            {settings.heroText} {getFreeDeliveryMessage()}
          </p>
          <Link to="/products" className="btn-primary bg-white text-ocean-700 hover:bg-ocean-50">
            Start Shopping
          </Link>
        </div>
      </section>

      {/* Mumbai Areas Section */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold text-ocean-900 mb-4">
              We Deliver Across Mumbai
            </h2>
            <p className="text-ocean-600">
              Currently serving these areas in Mumbai
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {[
              'Andheri', 'Bandra', 'Juhu', 'Versova', 'Santacruz',
              'Khar', 'Vile Parle', 'Goregaon', 'Malad', 'Kandivali',
              'Borivali', 'Churchgate', 'Marine Lines', 'Colaba', 'Fort'
            ].map((area) => (
              <span
                key={area}
                className="px-4 py-2 bg-ocean-50 text-ocean-700 rounded-full text-sm"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
