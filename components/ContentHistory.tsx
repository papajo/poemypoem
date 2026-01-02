'use client';

import { useState, useEffect } from 'react';
import { Heart, Sparkles, BookOpen, Palette, Star } from 'lucide-react';
import ContentDisplay from './ContentDisplay';

export default function ContentHistory() {
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'poem' | 'story' | 'coloring_book' | 'favorite'>('all');
  const [selectedContent, setSelectedContent] = useState<any>(null);

  useEffect(() => {
    fetchContent();
  }, [filter]);

  const fetchContent = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filter !== 'all') {
        if (filter === 'favorite') {
          params.append('favorite', 'true');
        } else {
          params.append('type', filter);
        }
      }

      const res = await fetch(`/api/content?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setContent(data.content || []);
      }
    } catch (err) {
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'poem':
        return <Sparkles className="h-5 w-5 text-primary-600" />;
      case 'story':
        return <BookOpen className="h-5 w-5 text-purple-600" />;
      case 'coloring_book':
        return <Palette className="h-5 w-5 text-pink-600" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading content...</p>
      </div>
    );
  }

  if (selectedContent) {
    return (
      <div>
        <button
          onClick={() => setSelectedContent(null)}
          className="mb-4 text-primary-600 hover:text-primary-700 font-semibold"
        >
          ← Back to History
        </button>
        <ContentDisplay
          contentId={selectedContent.id}
          content={
            selectedContent.type === 'coloring_book'
              ? JSON.parse(selectedContent.generated_content)
              : selectedContent.generated_content
          }
          type={selectedContent.type}
          onRefine={(refined) => {
            setSelectedContent({ ...selectedContent, generated_content: typeof refined === 'string' ? refined : JSON.stringify(refined) });
            fetchContent();
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Content History</h2>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(['all', 'poem', 'story', 'coloring_book', 'favorite'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {f === 'all' ? 'All' : f === 'favorite' ? 'Favorites' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Content List */}
      {content.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <p className="text-gray-600 text-lg">No content found. Start creating!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {content.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition cursor-pointer"
              onClick={() => setSelectedContent(item)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="mt-1">{getIcon(item.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900 capitalize">{item.type}</h3>
                      {item.is_favorite === 1 && (
                        <Heart className="h-4 w-4 text-red-600 fill-current" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Input: <span className="font-medium">{item.input_text}</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatDate(item.created_at)}
                    </p>
                    <div className="mt-3 text-sm text-gray-700 line-clamp-2">
                      {item.type === 'coloring_book'
                        ? JSON.parse(item.generated_content).description
                        : item.generated_content.substring(0, 200) + '...'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

