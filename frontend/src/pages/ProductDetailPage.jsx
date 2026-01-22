import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiShare2, FiChevronRight } from 'react-icons/fi';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import QuantitySelector from '../components/cart/QuantitySelector';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart, loading: cartLoading } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(0.5);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await productAPI.getById(slug);
        if (response.data.success) {
          const { product, relatedProducts } = response.data.data;
          setProduct(product);
          setRelatedProducts(relatedProducts);
          setQuantity(product.minQuantity || 0.5);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    const result = await addToCart(product._id, quantity);
    if (result.success) {
      toast.success(`${product.name} added to cart!`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading product..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-ocean-900 mb-4">Product not found</h2>
          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const getImageUrl = (img) => {
    if (!img) return '/placeholder-fish.png';
    // In production, use relative path. In development, use localhost
    const baseUrl = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '');
    return img.startsWith('http') ? img : `${baseUrl}${img}`;
  };

  // Get all images (use images array or fall back to single image)
  const allImages = product.images && product.images.length > 0
    ? product.images
    : (product.image ? [product.image] : []);

  const currentImageUrl = allImages.length > 0
    ? getImageUrl(allImages[selectedImage])
    : '/placeholder-fish.png';

  const isOutOfStock = !product.isAvailable || product.stock === 0;
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-ocean-600 mb-6">
          <Link to="/" className="hover:text-ocean-800">Home</Link>
          <FiChevronRight className="w-4 h-4" />
          <Link to="/products" className="hover:text-ocean-800">Products</Link>
          {product.category && (
            <>
              <FiChevronRight className="w-4 h-4" />
              <Link to={`/category/${product.category.slug}`} className="hover:text-ocean-800">
                {product.category.name}
              </Link>
            </>
          )}
          <FiChevronRight className="w-4 h-4" />
          <span className="text-ocean-900">{product.name}</span>
        </nav>

        {/* Product Section */}
        <div className="card overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image Section */}
            <div className="relative bg-white p-6">
              {/* Main Image */}
              <div className="relative">
                <img
                  src={currentImageUrl}
                  alt={product.name}
                  className="w-full aspect-square object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%230c4a6e' width='500' height='500'/%3E%3Cpath d='M250 150c-50 0-100 35-125 85 25 50 75 85 125 85s100-35 125-85c-25-50-75-85-125-85zm0 135c-28 0-50-22-50-50s22-50 50-50 50 22 50 50-22 50-50 50z' fill='%2338bdf8'/%3E%3Ctext x='250' y='380' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='24'%3ENo Image%3C/text%3E%3C/svg%3E";
                  }}
                />

                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-2">
                  {discountPercent > 0 && (
                    <span className="badge-danger text-sm">
                      -{discountPercent}% OFF
                    </span>
                  )}
                  {product.isFeatured && (
                    <span className="badge-info text-sm">Featured</span>
                  )}
                </div>

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-ocean-900/60 rounded-lg flex items-center justify-center">
                    <span className="bg-coral-500 text-white px-6 py-3 rounded-lg font-bold text-lg transform -rotate-12">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                  {allImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === index
                          ? 'border-ocean-500 ring-2 ring-ocean-300'
                          : 'border-ocean-200 hover:border-ocean-400'
                      }`}
                    >
                      <img
                        src={getImageUrl(img)}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect fill='%230c4a6e' width='64' height='64'/%3E%3C/svg%3E";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="p-6 md:p-8 flex flex-col">
              {/* Category */}
              {product.category && (
                <Link
                  to={`/category/${product.category.slug}`}
                  className="text-sm text-ocean-500 hover:text-ocean-700 font-medium uppercase tracking-wide mb-2"
                >
                  {product.category.name}
                </Link>
              )}

              {/* Name */}
              <h1 className="text-2xl md:text-3xl font-display font-bold text-ocean-900 mb-2">
                {product.name}
              </h1>

              {product.localName && (
                <p className="text-ocean-600 mb-4">({product.localName})</p>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-bold text-ocean-700">
                  ₹{product.price.toFixed(0)}
                </span>
                <span className="text-ocean-500">/{product.unit}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-xl text-ocean-400 line-through">
                    ₹{product.originalPrice.toFixed(0)}
                  </span>
                )}
              </div>

              {/* Stock Status */}
              {!isOutOfStock && (
                <div className="mb-6">
                  {product.stock <= product.lowStockThreshold ? (
                    <span className="text-yellow-600 text-sm font-medium">
                      Only {product.stock} {product.unit} left - Order soon!
                    </span>
                  ) : (
                    <span className="text-green-600 text-sm font-medium">
                      In Stock ({product.stock} {product.unit} available)
                    </span>
                  )}
                </div>
              )}

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h3 className="font-medium text-ocean-900 mb-2">Description</h3>
                  <p className="text-ocean-600 text-sm leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Origin */}
              {product.origin && (
                <p className="text-sm text-ocean-500 mb-4">
                  <span className="font-medium">Origin:</span> {product.origin}
                </p>
              )}

              {/* Add to Cart Section */}
              {!isOutOfStock && (
                <div className="mt-auto pt-6 border-t border-ocean-100">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Quantity */}
                    <div>
                      <label className="block text-sm font-medium text-ocean-700 mb-2">
                        Quantity
                      </label>
                      <QuantitySelector
                        value={quantity}
                        onChange={setQuantity}
                        min={product.minQuantity || 0.5}
                        max={product.stock}
                        step={product.quantityStep || 0.5}
                        unit={product.unit}
                        size="lg"
                      />
                    </div>

                    {/* Total */}
                    <div className="flex-1 flex flex-col justify-end">
                      <p className="text-sm text-ocean-600 mb-2">Total</p>
                      <p className="text-2xl font-bold text-ocean-800">
                        ₹{(product.price * quantity).toFixed(0)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={cartLoading}
                    className="btn-primary w-full mt-4 py-3 text-lg flex items-center justify-center gap-2"
                  >
                    <FiShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                </div>
              )}

              {/* Share & Wishlist */}
              <div className="flex gap-4 mt-4">
                <button className="flex items-center gap-2 text-ocean-600 hover:text-ocean-800 text-sm">
                  <FiHeart className="w-4 h-4" />
                  Add to Wishlist
                </button>
                <button className="flex items-center gap-2 text-ocean-600 hover:text-ocean-800 text-sm">
                  <FiShare2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-display font-bold text-ocean-900 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
