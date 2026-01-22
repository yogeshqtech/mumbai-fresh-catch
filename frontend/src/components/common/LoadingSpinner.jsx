import { FaFish } from 'react-icons/fa';

const LoadingSpinner = ({ size = 'md', text = '', className = '' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="relative">
        <FaFish
          className={`${sizeClasses[size]} text-ocean-500 animate-float`}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${sizeClasses[size]} border-2 border-ocean-200 border-t-ocean-500 rounded-full animate-spin`} />
        </div>
      </div>
      {text && (
        <p className="text-ocean-600 text-sm font-medium animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
};

// Full page loading state
export const PageLoader = ({ text = 'Loading...' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ocean-50">
      <LoadingSpinner size="xl" text={text} />
    </div>
  );
};

// Skeleton loader for cards
export const CardSkeleton = () => {
  return (
    <div className="card p-4 animate-pulse">
      <div className="aspect-square bg-ocean-100 rounded-lg mb-4" />
      <div className="h-4 bg-ocean-100 rounded w-3/4 mb-2" />
      <div className="h-3 bg-ocean-100 rounded w-1/2 mb-4" />
      <div className="flex justify-between items-center">
        <div className="h-6 bg-ocean-100 rounded w-1/3" />
        <div className="h-10 bg-ocean-100 rounded w-1/3" />
      </div>
    </div>
  );
};

// Skeleton loader for product grid
export const ProductGridSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
};

// Inline loading indicator
export const InlineLoader = ({ text = 'Loading' }) => {
  return (
    <span className="inline-flex items-center gap-2 text-ocean-600">
      <span className="w-4 h-4 border-2 border-ocean-200 border-t-ocean-500 rounded-full animate-spin" />
      <span className="text-sm">{text}</span>
    </span>
  );
};

export default LoadingSpinner;
