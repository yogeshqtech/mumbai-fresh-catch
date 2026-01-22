import { Link, useLocation } from 'react-router-dom';

const CategoryTabs = ({ categories, activeCategory }) => {
  const location = useLocation();
  const isAllProducts = location.pathname === '/products' && !activeCategory;

  return (
    <div className="bg-white border-b border-ocean-100 overflow-x-auto scrollbar-hide">
      <div className="container-custom">
        <div className="flex gap-1 py-2 min-w-max">
          {/* All Products Tab */}
          <Link
            to="/products"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              isAllProducts
                ? 'bg-ocean-600 text-white'
                : 'text-ocean-600 hover:bg-ocean-50'
            }`}
          >
            All Products
          </Link>

          {/* Category Tabs */}
          {categories.map((category) => (
            <Link
              key={category._id}
              to={`/category/${category.slug}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeCategory === category.slug
                  ? 'bg-ocean-600 text-white'
                  : 'text-ocean-600 hover:bg-ocean-50'
              }`}
            >
              {category.name}
              {category.productCount > 0 && (
                <span className={`ml-1 text-xs ${
                  activeCategory === category.slug
                    ? 'text-ocean-200'
                    : 'text-ocean-400'
                }`}>
                  ({category.productCount})
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
