import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiPlus, FiMinus } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart, loading } = useCart();
  const [quantity, setQuantity] = useState(product.minQuantity || 0.5);

  const {
    _id,
    name,
    slug,
    localName,
    image,
    images,
    price,
    originalPrice,
    stock,
    unit,
    minQuantity = 0.5,
    quantityStep = 0.5,
    isAvailable,
    category
  } = product;

  const isOutOfStock = !isAvailable || stock === 0;
  const isLowStock = stock > 0 && stock <= 5;
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  // Use first image from images array, or fallback to image field
  const displayImage = (images && images.length > 0) ? images[0] : image;
  // In production, use relative path. In development, use localhost
  const baseUrl = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '');
  const imageUrl = displayImage
    ? (displayImage.startsWith('http') ? displayImage : `${baseUrl}${displayImage}`)
    : '/placeholder-fish.png';

  const handleQuantityChange = (delta) => {
    const newQty = Math.max(minQuantity, Math.min(stock, quantity + (delta * quantityStep)));
    setQuantity(Number(newQty.toFixed(2)));
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    const result = await addToCart(_id, quantity);
    if (result.success) {
      toast.success(`${name} added to cart!`);
    }
  };

  return (
    <div className="card product-card-hover group">
      {/* Image Container */}
      <Link to={`/products/${slug}`} className="block relative aspect-square overflow-hidden">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect fill='%230c4a6e' width='300' height='300'/%3E%3Cpath d='M150 100c-30 0-60 20-75 50 15 30 45 50 75 50s60-20 75-50c-15-30-45-50-75-50zm0 80c-16.5 0-30-13.5-30-30s13.5-30 30-30 30 13.5 30 30-13.5 30-30 30z' fill='%2338bdf8'/%3E%3Ctext x='150' y='220' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='16'%3ENo Image%3C/text%3E%3C/svg%3E";
          }}
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discountPercent > 0 && (
            <span className="badge-danger">
              -{discountPercent}%
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="badge-warning">
              Only {stock} left
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="out-of-stock-overlay">
            <span className="out-of-stock-text">Out of Stock</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        {category && (
          <Link
            to={`/category/${category.slug}`}
            className="text-xs text-ocean-500 hover:text-ocean-700 font-medium uppercase tracking-wide"
          >
            {category.name}
          </Link>
        )}

        {/* Name */}
        <Link to={`/products/${slug}`}>
          <h3 className="font-bold text-ocean-900 mt-1 line-clamp-1 group-hover:text-ocean-600">
            {name}
          </h3>
          {localName && (
            <p className="text-sm text-ocean-500 line-clamp-1">{localName}</p>
          )}
        </Link>

        {/* Price */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-ocean-700">
            ₹{price.toFixed(0)}
          </span>
          <span className="text-sm text-ocean-400">/{unit}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-ocean-400 line-through">
              ₹{originalPrice.toFixed(0)}
            </span>
          )}
        </div>

        {/* Add to Cart */}
        {!isOutOfStock && (
          <div className="mt-3 flex items-center gap-2">
            {/* Quantity Selector */}
            <div className="flex items-center bg-ocean-50 rounded-lg">
              <button
                onClick={() => handleQuantityChange(-1)}
                className="quantity-btn"
                disabled={quantity <= minQuantity}
              >
                <FiMinus className="w-3 h-3" />
              </button>
              <span className="w-12 text-center text-sm font-medium text-ocean-700">
                {quantity}{unit === 'piece' ? '' : 'kg'}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                className="quantity-btn"
                disabled={quantity >= stock}
              >
                <FiPlus className="w-3 h-3" />
              </button>
            </div>

            {/* Add Button */}
            <button
              onClick={handleAddToCart}
              disabled={loading}
              className="flex-1 btn-primary py-2 text-sm flex items-center justify-center gap-1"
            >
              <FiShoppingCart className="w-4 h-4" />
              Add
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
