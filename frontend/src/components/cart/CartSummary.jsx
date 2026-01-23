import { Link } from 'react-router-dom';
import { FiTruck, FiPackage, FiArrowRight } from 'react-icons/fi';

const CartSummary = ({ summary, showCheckoutButton = true }) => {
  const {
    subtotal,
    processingCharge = 0,
    deliveryCharge,
    packagingCharge,
    discount = 0,
    total
  } = summary;

  const isFreeDelivery = deliveryCharge === 0;

  return (
    <div className="card p-6 sticky top-24">
      <h2 className="font-bold text-lg text-ocean-900 mb-4">Order Summary</h2>

      <div className="space-y-3">
        {/* Subtotal */}
        <div className="flex justify-between text-ocean-700">
          <span>Subtotal</span>
          <span>₹{subtotal.toFixed(0)}</span>
        </div>

        {/* Processing Charges */}
        {processingCharge > 0 && (
          <div className="flex justify-between text-ocean-700">
            <span className="flex items-center gap-1">
              Processing (cleaning/peeling)
            </span>
            <span>₹{processingCharge.toFixed(0)}</span>
          </div>
        )}

        {/* Delivery */}
        <div className="flex justify-between text-ocean-700">
          <span className="flex items-center gap-1">
            <FiTruck className="w-4 h-4" />
            Delivery
          </span>
          <span className={isFreeDelivery ? 'text-green-600 font-medium' : ''}>
            {isFreeDelivery ? 'FREE' : `₹${deliveryCharge.toFixed(0)}`}
          </span>
        </div>

        {/* Packaging */}
        <div className="flex justify-between text-ocean-700">
          <span className="flex items-center gap-1">
            <FiPackage className="w-4 h-4" />
            Packaging
          </span>
          <span>₹{packagingCharge.toFixed(0)}</span>
        </div>

        {/* Discount */}
        {discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span>
            <span>-₹{discount.toFixed(0)}</span>
          </div>
        )}

        {/* Divider */}
        <hr className="border-ocean-200 my-3" />

        {/* Total */}
        <div className="flex justify-between text-xl font-bold text-ocean-900">
          <span>Total</span>
          <span>₹{total.toFixed(0)}</span>
        </div>
      </div>

      {/* Free delivery message */}
      {isFreeDelivery && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg">
          <p className="text-sm text-green-700 flex items-center gap-2">
            <FiTruck className="w-4 h-4" />
            You've got free delivery!
          </p>
        </div>
      )}

      {/* Checkout Button */}
      {showCheckoutButton && (
        <Link
          to="/checkout"
          className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
        >
          Proceed to Checkout
          <FiArrowRight className="w-4 h-4" />
        </Link>
      )}

      {/* Payment methods */}
      <div className="mt-4 text-center">
        <p className="text-xs text-ocean-500">
          Secure payment via Razorpay
        </p>
        <div className="flex justify-center gap-2 mt-2">
          <span className="text-xs px-2 py-1 bg-ocean-50 rounded">UPI</span>
          <span className="text-xs px-2 py-1 bg-ocean-50 rounded">Cards</span>
          <span className="text-xs px-2 py-1 bg-ocean-50 rounded">NetBanking</span>
        </div>
      </div>
    </div>
  );
};

export default CartSummary;
