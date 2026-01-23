import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiShoppingBag, FiUsers, FiDollarSign, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await adminAPI.getDashboardStats();
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-ocean-50 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Admin Header */}
      <header className="bg-ocean-900 text-white">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFish className="w-8 h-8 text-ocean-400" />
              <div>
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-ocean-300 text-sm">Mumbai Fresh Catch</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-ocean-300 text-sm hidden md:inline">
                Welcome, {user?.name}
              </span>
              <button
                onClick={logout}
                className="text-sm text-ocean-300 hover:text-white"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm overflow-x-auto">
        <div className="container-custom">
          <div className="flex gap-1 min-w-max">
            <Link
              to="/admin"
              className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600"
            >
              Dashboard
            </Link>
            <Link
              to="/admin/products"
              className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900"
            >
              Products
            </Link>
            <Link
              to="/admin/orders"
              className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900"
            >
              Orders
            </Link>
            <Link
              to="/admin/customers"
              className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900"
            >
              Customers
            </Link>
            <Link
              to="/admin/pages"
              className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900"
            >
              Pages
            </Link>
            <Link
              to="/admin/settings"
              className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900"
            >
              Settings
            </Link>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="container-custom py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Today's Revenue */}
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FiDollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-ocean-500">Today's Revenue</p>
                <p className="text-xl font-bold text-ocean-900">
                  ₹{stats?.revenue?.today?.toLocaleString() || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Today's Orders */}
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FiShoppingBag className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-ocean-500">Today's Orders</p>
                <p className="text-xl font-bold text-ocean-900">
                  {stats?.orders?.today || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <FiPackage className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-ocean-500">Pending Orders</p>
                <p className="text-xl font-bold text-ocean-900">
                  {stats?.orders?.pending || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Low Stock Items */}
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <FiAlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-ocean-500">Low Stock</p>
                <p className="text-xl font-bold text-ocean-900">
                  {stats?.products?.lowStock || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="card p-6">
            <h3 className="text-sm text-ocean-500 mb-1">This Month Revenue</h3>
            <p className="text-2xl font-bold text-ocean-900">
              ₹{stats?.revenue?.thisMonth?.toLocaleString() || 0}
            </p>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <FiTrendingUp className="w-3 h-3" />
              Total: ₹{stats?.revenue?.total?.toLocaleString() || 0}
            </p>
          </div>

          <div className="card p-6">
            <h3 className="text-sm text-ocean-500 mb-1">This Month Orders</h3>
            <p className="text-2xl font-bold text-ocean-900">
              {stats?.orders?.thisMonth || 0}
            </p>
            <p className="text-xs text-ocean-500 mt-1">
              Total: {stats?.orders?.total || 0} orders
            </p>
          </div>

          <div className="card p-6">
            <h3 className="text-sm text-ocean-500 mb-1">Total Customers</h3>
            <p className="text-2xl font-bold text-ocean-900">
              {stats?.users?.total || 0}
            </p>
            <p className="text-xs text-ocean-500 mt-1">
              Products: {stats?.products?.active || 0} active
            </p>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="p-4 border-b border-ocean-100 flex justify-between items-center">
            <h2 className="font-bold text-ocean-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-ocean-600 hover:text-ocean-800">
              View All
            </Link>
          </div>
          <div className="divide-y divide-ocean-100">
            {stats?.recentOrders?.length > 0 ? (
              stats.recentOrders.map((order) => (
                <div key={order._id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-ocean-100 rounded-lg flex items-center justify-center">
                      <FiPackage className="w-5 h-5 text-ocean-600" />
                    </div>
                    <div>
                      <p className="font-medium text-ocean-900">{order.orderNumber}</p>
                      <p className="text-sm text-ocean-500">
                        {order.user?.name} • {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ocean-800">₹{order.pricing?.total}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-ocean-500">
                No recent orders
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <Link to="/admin/products" className="card p-6 hover:bg-ocean-50 transition-colors">
            <h3 className="font-bold text-ocean-900 mb-2">Manage Products</h3>
            <p className="text-sm text-ocean-600">
              Add, edit, or update inventory for your products
            </p>
          </Link>
          <Link to="/admin/orders" className="card p-6 hover:bg-ocean-50 transition-colors">
            <h3 className="font-bold text-ocean-900 mb-2">Process Orders</h3>
            <p className="text-sm text-ocean-600">
              View and update order status
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
