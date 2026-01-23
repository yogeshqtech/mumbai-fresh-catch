import axios from 'axios';

// In production, use relative URL (same domain). In development, use env variable or localhost
const API_BASE_URL = import.meta.env.PROD
  ? '/api'
  : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Don't redirect if already on login-related pages
      if (!currentPath.includes('/login') && !currentPath.includes('/admin/login')) {
        localStorage.removeItem('token');
        // Optionally redirect to login
        // window.location.href = '/?login=required';
      }
    }

    // Handle network errors
    if (!error.response) {
      error.response = {
        data: {
          success: false,
          message: 'Network error. Please check your connection.'
        }
      };
    }

    return Promise.reject(error);
  }
);

// API methods for products
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getFeatured: () => api.get('/products/featured'),
  search: (query) => api.get('/products/search', { params: { q: query } })
};

// API methods for categories
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`)
};

// API methods for cart
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity, unit = 'kg', processing = {}) =>
    api.post('/cart', { productId, quantity, unit, processing }),
  update: (itemId, quantity, processing = null) =>
    api.put(`/cart/${itemId}`, { quantity, ...(processing && { processing }) }),
  remove: (itemId) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart')
};

// API methods for orders
export const orderAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  verifyPayment: (orderId, paymentData) =>
    api.post(`/orders/${orderId}/verify-payment`, paymentData),
  processMockPayment: (orderId) =>
    api.post(`/orders/${orderId}/mock-payment`),
  getInvoice: (id) => api.get(`/orders/${id}/invoice`, { responseType: 'blob' })
};

// API methods for admin
export const adminAPI = {
  // Products
  createProduct: (data) => api.post('/admin/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  updateInventory: (id, data) => api.put(`/admin/products/${id}/inventory`, data),
  uploadImage: (formData) =>
    api.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Categories
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),

  // Orders
  getOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, status, note) =>
    api.put(`/admin/orders/${id}/status`, { status, note }),

  // Dashboard
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getLowStockProducts: () => api.get('/admin/products/low-stock'),

  // Customers
  getCustomers: (params) => api.get('/admin/customers', { params }),
  getCustomerById: (id) => api.get(`/admin/customers/${id}`),
  updateCustomerStatus: (id, isActive) => api.put(`/admin/customers/${id}/status`, { isActive }),
  getCustomerStats: () => api.get('/admin/customers/stats'),

  // Settings
  getSettings: () => api.get('/settings/admin'),
  updateSettings: (data) => api.put('/settings', data),

  // Pages
  getPages: () => api.get('/pages/admin/all'),
  getPageBySlug: (slug) => api.get(`/pages/admin/${slug}`),
  updatePage: (slug, data) => api.put(`/pages/${slug}`, data),
  createPage: (data) => api.post('/pages', data),
  deletePage: (slug) => api.delete(`/pages/${slug}`)
};

// API methods for settings (public)
export const settingsAPI = {
  get: () => api.get('/settings')
};

// API methods for pages (public)
export const pagesAPI = {
  getAll: () => api.get('/pages'),
  getBySlug: (slug) => api.get(`/pages/${slug}`)
};

export default api;
