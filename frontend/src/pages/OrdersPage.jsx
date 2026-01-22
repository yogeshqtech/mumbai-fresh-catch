import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiChevronRight, FiShoppingBag } from 'react-icons/fi';
import { orderAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const STATUS_COLORS = {
  placed: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
};

const STATUS_LABELS = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1 });

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await orderAPI.getAll({ page });
        if (response.data.success) {
          setOrders(response.data.data.orders);
          setPagination(response.data.data.pagination);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [page]);

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading orders..." />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-ocean-50 py-12">
        <div className="container-custom max-w-md text-center">
          <div className="w-24 h-24 bg-ocean-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShoppingBag className="w-12 h-12 text-ocean-400" />
          </div>
          <h1 className="text-2xl font-bold text-ocean-900 mb-2">No orders yet</h1>
          <p className="text-ocean-600 mb-6">
            Looks like you haven't placed any orders yet.
          </p>
          <Link to="/products" className="btn-primary inline-block">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50 py-8">
      <div className="container-custom">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-ocean-900 mb-6">
          My Orders
        </h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="card p-4 block hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  {/* Order Icon */}
                  <div className="w-12 h-12 bg-ocean-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiPackage className="w-6 h-6 text-ocean-600" />
                  </div>

                  {/* Order Details */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-ocean-900">{order.orderNumber}</h3>
                      <span className={`badge ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="text-sm text-ocean-600">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-ocean-500 mt-1">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </div>

                <div className="text-right flex items-center gap-2">
                  <div>
                    <p className="font-bold text-ocean-800">₹{order.pricing.total.toFixed(0)}</p>
                    <p className={`text-xs ${
                      order.payment.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {order.payment.status === 'completed' ? 'Paid' : 'Payment Pending'}
                    </p>
                  </div>
                  <FiChevronRight className="w-5 h-5 text-ocean-400" />
                </div>
              </div>

              {/* Items Preview */}
              <div className="mt-4 pt-4 border-t border-ocean-100">
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {order.items.slice(0, 4).map((item, index) => (
                    <div key={index} className="flex-shrink-0">
                      <img
                        src={item.image || '/placeholder-fish.png'}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-12 h-12 bg-ocean-100 rounded-lg flex items-center justify-center text-sm text-ocean-600 font-medium flex-shrink-0">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                  p === page
                    ? 'bg-ocean-600 text-white'
                    : 'bg-white text-ocean-700 hover:bg-ocean-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
