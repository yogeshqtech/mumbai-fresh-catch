import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiMinus, FiTrash2, FiScissors, FiInfo } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, updateProcessing, removeFromCart, loading } = useCart();

  const { _id, product, quantity, unit, processing: itemProcessing = {} } = item;
  const {
    name,
    slug,
    image,
    images,
    price,
    stock,
    isAvailable,
    minQuantity = 0.5,
    quantityStep = 0.5,
    processingOptions = {}
  } = product;

  // Local state for processing options
  const [processing, setProcessing] = useState({
    cleaning: itemProcessing?.cleaning || false,
    peeling: itemProcessing?.peeling || false,
    cutting: itemProcessing?.cutting || false,
    deveining: itemProcessing?.deveining || false
  });

  // Check if any processing options are available
  const hasProcessingOptions =
    processingOptions.cleaningAvailable ||
    processingOptions.peelingAvailable ||
    processingOptions.cuttingAvailable ||
    processingOptions.deveiningAvailable;

  // Use first image from images array, or fallback to image field
  const displayImage = (images && images.length > 0) ? images[0] : image;
  const baseUrl = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '');
  const imageUrl = displayImage
    ? (displayImage.startsWith('http') ? displayImage : `${baseUrl}${displayImage}`)
    : '/placeholder-fish.png';

  // Calculate processing charges
  const calculateProcessingCharges = () => {
    let total = 0;
    if (processing.cleaning && processingOptions.cleaningAvailable) {
      total += (processingOptions.cleaningCharge || 0) * quantity;
    }
    if (processing.peeling && processingOptions.peelingAvailable) {
      total += (processingOptions.peelingCharge || 0) * quantity;
    }
    if (processing.cutting && processingOptions.cuttingAvailable) {
      total += (processingOptions.cuttingCharge || 0) * quantity;
    }
    if (processing.deveining && processingOptions.deveiningAvailable) {
      total += (processingOptions.deveiningCharge || 0) * quantity;
    }
    return total;
  };

  const processingCharges = calculateProcessingCharges();
  const subtotal = price * quantity;
  const itemTotal = subtotal + processingCharges;
  const isOutOfStock = !isAvailable || stock === 0;

  const handleIncrement = () => {
    if (quantity < stock) {
      updateQuantity(_id, quantity + quantityStep);
    }
  };

  const handleDecrement = () => {
    if (quantity > minQuantity) {
      updateQuantity(_id, Math.max(minQuantity, quantity - quantityStep));
    }
  };

  const handleRemove = () => {
    removeFromCart(_id);
  };

  const handleProcessingChange = (option) => {
    let newProcessing = { ...processing, [option]: !processing[option] };

    // If peeling is being unchecked, also uncheck deveining (deveining requires peeling)
    if (option === 'peeling' && processing.peeling) {
      newProcessing.deveining = false;
    }

    // If deveining is being checked, automatically check peeling too
    if (option === 'deveining' && !processing.deveining) {
      newProcessing.peeling = true;
    }

    setProcessing(newProcessing);
    updateProcessing(_id, newProcessing);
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

          {/* Processing Options */}
          {hasProcessingOptions && !isOutOfStock && (
            <div className="mt-3 p-3 bg-ocean-50 rounded-lg">
              <p className="text-xs font-medium text-ocean-700 mb-2 flex items-center gap-1">
                <FiScissors className="w-3 h-3" />
                Processing Services (per {unit})
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
                {processingOptions.cleaningAvailable && (
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={processing.cleaning}
                      onChange={() => handleProcessingChange('cleaning')}
                      className="w-3.5 h-3.5 text-ocean-600 rounded flex-shrink-0"
                    />
                    <span className="text-ocean-700">
                      Cleaning <span className="text-ocean-500 whitespace-nowrap">(+₹{processingOptions.cleaningCharge})</span>
                    </span>
                  </label>
                )}
                {processingOptions.peelingAvailable && (
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={processing.peeling}
                      onChange={() => handleProcessingChange('peeling')}
                      className="w-3.5 h-3.5 text-ocean-600 rounded flex-shrink-0"
                    />
                    <span className="text-ocean-700">
                      Peeling <span className="text-ocean-500 whitespace-nowrap">(+₹{processingOptions.peelingCharge})</span>
                    </span>
                  </label>
                )}
                {processingOptions.cuttingAvailable && (
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={processing.cutting}
                      onChange={() => handleProcessingChange('cutting')}
                      className="w-3.5 h-3.5 text-ocean-600 rounded flex-shrink-0"
                    />
                    <span className="text-ocean-700">
                      Cutting <span className="text-ocean-500 whitespace-nowrap">(+₹{processingOptions.cuttingCharge})</span>
                    </span>
                  </label>
                )}
                {processingOptions.deveiningAvailable && (
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer col-span-2 sm:col-span-1">
                    <input
                      type="checkbox"
                      checked={processing.deveining}
                      onChange={() => handleProcessingChange('deveining')}
                      className="w-3.5 h-3.5 text-ocean-600 rounded flex-shrink-0"
                    />
                    <span className="text-ocean-700">
                      Deveining <span className="text-ocean-500 whitespace-nowrap">(+₹{processingOptions.deveiningCharge})</span>
                      {!processing.peeling && (
                        <span className="text-ocean-400 italic text-[10px] block sm:inline sm:ml-1">requires peeling</span>
                      )}
                    </span>
                  </label>
                )}
              </div>

              {/* Weight reduction notice - shown when any processing is selected */}
              {(processing.cleaning || processing.peeling || processing.deveining) && (
                <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-md">
                  <p className="text-xs text-amber-800 flex items-start gap-1.5">
                    <FiInfo className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Please note:</strong> After processing (cleaning/peeling), the final weight will be reduced by approximately 30-40% as shells, heads, and waste are removed. You'll receive the cleaned, ready-to-cook portion.
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Quantity and Subtotal */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="flex items-center bg-ocean-50 rounded-lg">
                <button
                  onClick={handleDecrement}
                  disabled={loading || quantity <= minQuantity}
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
              {processingCharges > 0 && (
                <p className="text-xs text-ocean-500">
                  Product: ₹{subtotal.toFixed(0)} + Processing: ₹{processingCharges.toFixed(0)}
                </p>
              )}
              <p className="text-lg font-bold text-ocean-800">
                ₹{itemTotal.toFixed(0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
