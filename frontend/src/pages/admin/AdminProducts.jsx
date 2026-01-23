import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiImage, FiSave, FiX } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { productAPI, categoryAPI, adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const MAX_IMAGES = 5;
// In production, use relative path. In development, use localhost
const baseUrl = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace('/api', '');

const AdminProducts = () => {
  const { logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    localName: '',
    description: '',
    category: '',
    price: '',
    originalPrice: '',
    stock: '',
    unit: 'kg',
    minQuantity: '0.5',
    quantityStep: '0.5',
    isFeatured: false,
    // Processing options
    processingOptions: {
      cleaningAvailable: false,
      cleaningCharge: '',
      peelingAvailable: false,
      peelingCharge: '',
      cuttingAvailable: false,
      cuttingCharge: '',
      deveiningAvailable: false,
      deveiningCharge: ''
    }
  });

  // Multiple images state
  const [newImageFiles, setNewImageFiles] = useState([]); // New files to upload
  const [existingImages, setExistingImages] = useState([]); // Existing image URLs (when editing)
  const [imagePreviews, setImagePreviews] = useState([]); // Preview URLs for display
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getAll({ limit: 100 }),
        categoryAPI.getAll()
      ]);
      setProducts(productsRes.data.data.products);
      setCategories(categoriesRes.data.data.categories);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = existingImages.length + newImageFiles.length + files.length;

    if (totalImages > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    // Add new files
    setNewImageFiles(prev => [...prev, ...files]);

    // Create previews for new files
    const newPreviews = files.map(file => ({
      url: URL.createObjectURL(file),
      isNew: true,
      file: file
    }));

    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    const imageToRemove = imagePreviews[index];

    // Check if we're removing the last image
    if (imagePreviews.length <= 1) {
      toast.error('At least one image is required');
      return;
    }

    if (imageToRemove.isNew) {
      // Remove from new files
      const fileIndex = newImageFiles.indexOf(imageToRemove.file);
      if (fileIndex > -1) {
        setNewImageFiles(prev => prev.filter((_, i) => i !== fileIndex));
      }
      // Revoke the object URL to prevent memory leaks
      URL.revokeObjectURL(imageToRemove.url);
    } else {
      // Remove from existing images
      setExistingImages(prev => prev.filter(img => img !== imageToRemove.url));
    }

    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    const po = product.processingOptions || {};
    setFormData({
      name: product.name,
      localName: product.localName || '',
      description: product.description || '',
      category: product.category?._id || '',
      price: product.price.toString(),
      originalPrice: product.originalPrice?.toString() || '',
      stock: product.stock.toString(),
      unit: product.unit || 'kg',
      minQuantity: product.minQuantity?.toString() || '0.5',
      quantityStep: product.quantityStep?.toString() || '0.5',
      isFeatured: product.isFeatured || false,
      processingOptions: {
        cleaningAvailable: po.cleaningAvailable || false,
        cleaningCharge: po.cleaningCharge?.toString() || '',
        peelingAvailable: po.peelingAvailable || false,
        peelingCharge: po.peelingCharge?.toString() || '',
        cuttingAvailable: po.cuttingAvailable || false,
        cuttingCharge: po.cuttingCharge?.toString() || '',
        deveiningAvailable: po.deveiningAvailable || false,
        deveiningCharge: po.deveiningCharge?.toString() || ''
      }
    });

    // Set existing images
    const productImages = product.images && product.images.length > 0
      ? product.images
      : (product.image ? [product.image] : []);

    setExistingImages(productImages);
    setImagePreviews(productImages.map(img => ({
      url: img,
      isNew: false
    })));
    setNewImageFiles([]);
    setShowForm(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await adminAPI.deleteProduct(productId);
      setProducts(products.filter(p => p._id !== productId));
      toast.success('Product deleted');
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      localName: '',
      description: '',
      category: '',
      price: '',
      originalPrice: '',
      stock: '',
      unit: 'kg',
      minQuantity: '0.5',
      quantityStep: '0.5',
      isFeatured: false,
      processingOptions: {
        cleaningAvailable: false,
        cleaningCharge: '',
        peelingAvailable: false,
        peelingCharge: '',
        cuttingAvailable: false,
        cuttingCharge: '',
        deveiningAvailable: false,
        deveiningCharge: ''
      }
    });
    setEditingProduct(null);
    setNewImageFiles([]);
    setExistingImages([]);
    // Revoke all object URLs
    imagePreviews.forEach(preview => {
      if (preview.isNew) {
        URL.revokeObjectURL(preview.url);
      }
    });
    setImagePreviews([]);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate at least one image
    if (imagePreviews.length === 0) {
      toast.error('At least one image is required');
      return;
    }

    setSaving(true);

    try {
      const data = new FormData();

      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'processingOptions') {
          // Serialize processingOptions as JSON
          data.append(key, JSON.stringify(value));
        } else if (value !== '') {
          data.append(key, value);
        }
      });

      // Add new image files
      newImageFiles.forEach(file => {
        data.append('images', file);
      });

      // Add existing images (for update)
      if (editingProduct && existingImages.length > 0) {
        data.append('existingImages', JSON.stringify(existingImages));
      }

      if (editingProduct) {
        await adminAPI.updateProduct(editingProduct._id, data);
        toast.success('Product updated');
      } else {
        await adminAPI.createProduct(data);
        toast.success('Product created');
      }

      await fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdate = async (productId, field, value) => {
    try {
      await adminAPI.updateInventory(productId, { [field]: value });
      setProducts(products.map(p =>
        p._id === productId ? { ...p, [field]: value } : p
      ));
      toast.success('Updated successfully');
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.localName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalImages = imagePreviews.length;
  const canAddMore = totalImages < MAX_IMAGES;

  if (loading) {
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
              <h1 className="text-xl font-bold">Product Management</h1>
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
            <Link to="/admin/products" className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600">
              Products
            </Link>
            <Link to="/admin/orders" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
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
          <div className="relative flex-1 max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ocean-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-field pl-10"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        {/* Product Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-ocean-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-ocean-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button onClick={resetForm} className="p-2 text-ocean-500 hover:text-ocean-700">
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Multiple Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-2">
                    Product Images * <span className="text-ocean-500">({totalImages}/{MAX_IMAGES})</span>
                  </label>

                  {/* Image Previews Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 mb-3">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-square">
                        <img
                          src={preview.isNew ? preview.url : `${baseUrl}${preview.url}`}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg border-2 border-ocean-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 shadow-md"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                        {index === 0 && (
                          <span className="absolute bottom-1 left-1 text-xs bg-ocean-600 text-white px-1 rounded">
                            Main
                          </span>
                        )}
                      </div>
                    ))}

                    {/* Add More Button */}
                    {canAddMore && (
                      <label className="aspect-square border-2 border-dashed border-ocean-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-ocean-500 hover:bg-ocean-50 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageChange}
                          className="hidden"
                        />
                        <FiPlus className="w-6 h-6 text-ocean-400" />
                        <span className="text-xs text-ocean-500 mt-1">Add</span>
                      </label>
                    )}
                  </div>

                  {totalImages === 0 && (
                    <label className="block border-2 border-dashed border-ocean-300 rounded-lg p-6 cursor-pointer hover:border-ocean-500 hover:bg-ocean-50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <div className="text-center">
                        <FiImage className="w-10 h-10 text-ocean-400 mx-auto mb-2" />
                        <p className="text-sm text-ocean-600">Click to upload images</p>
                        <p className="text-xs text-ocean-400 mt-1">Min 1, Max {MAX_IMAGES} images (JPEG, PNG, WebP)</p>
                      </div>
                    </label>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Local Name</label>
                    <input
                      type="text"
                      value={formData.localName}
                      onChange={(e) => setFormData({ ...formData, localName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Unit</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="input-field"
                    >
                      <option value="kg">Per Kg</option>
                      <option value="piece">Per Piece</option>
                      <option value="500g">Per 500g</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="input-field"
                      min="0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Original Price</label>
                    <input
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      className="input-field"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Stock *</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="input-field"
                      min="0"
                      step="0.5"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Min Purchase Quantity</label>
                    <input
                      type="number"
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({ ...formData, minQuantity: e.target.value })}
                      className="input-field"
                      min="0.25"
                      step="0.25"
                    />
                    <p className="text-xs text-ocean-500 mt-1">Minimum quantity customer must buy</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">Quantity Increment</label>
                    <select
                      value={formData.quantityStep}
                      onChange={(e) => setFormData({ ...formData, quantityStep: e.target.value })}
                      className="input-field"
                    >
                      <option value="0.25">0.25 (quarter increments)</option>
                      <option value="0.5">0.5 (half increments)</option>
                      <option value="1">1 (whole numbers only)</option>
                    </select>
                    <p className="text-xs text-ocean-500 mt-1">How much quantity increases per click</p>
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-ocean-600"
                  />
                  <span className="text-sm text-ocean-700">Featured product</span>
                </label>

                {/* Processing Options Section */}
                <div className="border-t border-ocean-200 pt-4 mt-4">
                  <h3 className="text-sm font-bold text-ocean-800 mb-3">Processing Services (Charges per kg)</h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Cleaning */}
                    <div className="p-3 bg-ocean-50 rounded-lg">
                      <label className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.processingOptions.cleaningAvailable}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, cleaningAvailable: e.target.checked }
                          })}
                          className="w-4 h-4 text-ocean-600"
                        />
                        <span className="text-sm font-medium text-ocean-700">Cleaning Available</span>
                      </label>
                      {formData.processingOptions.cleaningAvailable && (
                        <input
                          type="number"
                          placeholder="Charge (₹/kg)"
                          value={formData.processingOptions.cleaningCharge}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, cleaningCharge: e.target.value }
                          })}
                          className="input-field text-sm"
                          min="0"
                        />
                      )}
                    </div>

                    {/* Peeling */}
                    <div className="p-3 bg-ocean-50 rounded-lg">
                      <label className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.processingOptions.peelingAvailable}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, peelingAvailable: e.target.checked }
                          })}
                          className="w-4 h-4 text-ocean-600"
                        />
                        <span className="text-sm font-medium text-ocean-700">Peeling Available</span>
                      </label>
                      {formData.processingOptions.peelingAvailable && (
                        <input
                          type="number"
                          placeholder="Charge (₹/kg)"
                          value={formData.processingOptions.peelingCharge}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, peelingCharge: e.target.value }
                          })}
                          className="input-field text-sm"
                          min="0"
                        />
                      )}
                    </div>

                    {/* Cutting */}
                    <div className="p-3 bg-ocean-50 rounded-lg">
                      <label className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.processingOptions.cuttingAvailable}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, cuttingAvailable: e.target.checked }
                          })}
                          className="w-4 h-4 text-ocean-600"
                        />
                        <span className="text-sm font-medium text-ocean-700">Cutting Available</span>
                      </label>
                      {formData.processingOptions.cuttingAvailable && (
                        <input
                          type="number"
                          placeholder="Charge (₹/kg)"
                          value={formData.processingOptions.cuttingCharge}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, cuttingCharge: e.target.value }
                          })}
                          className="input-field text-sm"
                          min="0"
                        />
                      )}
                    </div>

                    {/* Deveining */}
                    <div className="p-3 bg-ocean-50 rounded-lg">
                      <label className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.processingOptions.deveiningAvailable}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, deveiningAvailable: e.target.checked }
                          })}
                          className="w-4 h-4 text-ocean-600"
                        />
                        <span className="text-sm font-medium text-ocean-700">Deveining Available</span>
                      </label>
                      {formData.processingOptions.deveiningAvailable && (
                        <input
                          type="number"
                          placeholder="Charge (₹/kg)"
                          value={formData.processingOptions.deveiningCharge}
                          onChange={(e) => setFormData({
                            ...formData,
                            processingOptions: { ...formData.processingOptions, deveiningCharge: e.target.value }
                          })}
                          className="input-field text-sm"
                          min="0"
                        />
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-ocean-500 mt-2">Enable services that apply to this product (e.g., peeling for prawns)</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving || totalImages === 0}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                  >
                    <FiSave className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Product'}
                  </button>
                  <button type="button" onClick={resetForm} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Products Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-ocean-50">
                <tr>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Product</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Category</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Price</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Stock</th>
                  <th className="text-left p-4 text-sm font-medium text-ocean-700">Status</th>
                  <th className="text-right p-4 text-sm font-medium text-ocean-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-100">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-ocean-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={(product.images?.length > 0 ? product.images[0] : product.image) ? `${baseUrl}${product.images?.length > 0 ? product.images[0] : product.image}` : '/placeholder-fish.png'}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          {product.images?.length > 1 && (
                            <span className="absolute -bottom-1 -right-1 bg-ocean-600 text-white text-xs px-1 rounded">
                              +{product.images.length - 1}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ocean-900">{product.name}</p>
                          {product.localName && (
                            <p className="text-xs text-ocean-500">{product.localName}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-ocean-600">{product.category?.name}</td>
                    <td className="p-4">
                      <input
                        type="number"
                        value={product.price}
                        onChange={(e) => handleQuickUpdate(product._id, 'price', parseFloat(e.target.value))}
                        className="w-24 px-2 py-1 border border-ocean-200 rounded text-sm"
                        min="0"
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        value={product.stock}
                        onChange={(e) => handleQuickUpdate(product._id, 'stock', parseFloat(e.target.value))}
                        className={`w-20 px-2 py-1 border rounded text-sm ${
                          product.stock <= 5 ? 'border-red-300 bg-red-50' : 'border-ocean-200'
                        }`}
                        min="0"
                        step="0.5"
                      />
                    </td>
                    <td className="p-4">
                      <span className={`badge ${
                        product.stock === 0 ? 'badge-danger' :
                        product.stock <= 5 ? 'badge-warning' :
                        'badge-success'
                      }`}>
                        {product.stock === 0 ? 'Out' : product.stock <= 5 ? 'Low' : 'In Stock'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-ocean-500 hover:text-ocean-700"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="p-2 text-coral-500 hover:text-coral-700"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProducts.length === 0 && (
            <div className="p-8 text-center text-ocean-500">
              No products found
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminProducts;
