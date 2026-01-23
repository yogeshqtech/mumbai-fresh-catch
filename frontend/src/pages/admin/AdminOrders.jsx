import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiFilter, FiEye, FiCheck, FiTruck, FiX } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'placed', label: 'Placed', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  { value: 'preparing', label: 'Preparing', color: 'bg-purple-100 text-purple-800' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' }
];

const AdminOrders = () => {
  const { logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const response = await adminAPI.getOrders(params);
      if (response.data.success) {
        setOrders(response.data.data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) return;

    setUpdating(true);
    try {
      await adminAPI.updateOrderStatus(selectedOrder._id, newStatus, statusNote);
      toast.success('Order status updated');

      // Update local state
      setOrders(orders.map(o =>
        o._id === selectedOrder._id ? { ...o, status: newStatus } : o
      ));

      setSelectedOrder(null);
      setNewStatus('');
      setStatusNote('');
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    const option = STATUS_OPTIONS.find(s => s.value === status);
    return option?.color || 'bg-gray-100 text-gray-800';
  };

  const filteredOrders = orders.filter(order =>
    order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    order.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    order.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-ocean-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Header */}
      <header className="bg-ocean-900 text-white">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFish className="w-8 h-8 text-ocean-400" />
              <h1 className="text-xl font-bold">Order Management</h1>
            </div>
            <button onClick={logout} className="text-sm text-ocean-300 hover:text-white">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm overflow-x-auto">
        <div className="container-custom">
          <div className="flex gap-1 min-w-max">
            <Link to="/admin" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Dashboard
            </Link>
            <Link to="/admin/products" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Products
            </Link>
            <Link to="/admin/orders" className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600">
              Orders
            </Link>
            <Link to="/admin/customers" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Customers
            </Link>
            <Link to="/admin/pages" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Pages
            </Link>
            <Link to="/admin/settings" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Settings
            </Link>
          </div>
        </div>
      </nav>

      <main className="container-custom py-6">
        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
          <div className="flex gap-4 flex-1">
            <div className="relative flex-1 max-w-xs">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ocean-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto"
            >
              <option value="">All Status</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-ocean-50">
                <tr>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Order</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Customer</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Items</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Total</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Payment</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Status</th>
                  <th className="text-right p-4 text-sm font-medium text-ocean-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-100">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-ocean-50">
                    <td className="p-4">
                      <p className="font-medium text-ocean-900">{order.orderNumber}</p>
                      <p className="text-xs text-ocean-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-ocean-900">{order.user?.name}</p>
                      <p className="text-xs text-ocean-500">{order.user?.email}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-ocean-600">
                        {order.items?.length} {order.items?.length === 1 ? 'item' : 'items'}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-ocean-900">₹{order.pricing?.total}</p>
                    </td>
                    <td className="p-4">
                      <span className={`badge ${
                        order.payment?.status === 'completed'
                          ? 'badge-success'
                          : 'badge-warning'
                      }`}>
                        {order.payment?.status === 'completed' ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`badge ${getStatusColor(order.status)}`}>
                        {STATUS_OPTIONS.find(s => s.value === order.status)?.label || order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setNewStatus(order.status);
                        }}
                        className="p-2 text-ocean-500 hover:text-ocean-700"
                        title="View & Update"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="p-8 text-center text-ocean-500">
              No orders found
            </div>
          )}
        </div>

        {/* Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-ocean-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-ocean-900">
                    Order #{selectedOrder.orderNumber}
                  </h2>
                  <p className="text-sm text-ocean-500">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 text-ocean-500 hover:text-ocean-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="font-medium text-ocean-900 mb-2">Customer</h3>
                  <p className="text-ocean-600">{selectedOrder.user?.name}</p>
                  <p className="text-sm text-ocean-500">{selectedOrder.user?.email}</p>
                  <p className="text-sm text-ocean-500">{selectedOrder.user?.phone}</p>
                </div>

                {/* Delivery Address */}
                <div>
                  <h3 className="font-medium text-ocean-900 mb-2">Delivery Address</h3>
                  <p className="text-ocean-600">
                    {selectedOrder.deliveryAddress?.fullName}<br />
                    {selectedOrder.deliveryAddress?.addressLine1}<br />
                    {selectedOrder.deliveryAddress?.area}, {selectedOrder.deliveryAddress?.city} - {selectedOrder.deliveryAddress?.pincode}<br />
                    Phone: {selectedOrder.deliveryAddress?.phone}
                  </p>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-medium text-ocean-900 mb-2">Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-ocean-700">
                          {item.name} × {item.quantity} {item.unit}
                        </span>
                        <span className="text-ocean-900">₹{item.subtotal}</span>
                      </div>
                    ))}
                  </div>
                  <hr className="my-3" />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>₹{selectedOrder.pricing?.total}</span>
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <h3 className="font-medium text-ocean-900 mb-2">Update Status</h3>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="input-field mb-3"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Add a note (optional)"
                    className="input-field"
                    rows={2}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleStatusUpdate}
                    disabled={updating || newStatus === selectedOrder.status}
                    className="btn-primary flex items-center gap-2"
                  >
                    <FiCheck className="w-4 h-4" />
                    {updating ? 'Updating...' : 'Update Status'}
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="btn-secondary"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminOrders;
