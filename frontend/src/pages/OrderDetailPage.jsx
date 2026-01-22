import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheck, FiTruck, FiPackage, FiClock, FiDownload, FiPhone, FiArrowLeft } from 'react-icons/fi';
import { orderAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ORDER_STEPS = [
  { key: 'placed', label: 'Order Placed', icon: FiClock },
  { key: 'confirmed', label: 'Confirmed', icon: FiCheck },
  { key: 'preparing', label: 'Preparing', icon: FiPackage },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: FiTruck },
  { key: 'delivered', label: 'Delivered', icon: FiCheck }
];

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await orderAPI.getById(orderId);
        if (response.data.success) {
          setOrder(response.data.data.order);
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const handleDownloadInvoice = async () => {
    try {
      const response = await orderAPI.getInvoice(orderId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${order.orderNumber}.pdf`;
      link.click();
    } catch (error) {
      console.error('Error downloading invoice:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading order..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-ocean-900 mb-4">Order not found</h2>
          <Link to="/orders" className="btn-primary">View All Orders</Link>
        </div>
      </div>
    );
  }

  const currentStepIndex = ORDER_STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom max-w-3xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to="/orders" className="p-2 hover:bg-ocean-100 rounded-lg transition-colors">
            <FiArrowLeft className="w-5 h-5 text-ocean-600" />
          </Link>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold text-ocean-900">
              Order #{order.orderNumber}
            </h1>
            <p className="text-sm text-ocean-600">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>

        {/* Status Timeline */}
        {!isCancelled ? (
          <div className="card p-6 mb-6">
            <h2 className="font-bold text-ocean-900 mb-6">Order Status</h2>
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute top-5 left-5 right-5 h-0.5 bg-ocean-200">
                <div
                  className="h-full bg-ocean-600 transition-all duration-500"
                  style={{ width: `${(currentStepIndex / (ORDER_STEPS.length - 1)) * 100}%` }}
                />
              </div>

              {/* Steps */}
              <div className="relative flex justify-between">
                {ORDER_STEPS.map((step, index) => {
                  const isComplete = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const StepIcon = step.icon;

                  return (
                    <div key={step.key} className="flex flex-col items-center">
                      <div className={`
                        w-10 h-10 rounded-full flex items-center justify-center z-10
                        ${isComplete
                          ? 'bg-ocean-600 text-white'
                          : 'bg-white border-2 border-ocean-200 text-ocean-400'
                        }
                        ${isCurrent ? 'ring-4 ring-ocean-100' : ''}
                      `}>
                        <StepIcon className="w-5 h-5" />
                      </div>
                      <span className={`mt-2 text-xs text-center ${
                        isComplete ? 'text-ocean-900 font-medium' : 'text-ocean-500'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-6 mb-6 bg-red-50 border border-red-200">
            <h2 className="font-bold text-red-800 mb-2">Order Cancelled</h2>
            <p className="text-sm text-red-600">
              {order.cancelReason || 'This order has been cancelled.'}
            </p>
          </div>
        )}

        {/* Order Items */}
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-ocean-900 mb-4">Order Items</h2>
          <div className="divide-y divide-ocean-100">
            {order.items.map((item, index) => (
              <div key={index} className="py-3 flex items-center gap-4">
                <img
                  src={item.image || '/placeholder-fish.png'}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-ocean-900">{item.name}</h3>
                  <p className="text-sm text-ocean-500">
                    {item.quantity} {item.unit} × ₹{item.price}
                  </p>
                </div>
                <p className="font-bold text-ocean-800">
                  ₹{item.subtotal.toFixed(0)}
                </p>
              </div>
            ))}
          </div>

          {/* Pricing */}
          <div className="border-t border-ocean-100 pt-4 mt-4 space-y-2">
            <div className="flex justify-between text-sm text-ocean-600">
              <span>Subtotal</span>
              <span>₹{order.pricing.subtotal.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-sm text-ocean-600">
              <span>Delivery</span>
              <span>{order.pricing.deliveryCharge === 0 ? 'FREE' : `₹${order.pricing.deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between text-sm text-ocean-600">
              <span>Packaging</span>
              <span>₹{order.pricing.packagingCharge}</span>
            </div>
            {order.pricing.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>-₹{order.pricing.discount}</span>
              </div>
            )}
            <hr className="border-ocean-200" />
            <div className="flex justify-between font-bold text-ocean-900">
              <span>Total</span>
              <span>₹{order.pricing.total.toFixed(0)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-ocean-900 mb-4">Delivery Address</h2>
          <div className="text-ocean-600">
            <p className="font-medium text-ocean-900">{order.deliveryAddress.fullName}</p>
            <p>{order.deliveryAddress.addressLine1}</p>
            {order.deliveryAddress.addressLine2 && <p>{order.deliveryAddress.addressLine2}</p>}
            <p>{order.deliveryAddress.area}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}</p>
            <p className="mt-2">Phone: {order.deliveryAddress.phone}</p>
          </div>
        </div>

        {/* Payment Info */}
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-ocean-900 mb-4">Payment</h2>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-ocean-600">{order.payment.method.toUpperCase()}</p>
              {order.payment.razorpayPaymentId && (
                <p className="text-xs text-ocean-500 mt-1">
                  ID: {order.payment.razorpayPaymentId}
                </p>
              )}
            </div>
            <span className={`badge ${
              order.payment.status === 'completed' ? 'badge-success' : 'badge-warning'
            }`}>
              {order.payment.status === 'completed' ? 'Paid' : 'Pending'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          {order.payment.status === 'completed' && (
            <button
              onClick={handleDownloadInvoice}
              className="btn-secondary flex-1 flex items-center justify-center gap-2"
            >
              <FiDownload className="w-4 h-4" />
              Download Invoice
            </button>
          )}
          <a
            href="tel:+919876543210"
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <FiPhone className="w-4 h-4" />
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
