import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheck, FiDownload, FiPackage, FiPhone } from 'react-icons/fi';
import { orderAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const OrderSuccessPage = () => {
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
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading invoice:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading order details..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-ocean-900">Order not found</h2>
          <Link to="/orders" className="btn-primary mt-4 inline-block">
            View All Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50 py-12">
      <div className="container-custom max-w-2xl">
        {/* Success Animation */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <FiCheck className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-display font-bold text-ocean-900 mb-2">
            Order Placed Successfully!
          </h1>
          <p className="text-ocean-600">
            Thank you for ordering from Mumbai Fresh Catch
          </p>
        </div>

        {/* Order Details Card */}
        <div className="card p-6 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-sm text-ocean-500">Order Number</p>
              <p className="text-xl font-bold text-ocean-900">{order.orderNumber}</p>
            </div>
            <span className="badge-success">
              {order.status === 'confirmed' ? 'Confirmed' : 'Placed'}
            </span>
          </div>

          {/* Order Items */}
          <div className="border-t border-b border-ocean-100 py-4 mb-4">
            <h3 className="font-medium text-ocean-900 mb-3">Order Items</h3>
            <div className="space-y-2">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-ocean-700">
                    {item.name} × {item.quantity} {item.unit}
                  </span>
                  <span className="text-ocean-900">₹{item.subtotal.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-ocean-600">Subtotal</span>
              <span className="text-ocean-900">₹{order.pricing.subtotal.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ocean-600">Delivery</span>
              <span className="text-ocean-900">
                {order.pricing.deliveryCharge === 0 ? 'FREE' : `₹${order.pricing.deliveryCharge}`}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ocean-600">Packaging</span>
              <span className="text-ocean-900">₹{order.pricing.packagingCharge}</span>
            </div>
            <hr className="border-ocean-200" />
            <div className="flex justify-between font-bold">
              <span className="text-ocean-900">Total</span>
              <span className="text-ocean-900">₹{order.pricing.total.toFixed(0)}</span>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-ocean-50 rounded-lg p-4 mb-4">
            <h3 className="font-medium text-ocean-900 mb-2">Delivery Address</h3>
            <p className="text-sm text-ocean-600">
              {order.deliveryAddress.fullName}<br />
              {order.deliveryAddress.addressLine1}<br />
              {order.deliveryAddress.addressLine2 && <>{order.deliveryAddress.addressLine2}<br /></>}
              {order.deliveryAddress.area}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}<br />
              Phone: {order.deliveryAddress.phone}
            </p>
          </div>

          {/* Payment Info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-ocean-600">Payment</span>
            <span className="badge-success">
              {order.payment.status === 'completed' ? 'Paid' : 'Pending'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleDownloadInvoice}
            className="btn-secondary flex-1 flex items-center justify-center gap-2"
          >
            <FiDownload className="w-4 h-4" />
            Download Invoice
          </button>
          <Link
            to={`/orders/${orderId}`}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <FiPackage className="w-4 h-4" />
            Track Order
          </Link>
        </div>

        {/* Contact Info */}
        <div className="text-center mt-8 p-4 bg-ocean-100 rounded-lg">
          <p className="text-sm text-ocean-700 mb-2">
            Need help with your order?
          </p>
          <a
            href="tel:+919876543210"
            className="inline-flex items-center gap-2 text-ocean-600 hover:text-ocean-800 font-medium"
          >
            <FiPhone className="w-4 h-4" />
            +91 98765 43210
          </a>
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-6">
          <Link to="/products" className="text-ocean-600 hover:text-ocean-800 font-medium">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
