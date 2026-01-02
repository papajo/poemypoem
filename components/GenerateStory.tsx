'use client';

import { useState } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import ContentDisplay from './ContentDisplay';

interface GenerateStoryProps {
  user: any;
  setUser: (user: any) => void;
}

export default function GenerateStory({ user, setUser }: GenerateStoryProps) {
  const [input, setInput] = useState('');
  const [genre, setGenre] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [length, setLength] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setError('Please enter at least one word');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/generate/story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ input, genre, ageGroup, length }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate story');
        setLoading(false);
        return;
      }

      setResult(data);
      setUser({ ...user, credits: data.credits_remaining });
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center space-x-2 mb-6">
        <BookOpen className="h-6 w-6 text-primary-600" />
        <h3 className="text-2xl font-bold text-gray-900">Generate a Story</h3>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label htmlFor="input" className="block text-sm font-medium text-gray-700 mb-2">
            Input <span className="text-gray-500">(one word or more)</span>
          </label>
          <input
            id="input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., adventure, magic, friendship..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-gray-700 mb-2">
              Genre (Optional)
            </label>
            <select
              id="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any genre</option>
              <option value="fantasy">Fantasy</option>
              <option value="adventure">Adventure</option>
              <option value="mystery">Mystery</option>
              <option value="sci-fi">Sci-Fi</option>
              <option value="romance">Romance</option>
              <option value="comedy">Comedy</option>
            </select>
          </div>

          <div>
            <label htmlFor="ageGroup" className="block text-sm font-medium text-gray-700 mb-2">
              Age Group (Optional)
            </label>
            <select
              id="ageGroup"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any age</option>
              <option value="children">Children (5-10)</option>
              <option value="young adult">Young Adult (11-17)</option>
              <option value="adult">Adult (18+)</option>
            </select>
          </div>

          <div>
            <label htmlFor="length" className="block text-sm font-medium text-gray-700 mb-2">
              Length (Optional)
            </label>
            <select
              id="length"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any length</option>
              <option value="short">Short (1-2 pages)</option>
              <option value="medium">Medium (3-5 pages)</option>
              <option value="long">Long (5+ pages)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || user.credits < 1}
          className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <BookOpen className="h-5 w-5" />
              <span>Generate Story (1 credit)</span>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8">
          <ContentDisplay
            contentId={result.id}
            content={result.content}
            type="story"
            onRefine={(refined) => setResult({ ...result, content: refined })}
          />
        </div>
      )}
    </div>
  );
}

