import { Link } from 'react-router-dom';
import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart, loading } = useCart();

  const { _id, product, quantity, unit } = item;
  const { name, slug, image, images, price, stock, isAvailable } = product;

  // Use first image from images array, or fallback to image field
  const displayImage = (images && images.length > 0) ? images[0] : image;
  // In production, use relative path. In development, use localhost
  const baseUrl = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '');
  const imageUrl = displayImage
    ? (displayImage.startsWith('http') ? displayImage : `${baseUrl}${displayImage}`)
    : '/placeholder-fish.png';

  const subtotal = price * quantity;
  const isOutOfStock = !isAvailable || stock === 0;
  const quantityStep = 0.5;

  const handleIncrement = () => {
    if (quantity < stock) {
      updateQuantity(_id, quantity + quantityStep);
    }
  };

  const handleDecrement = () => {
    if (quantity > quantityStep) {
      updateQuantity(_id, quantity - quantityStep);
    }
  };

  const handleRemove = () => {
    removeFromCart(_id);
  };

  return (
    <div className={`card p-4 ${isOutOfStock ? 'opacity-60' : ''}`}>
      <div className="flex gap-4">
        {/* Image */}
        <Link to={`/products/${slug}`} className="flex-shrink-0">
          <img
            src={imageUrl}
            alt={name}
            className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-lg"
            onError={(e) => {
              e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'%3E%3Crect fill='%230c4a6e' width='128' height='128'/%3E%3Cpath d='M64 35c-15 0-30 10-37 25 7 15 22 25 37 25s30-10 37-25c-7-15-22-25-37-25zm0 40c-8 0-15-7-15-15s7-15 15-15 15 7 15 15-7 15-15 15z' fill='%2338bdf8'/%3E%3Ctext x='64' y='100' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='10'%3ENo Image%3C/text%3E%3C/svg%3E";
            }}
          />
        </Link>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div>
              <Link
                to={`/products/${slug}`}
                className="font-bold text-ocean-900 hover:text-ocean-600 line-clamp-1"
              >
                {name}
              </Link>
              <p className="text-sm text-ocean-500 mt-1">
                ₹{price.toFixed(0)}/{unit}
              </p>

              {isOutOfStock && (
                <span className="badge-danger mt-2">Out of Stock</span>
              )}

              {!isOutOfStock && stock <= 5 && (
                <span className="badge-warning mt-2">Only {stock} left</span>
              )}
            </div>

            {/* Remove button */}
            <button
              onClick={handleRemove}
              disabled={loading}
              className="p-2 text-ocean-400 hover:text-coral-500 transition-colors"
              title="Remove item"
            >
              <FiTrash2 className="w-5 h-5" />
            </button>
          </div>

          {/* Quantity and Subtotal */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="flex items-center bg-ocean-50 rounded-lg">
                <button
                  onClick={handleDecrement}
                  disabled={loading || quantity <= quantityStep}
                  className="quantity-btn disabled:opacity-50"
                >
                  <FiMinus className="w-3 h-3" />
                </button>
                <span className="w-16 text-center text-sm font-medium text-ocean-700">
                  {quantity} {unit}
                </span>
                <button
                  onClick={handleIncrement}
                  disabled={loading || quantity >= stock}
                  className="quantity-btn disabled:opacity-50"
                >
                  <FiPlus className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Subtotal */}
            <div className="text-right">
              <p className="text-lg font-bold text-ocean-800">
                ₹{subtotal.toFixed(0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
