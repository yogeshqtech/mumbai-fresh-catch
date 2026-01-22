import { FiX } from 'react-icons/fi';

const ProductFilters = ({ filters, onChange, onClear }) => {
  const handlePriceChange = (field, value) => {
    // Only allow numbers
    const numValue = value.replace(/[^0-9]/g, '');
    onChange({ [field]: numValue });
  };

  const hasActiveFilters = filters.minPrice || filters.maxPrice || filters.inStock;

  return (
    <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm lg:shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-ocean-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="text-sm text-coral-600 hover:text-coral-700 flex items-center gap-1"
          >
            <FiX className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-ocean-700 mb-2">
          Price Range (₹)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={filters.minPrice}
            onChange={(e) => handlePriceChange('minPrice', e.target.value)}
            placeholder="Min"
            className="w-full px-3 py-2 border border-ocean-200 rounded-lg text-sm
                     focus:outline-none focus:ring-2 focus:ring-ocean-500"
          />
          <span className="text-ocean-400">-</span>
          <input
            type="text"
            value={filters.maxPrice}
            onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
            placeholder="Max"
            className="w-full px-3 py-2 border border-ocean-200 rounded-lg text-sm
                     focus:outline-none focus:ring-2 focus:ring-ocean-500"
          />
        </div>

        {/* Quick price filters */}
        <div className="flex flex-wrap gap-2 mt-2">
          {[
            { label: 'Under ₹300', min: '', max: '300' },
            { label: '₹300-600', min: '300', max: '600' },
            { label: '₹600-1000', min: '600', max: '1000' },
            { label: 'Above ₹1000', min: '1000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => onChange({ minPrice: preset.min, maxPrice: preset.max })}
              className={`text-xs px-2 py-1 rounded-full transition-colors ${
                filters.minPrice === preset.min && filters.maxPrice === preset.max
                  ? 'bg-ocean-600 text-white'
                  : 'bg-ocean-100 text-ocean-600 hover:bg-ocean-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-ocean-700 mb-2">
          Availability
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => onChange({ inStock: e.target.checked })}
            className="w-4 h-4 text-ocean-600 border-ocean-300 rounded
                     focus:ring-ocean-500"
          />
          <span className="text-sm text-ocean-700">In Stock Only</span>
        </label>
      </div>

      {/* Popular Tags */}
      <div>
        <label className="block text-sm font-medium text-ocean-700 mb-2">
          Popular
        </label>
        <div className="flex flex-wrap gap-2">
          {['Bombay Duck', 'Pomfret', 'Prawns', 'Surmai', 'Crabs'].map((tag) => (
            <button
              key={tag}
              onClick={() => onChange({ search: tag })}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                filters.search === tag
                  ? 'bg-ocean-600 text-white'
                  : 'bg-ocean-50 text-ocean-600 hover:bg-ocean-100'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
