import { Link } from 'react-router-dom';
import { FiShoppingCart, FiTrash2, FiArrowRight } from 'react-icons/fi';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CartPage = () => {
  const { items, summary, loading, clearCart } = useCart();
  const { settings, getRemainingForFreeDelivery, qualifiesForFreeDelivery } = useSettings();

  if (loading && items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading cart..." />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ocean-50 py-12">
        <div className="container-custom">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-ocean-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiShoppingCart className="w-12 h-12 text-ocean-400" />
            </div>
            <h1 className="text-2xl font-bold text-ocean-900 mb-2">
              Your cart is empty
            </h1>
            <p className="text-ocean-600 mb-6">
              Looks like you haven't added any fresh catch yet!
            </p>
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">
              Start Shopping
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-ocean-900">
            Shopping Cart
            <span className="text-ocean-500 font-normal ml-2">
              ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})
            </span>
          </h1>
          <button
            onClick={clearCart}
            className="text-coral-600 hover:text-coral-700 text-sm font-medium flex items-center gap-1"
          >
            <FiTrash2 className="w-4 h-4" />
            Clear Cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <CartItem key={item._id} item={item} />
            ))}

            {/* Free delivery message */}
            {!qualifiesForFreeDelivery(summary.subtotal) && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-yellow-800 text-sm">
                  Add <strong>₹{getRemainingForFreeDelivery(summary.subtotal).toFixed(0)}</strong> more for FREE delivery!
                </p>
                <div className="w-full bg-yellow-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (summary.subtotal / settings.freeDeliveryThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <CartSummary summary={summary} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
