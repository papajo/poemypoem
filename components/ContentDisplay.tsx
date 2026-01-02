'use client';

import { useState } from 'react';
import { Heart, Star, RefreshCw, Loader2, Copy, Check } from 'lucide-react';

interface ContentDisplayProps {
  contentId: number;
  content: string | { description: string; scenes: string[] };
  type: 'poem' | 'story' | 'coloring_book';
  onRefine?: (refined: string | { description: string; scenes: string[] }) => void;
}

export default function ContentDisplay({ contentId, content, type, onRefine }: ContentDisplayProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [refineFeedback, setRefineFeedback] = useState('');
  const [refining, setRefining] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showRefine, setShowRefine] = useState(false);

  const handleFavorite = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/content/${contentId}/favorite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setIsFavorite(data.is_favorite);
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleReview = async () => {
    if (rating === 0) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/content/${contentId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, feedback }),
      });
      alert('Thank you for your review!');
      setRating(0);
      setFeedback('');
    } catch (err) {
      console.error('Error submitting review:', err);
    }
  };

  const handleRefine = async () => {
    if (!refineFeedback.trim()) {
      alert('Please provide feedback for refinement');
      return;
    }

    setRefining(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/content/${contentId}/refine`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ feedback: refineFeedback }),
      });

      const data = await res.json();
      if (res.ok && onRefine) {
        onRefine(data.content);
        setShowRefine(false);
        setRefineFeedback('');
        alert('Content refined successfully!');
      }
    } catch (err) {
      console.error('Error refining content:', err);
    } finally {
      setRefining(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = typeof content === 'string' 
      ? content 
      : `${content.description}\n\n${content.scenes.join('\n\n')}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const contentText = typeof content === 'string' ? content : content.description;
  const isColoringBook = type === 'coloring_book' && typeof content === 'object';

  return (
    <div className="bg-gray-50 rounded-xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-gray-900 capitalize">{type} Result</h4>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="p-2 text-gray-600 hover:text-gray-900 transition"
            title="Copy to clipboard"
          >
            {copied ? <Check className="h-5 w-5 text-green-600" /> : <Copy className="h-5 w-5" />}
          </button>
          <button
            onClick={handleFavorite}
            className={`p-2 transition ${isFavorite ? 'text-red-600' : 'text-gray-600 hover:text-red-600'}`}
            title="Add to favorites"
          >
            <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg p-6 border border-gray-200">
        {isColoringBook ? (
          <div>
            <h5 className="font-semibold text-gray-900 mb-3">Description</h5>
            <p className="text-gray-700 mb-6 whitespace-pre-wrap">{content.description}</p>
            <h5 className="font-semibold text-gray-900 mb-3">Scenes</h5>
            <ol className="list-decimal list-inside space-y-2">
              {content.scenes.map((scene, idx) => (
                <li key={idx} className="text-gray-700">{scene}</li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="text-gray-700 whitespace-pre-wrap">{contentText}</p>
        )}
      </div>

      {/* Review Section */}
      <div className="border-t border-gray-200 pt-4">
        <h5 className="font-semibold text-gray-900 mb-3">Rate this {type}</h5>
        <div className="flex items-center space-x-2 mb-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className={`transition ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              <Star className={`h-6 w-6 ${star <= rating ? 'fill-current' : ''}`} />
            </button>
          ))}
        </div>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Optional feedback..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          rows={3}
        />
        <button
          onClick={handleReview}
          disabled={rating === 0}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Submit Review
        </button>
      </div>

      {/* Refine Section */}
      <div className="border-t border-gray-200 pt-4">
        <button
          onClick={() => setShowRefine(!showRefine)}
          className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-semibold"
        >
          <RefreshCw className="h-5 w-5" />
          <span>Refine this {type}</span>
        </button>

        {showRefine && (
          <div className="mt-4 space-y-3">
            <textarea
              value={refineFeedback}
              onChange={(e) => setRefineFeedback(e.target.value)}
              placeholder="What would you like to change or improve?"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={4}
            />
            <div className="flex space-x-2">
              <button
                onClick={handleRefine}
                disabled={refining || !refineFeedback.trim()}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {refining ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Refining...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    <span>Refine (1 credit)</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setShowRefine(false);
                  setRefineFeedback('');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

