import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiClock } from 'react-icons/fi';
import { pagesAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Simple markdown-like parser for basic formatting
const parseContent = (content) => {
  if (!content) return '';

  // Convert markdown to HTML
  let html = content
    // Headers
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-ocean-800 mt-6 mb-2">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-ocean-900 mt-8 mb-3">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-ocean-900 mt-8 mb-4">$1</h1>')
    // Bold
    .replace(/\*\*(.*?)\*\*/gim, '<strong class="font-semibold">$1</strong>')
    // Italic
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    // Unordered lists
    .replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc list-inside text-ocean-700">$1</li>')
    // Ordered lists
    .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 list-decimal list-inside text-ocean-700">$1</li>')
    // Horizontal rules
    .replace(/^---$/gim, '<hr class="my-6 border-ocean-200" />')
    // Line breaks
    .replace(/\n\n/gim, '</p><p class="text-ocean-700 mb-4">')
    .replace(/\n/gim, '<br />');

  // Wrap in paragraph if not already wrapped
  if (!html.startsWith('<h') && !html.startsWith('<p')) {
    html = '<p class="text-ocean-700 mb-4">' + html + '</p>';
  }

  return html;
};

const ContentPage = () => {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await pagesAPI.getBySlug(slug);
        if (response.data.success) {
          setPage(response.data.data.page);
        }
      } catch (err) {
        console.error('Error fetching page:', err);
        setError('Page not found');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen bg-ocean-50 py-12">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-ocean-300 mb-4">404</h1>
            <p className="text-ocean-600 mb-6">Page not found</p>
            <Link to="/" className="btn-primary">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50">
      {/* Header */}
      <div className="bg-ocean-800 text-white py-12">
        <div className="container-custom">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-ocean-300 hover:text-white mb-4 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-3xl md:text-4xl font-display font-bold">
            {page.title}
          </h1>
          {page.updatedAt && (
            <p className="text-ocean-300 mt-2 flex items-center gap-2">
              <FiClock className="w-4 h-4" />
              Last updated: {new Date(page.updatedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto">
          <div className="card p-6 md:p-8">
            <div
              className="prose prose-ocean max-w-none"
              dangerouslySetInnerHTML={{ __html: parseContent(page.content) }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentPage;
