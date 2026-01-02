'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, BookOpen, Palette, LogOut, Heart, History, Star } from 'lucide-react';
import GeneratePoem from '@/components/GeneratePoem';
import GenerateStory from '@/components/GenerateStory';
import GenerateColoringBook from '@/components/GenerateColoringBook';
import ContentHistory from '@/components/ContentHistory';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'generate' | 'history'>('generate');
  const [contentType, setContentType] = useState<'poem' | 'story' | 'coloring_book'>('poem');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
        } else {
          router.push('/login');
        }
      })
      .catch(() => {
        router.push('/login');
      });
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Sparkles className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">PoemMyPoem</span>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Credits: <span className="font-semibold text-primary-600">{user.credits}</span>
              </div>
              <Link
                href="/subscription"
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-semibold"
              >
                Upgrade
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 transition flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'generate'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Generate
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === 'history'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <History className="h-4 w-4 inline mr-2" />
            History
          </button>
        </div>

        {activeTab === 'generate' && (
          <>
            {/* Content Type Selector */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What would you like to create?</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={() => setContentType('poem')}
                  className={`p-6 rounded-xl border-2 transition ${
                    contentType === 'poem'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <Sparkles className={`h-8 w-8 mb-2 ${contentType === 'poem' ? 'text-primary-600' : 'text-gray-400'}`} />
                  <h3 className="font-semibold text-gray-900">Poem</h3>
                  <p className="text-sm text-gray-600 mt-1">Beautiful, emotional poetry</p>
                </button>

                <button
                  onClick={() => setContentType('story')}
                  className={`p-6 rounded-xl border-2 transition ${
                    contentType === 'story'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <BookOpen className={`h-8 w-8 mb-2 ${contentType === 'story' ? 'text-primary-600' : 'text-gray-400'}`} />
                  <h3 className="font-semibold text-gray-900">Story</h3>
                  <p className="text-sm text-gray-600 mt-1">Captivating narratives</p>
                </button>

                <button
                  onClick={() => setContentType('coloring_book')}
                  className={`p-6 rounded-xl border-2 transition ${
                    contentType === 'coloring_book'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <Palette className={`h-8 w-8 mb-2 ${contentType === 'coloring_book' ? 'text-primary-600' : 'text-gray-400'}`} />
                  <h3 className="font-semibold text-gray-900">Coloring Book</h3>
                  <p className="text-sm text-gray-600 mt-1">Fun kids activities</p>
                </button>
              </div>
            </div>

            {/* Generation Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {contentType === 'poem' && <GeneratePoem user={user} setUser={setUser} />}
              {contentType === 'story' && <GenerateStory user={user} setUser={setUser} />}
              {contentType === 'coloring_book' && <GenerateColoringBook user={user} setUser={setUser} />}
            </div>
          </>
        )}

        {activeTab === 'history' && <ContentHistory />}
      </div>
    </div>
  );
}

