'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Star, RefreshCw } from 'lucide-react';
import ContentDisplay from './ContentDisplay';

interface GeneratePoemProps {
  user: any;
  setUser: (user: any) => void;
}

export default function GeneratePoem({ user, setUser }: GeneratePoemProps) {
  const [input, setInput] = useState('');
  const [style, setStyle] = useState('');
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
      const res = await fetch('/api/generate/poem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ input, style, length }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate poem');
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
        <Sparkles className="h-6 w-6 text-primary-600" />
        <h3 className="text-2xl font-bold text-gray-900">Generate a Poem</h3>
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
            placeholder="e.g., sunset, love, ocean..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="style" className="block text-sm font-medium text-gray-700 mb-2">
              Style (Optional)
            </label>
            <select
              id="style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Any style</option>
              <option value="romantic">Romantic</option>
              <option value="nature">Nature</option>
              <option value="haiku">Haiku</option>
              <option value="sonnet">Sonnet</option>
              <option value="free verse">Free Verse</option>
              <option value="rhyming">Rhyming</option>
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
              <option value="short">Short (4-8 lines)</option>
              <option value="medium">Medium (10-20 lines)</option>
              <option value="long">Long (20+ lines)</option>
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
              <Sparkles className="h-5 w-5" />
              <span>Generate Poem (1 credit)</span>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8">
          <ContentDisplay
            contentId={result.id}
            content={result.content}
            type="poem"
            onRefine={(refined) => setResult({ ...result, content: refined })}
          />
        </div>
      )}
    </div>
  );
}

