import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';
import CategoryTabs from '../components/products/CategoryTabs';
import { ProductGridSkeleton } from '../components/common/LoadingSpinner';
import { productAPI, categoryAPI } from '../services/api';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
  { value: 'name_asc', label: 'Name: A to Z' },
];

const ProductsPage = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: categorySlug || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStock: searchParams.get('inStock') === 'true',
    sort: searchParams.get('sort') || 'featured',
    search: searchParams.get('search') || ''
  });

  // Fetch categories once
  useEffect(() => {
    categoryAPI.getAll()
      .then(res => setCategories(res.data.data.categories))
      .catch(err => console.error('Error fetching categories:', err));
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: 12,
        ...(filters.category && { category: filters.category }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.inStock && { inStock: 'true' }),
        ...(filters.sort && { sort: filters.sort }),
        ...(filters.search && { search: filters.search })
      };

      const response = await productAPI.getAll(params);
      setProducts(response.data.data.products);
      setPagination(prev => ({
        ...prev,
        ...response.data.data.pagination
      }));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.inStock) params.set('inStock', 'true');
    if (filters.sort !== 'featured') params.set('sort', filters.sort);
    if (filters.search) params.set('search', filters.search);

    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  // Update category from URL
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      category: categorySlug || ''
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [categorySlug]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      category: categorySlug || '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
      sort: 'featured',
      search: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const activeFiltersCount = [
    filters.minPrice,
    filters.maxPrice,
    filters.inStock
  ].filter(Boolean).length;

  const currentCategory = categories.find(c => c.slug === categorySlug);

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Header */}
      <div className="bg-white border-b border-ocean-100">
        <div className="container-custom py-6">
          <h1 className="text-3xl font-display font-bold text-ocean-900">
            {currentCategory ? currentCategory.name : filters.search ? `Search: "${filters.search}"` : 'All Products'}
          </h1>
          {currentCategory?.description && (
            <p className="text-ocean-600 mt-2">{currentCategory.description}</p>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <CategoryTabs
        categories={categories}
        activeCategory={categorySlug}
      />

      <div className="container-custom py-6">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {/* Filter Toggle (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-secondary flex items-center gap-2"
            >
              <FiFilter className="w-4 h-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 bg-ocean-600 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Results count */}
            <p className="text-ocean-600 text-sm">
              {pagination.total} {pagination.total === 1 ? 'product' : 'products'}
            </p>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange({ sort: e.target.value })}
              className="appearance-none bg-white border border-ocean-200 rounded-lg px-4 py-2 pr-10
                       text-sm text-ocean-700 focus:outline-none focus:ring-2 focus:ring-ocean-500"
            >
              {SORT_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ocean-500 pointer-events-none" />
          </div>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <aside className={`
            fixed lg:static inset-0 z-40 lg:z-auto
            ${showFilters ? 'block' : 'hidden'} lg:block
            lg:w-64 flex-shrink-0
          `}>
            {/* Mobile overlay */}
            <div
              className="lg:hidden fixed inset-0 bg-black/50"
              onClick={() => setShowFilters(false)}
            />

            {/* Filter panel */}
            <div className="fixed lg:static inset-y-0 left-0 w-[calc(100vw-3rem)] max-w-80 lg:w-full bg-white lg:bg-transparent
                          overflow-y-auto lg:overflow-visible z-50 lg:z-auto">
              {/* Mobile header */}
              <div className="lg:hidden flex items-center justify-between p-4 border-b border-ocean-100">
                <h2 className="font-bold text-ocean-900">Filters</h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-2 text-ocean-500"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <ProductFilters
                filters={filters}
                onChange={handleFilterChange}
                onClear={clearFilters}
              />
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1 min-w-0">
            {loading ? (
              <ProductGridSkeleton count={12} />
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🐟</div>
                <h3 className="text-xl font-bold text-ocean-800 mb-2">
                  No products found
                </h3>
                <p className="text-ocean-600 mb-6">
                  Try adjusting your filters or search query
                </p>
                <button onClick={clearFilters} className="btn-primary">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setPagination(prev => ({ ...prev, page }))}
                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                          page === pagination.page
                            ? 'bg-ocean-600 text-white'
                            : 'bg-white text-ocean-700 hover:bg-ocean-100'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
