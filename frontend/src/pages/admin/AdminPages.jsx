import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiEye, FiSave, FiX, FiPlus, FiTrash2, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { FaFish } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminPages = () => {
  const { logout } = useAuth();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    metaDescription: '',
    isActive: true
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getPages();
      if (response.data.success) {
        setPages(response.data.data.pages);
      }
    } catch (error) {
      console.error('Error fetching pages:', error);
      toast.error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (page) => {
    try {
      const response = await adminAPI.getPageBySlug(page.slug);
      if (response.data.success) {
        const pageData = response.data.data.page;
        setFormData({
          title: pageData.title,
          slug: pageData.slug,
          content: pageData.content,
          metaDescription: pageData.metaDescription || '',
          isActive: pageData.isActive
        });
        setEditingPage(pageData);
      }
    } catch (error) {
      toast.error('Failed to load page');
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.content) {
      toast.error('Title and content are required');
      return;
    }

    setSaving(true);
    try {
      if (editingPage) {
        await adminAPI.updatePage(editingPage.slug, formData);
        toast.success('Page updated successfully');
      } else {
        await adminAPI.createPage(formData);
        toast.success('Page created successfully');
      }
      await fetchPages();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save page');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (page) => {
    try {
      await adminAPI.updatePage(page.slug, { isActive: !page.isActive });
      setPages(pages.map(p =>
        p.slug === page.slug ? { ...p, isActive: !p.isActive } : p
      ));
      toast.success(`Page ${!page.isActive ? 'activated' : 'deactivated'}`);
    } catch (error) {
      toast.error('Failed to update page status');
    }
  };

  const handleDelete = async (page) => {
    if (!window.confirm(`Are you sure you want to delete "${page.title}"?`)) {
      return;
    }

    try {
      await adminAPI.deletePage(page.slug);
      setPages(pages.filter(p => p.slug !== page.slug));
      toast.success('Page deleted');
    } catch (error) {
      toast.error('Failed to delete page');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      content: '',
      metaDescription: '',
      isActive: true
    });
    setEditingPage(null);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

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
              <h1 className="text-xl font-bold">Page Management</h1>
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
            <Link to="/admin/customers" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Customers
            </Link>
            <Link to="/admin/pages" className="px-4 py-3 text-sm font-medium text-ocean-900 border-b-2 border-ocean-600">
              Pages
            </Link>
            <Link to="/admin/settings" className="px-4 py-3 text-sm font-medium text-ocean-600 hover:text-ocean-900">
              Settings
            </Link>
          </div>
        </div>
      </nav>

      <main className="container-custom py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Pages List */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="p-4 border-b border-ocean-100 flex justify-between items-center">
                <h2 className="font-bold text-ocean-900">Pages</h2>
                <button
                  onClick={resetForm}
                  className="text-ocean-600 hover:text-ocean-900 p-1"
                  title="Create New Page"
                >
                  <FiPlus className="w-5 h-5" />
                </button>
              </div>

              <div className="divide-y divide-ocean-100">
                {pages.map((page) => (
                  <div
                    key={page.slug}
                    className={`p-4 hover:bg-ocean-50 cursor-pointer ${
                      editingPage?.slug === page.slug ? 'bg-ocean-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1" onClick={() => handleEdit(page)}>
                        <h3 className="font-medium text-ocean-900">{page.title}</h3>
                        <p className="text-sm text-ocean-500">/{page.slug}</p>
                        <p className="text-xs text-ocean-400 mt-1">
                          Updated: {formatDate(page.updatedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleActive(page)}
                          className={`p-1 ${page.isActive ? 'text-green-600' : 'text-gray-400'}`}
                          title={page.isActive ? 'Active' : 'Inactive'}
                        >
                          {page.isActive ? (
                            <FiToggleRight className="w-5 h-5" />
                          ) : (
                            <FiToggleLeft className="w-5 h-5" />
                          )}
                        </button>
                        <a
                          href={`/page/${page.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 text-ocean-500 hover:text-ocean-700"
                          title="View Page"
                        >
                          <FiEye className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleDelete(page)}
                          className="p-1 text-red-500 hover:text-red-700"
                          title="Delete Page"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Editor */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="p-4 border-b border-ocean-100">
                <h2 className="font-bold text-ocean-900">
                  {editingPage ? `Edit: ${editingPage.title}` : 'Create New Page'}
                </h2>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">
                      Page Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Privacy Policy"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ocean-700 mb-1">
                      URL Slug *
                    </label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')
                      })}
                      className="input-field"
                      placeholder="e.g., privacy-policy"
                      disabled={!!editingPage}
                    />
                    {editingPage && (
                      <p className="text-xs text-ocean-500 mt-1">Slug cannot be changed after creation</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Meta Description
                  </label>
                  <input
                    type="text"
                    value={formData.metaDescription}
                    onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    className="input-field"
                    placeholder="Brief description for search engines"
                    maxLength={160}
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    {formData.metaDescription.length}/160 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ocean-700 mb-1">
                    Content * (Markdown supported)
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="input-field font-mono text-sm"
                    rows={20}
                    placeholder="# Page Title

## Section Heading

Your content here. You can use:
- **bold text**
- *italic text*
- Lists with dashes
- ### Subheadings"
                  />
                  <p className="text-xs text-ocean-500 mt-1">
                    Use # for headings, ** for bold, * for italic, - for lists
                  </p>
                </div>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-ocean-600"
                  />
                  <span className="text-sm text-ocean-700">Page is active (visible to public)</span>
                </label>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary flex items-center gap-2"
                  >
                    <FiSave className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Page'}
                  </button>
                  {editingPage && (
                    <button
                      onClick={resetForm}
                      className="btn-secondary flex items-center gap-2"
                    >
                      <FiX className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPages;
