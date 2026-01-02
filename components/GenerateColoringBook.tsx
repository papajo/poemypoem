'use client';

import { useState } from 'react';
import { Palette, Loader2 } from 'lucide-react';
import ContentDisplay from './ContentDisplay';

interface GenerateColoringBookProps {
  user: any;
  setUser: (user: any) => void;
}

export default function GenerateColoringBook({ user, setUser }: GenerateColoringBookProps) {
  const [input, setInput] = useState('');
  const [theme, setTheme] = useState('');
  const [complexity, setComplexity] = useState('');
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
      const res = await fetch('/api/generate/coloring-book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ input, theme, complexity }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate coloring book');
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
        <Palette className="h-6 w-6 text-primary-600" />
        <h3 className="text-2xl font-bold text-gray-900">Generate a Coloring Book</h3>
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
            placeholder="e.g., animals, space, princess..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-2">
              Theme (Optional)
            </label>
            <select
              id="theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any theme</option>
              <option value="animals">Animals</option>
              <option value="nature">Nature</option>
              <option value="fantasy">Fantasy</option>
              <option value="vehicles">Vehicles</option>
              <option value="characters">Characters</option>
            </select>
          </div>

          <div>
            <label htmlFor="complexity" className="block text-sm font-medium text-gray-700 mb-2">
              Complexity (Optional)
            </label>
            <select
              id="complexity"
              value={complexity}
              onChange={(e) => setComplexity(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any complexity</option>
              <option value="simple">Simple (ages 3-5)</option>
              <option value="medium">Medium (ages 6-8)</option>
              <option value="detailed">Detailed (ages 9+)</option>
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
              <Palette className="h-5 w-5" />
              <span>Generate Coloring Book (1 credit)</span>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8">
          <ContentDisplay
            contentId={result.id}
            content={result.content}
            type="coloring_book"
            onRefine={(refined) => setResult({ ...result, content: refined })}
          />
        </div>
      )}
    </div>
  );
}

