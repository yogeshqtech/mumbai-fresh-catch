import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiUser, FiMail, FiPhone, FiShoppingBag, FiDollarSign, FiToggleLeft, FiToggleRight, FiEye, FiX, FiUsers } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminCustomers = () => {
  const { logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchStats();
  }, [search, statusFilter, pagination.page]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getCustomers({
        page: pagination.page,
        limit: 20,
        search,
        status: statusFilter
      });
      setCustomers(response.data.data.customers);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getCustomerStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleStatusToggle = async (customerId, currentStatus) => {
    try {
      await adminAPI.updateCustomerStatus(customerId, !currentStatus);
      setCustomers(customers.map(c =>
        c._id === customerId ? { ...c, isActive: !currentStatus } : c
      ));
      toast.success(`Customer ${!currentStatus ? 'activated' : 'deactivated'}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const viewCustomerDetails = async (customer) => {
    setSelectedCustomer(customer);
    setLoadingDetails(true);
    try {
      const response = await adminAPI.getCustomerById(customer._id);
      setCustomerDetails(response.data.data);
    } catch (error) {
      toast.error('Failed to load customer details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Header */}
      <header className="bg-ocean-900 text-white">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFish className="w-8 h-8 text-ocean-400" />
              <h1 className="text-xl font-bold">Customer Management</h1>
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
            <Link to="/admin/orders" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Orders
            </Link>
            <Link to="/admin/customers" className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600">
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
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-ocean-100 rounded-lg">
                  <FiUsers className="w-6 h-6 text-ocean-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-ocean-900">{stats.total}</p>
                  <p className="text-sm text-ocean-500">Total Customers</p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FiUser className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-ocean-900">{stats.active}</p>
                  <p className="text-sm text-ocean-500">Active</p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FiUser className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-ocean-900">{stats.newThisMonth}</p>
                  <p className="text-sm text-ocean-500">New This Month</p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FiDollarSign className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-ocean-900">
                    {stats.growthRate > 0 ? '+' : ''}{stats.growthRate}%
                  </p>
                  <p className="text-sm text-ocean-500">Growth Rate</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
          <div className="flex gap-3 flex-1">
            <div className="relative flex-1 max-w-xs">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ocean-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-40"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Customers Table */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ocean-50">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Customer</th>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Contact</th>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Orders</th>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Total Spent</th>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Joined</th>
                    <th className="text-left p-4 text-sm font-medium text-ocean-700">Status</th>
                    <th className="text-right p-4 text-sm font-medium text-ocean-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-100">
                  {customers.map((customer) => (
                    <tr key={customer._id} className="hover:bg-ocean-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={customer.avatar || customer.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(customer.name || 'User')}&background=0c4a6e&color=fff&size=128&bold=true`}
                            alt=""
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0 bg-ocean-200"
                            onError={(e) => {
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(customer.name || 'User')}&background=0c4a6e&color=fff&size=128&bold=true`;
                            }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-ocean-900 truncate">{customer.name}</p>
                            <p className="text-xs text-ocean-500 truncate">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">
                          <div className="flex items-center gap-1 text-ocean-600">
                            <FiMail className="w-4 h-4" />
                            <span className="truncate max-w-[150px]">{customer.email}</span>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-1 text-ocean-500 mt-1">
                              <FiPhone className="w-4 h-4" />
                              <span>{customer.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <FiShoppingBag className="w-4 h-4 text-ocean-500" />
                          <span className="font-medium">{customer.orderCount || 0}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-green-600">
                          {formatCurrency(customer.totalSpent || 0)}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-ocean-600">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="p-4">
                        <span className={`badge ${customer.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {customer.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => viewCustomerDetails(customer)}
                          className="p-2 text-ocean-500 hover:text-ocean-700"
                          title="View Details"
                        >
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusToggle(customer._id, customer.isActive)}
                          className={`p-2 ${customer.isActive ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'}`}
                          title={customer.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {customer.isActive ? (
                            <FiToggleRight className="w-5 h-5" />
                          ) : (
                            <FiToggleLeft className="w-5 h-5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {customers.length === 0 && (
              <div className="p-8 text-center text-ocean-500">
                No customers found
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="p-4 border-t border-ocean-100 flex justify-between items-center">
                <p className="text-sm text-ocean-600">
                  Showing {customers.length} of {pagination.total} customers
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                    disabled={pagination.page === 1}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-2 text-sm">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                    disabled={pagination.page === pagination.pages}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Customer Details Modal */}
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-ocean-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-ocean-900">Customer Details</h2>
                <button
                  onClick={() => { setSelectedCustomer(null); setCustomerDetails(null); }}
                  className="p-2 text-ocean-500 hover:text-ocean-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {loadingDetails ? (
                <div className="p-12 flex justify-center">
                  <LoadingSpinner />
                </div>
              ) : customerDetails && (
                <div className="p-6 space-y-6">
                  {/* Customer Info */}
                  <div className="flex items-start gap-4">
                    <img
                      src={customerDetails.customer.avatar || customerDetails.customer.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(customerDetails.customer.name || 'User')}&background=0c4a6e&color=fff&size=128&bold=true`}
                      alt=""
                      className="w-16 h-16 rounded-full object-cover flex-shrink-0 bg-ocean-200"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(customerDetails.customer.name || 'User')}&background=0c4a6e&color=fff&size=128&bold=true`;
                      }}
                    />
                    <div>
                      <h3 className="text-lg font-bold text-ocean-900">{customerDetails.customer.name}</h3>
                      <p className="text-ocean-600">{customerDetails.customer.email}</p>
                      {customerDetails.customer.phone && (
                        <p className="text-ocean-500">{customerDetails.customer.phone}</p>
                      )}
                      <p className="text-sm text-ocean-400 mt-1">
                        Member since {formatDate(customerDetails.customer.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-ocean-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-ocean-900">{customerDetails.stats.totalOrders}</p>
                      <p className="text-sm text-ocean-500">Total Orders</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-green-600">{customerDetails.stats.completedOrders}</p>
                      <p className="text-sm text-ocean-500">Completed</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-purple-600">{formatCurrency(customerDetails.stats.totalSpent)}</p>
                      <p className="text-sm text-ocean-500">Total Spent</p>
                    </div>
                  </div>

                  {/* Addresses */}
                  {customerDetails.customer.addresses?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-ocean-900 mb-2">Addresses</h4>
                      <div className="space-y-2">
                        {customerDetails.customer.addresses.map((addr, idx) => (
                          <div key={idx} className="bg-ocean-50 p-3 rounded-lg text-sm">
                            <p className="font-medium">{addr.label} {addr.isDefault && <span className="badge badge-info text-xs">Default</span>}</p>
                            <p className="text-ocean-600">{addr.addressLine1}</p>
                            {addr.addressLine2 && <p className="text-ocean-600">{addr.addressLine2}</p>}
                            <p className="text-ocean-600">{addr.area}, {addr.city} - {addr.pincode}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Orders */}
                  {customerDetails.recentOrders?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-ocean-900 mb-2">Recent Orders</h4>
                      <div className="space-y-2">
                        {customerDetails.recentOrders.slice(0, 5).map((order) => (
                          <div key={order._id} className="flex justify-between items-center bg-ocean-50 p-3 rounded-lg text-sm">
                            <div>
                              <p className="font-medium">#{order.orderNumber}</p>
                              <p className="text-ocean-500">{formatDate(order.createdAt)}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">{formatCurrency(order.pricing?.total || 0)}</p>
                              <span className={`badge text-xs ${
                                order.status === 'delivered' ? 'badge-success' :
                                order.status === 'cancelled' ? 'badge-danger' :
                                'badge-warning'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminCustomers;
