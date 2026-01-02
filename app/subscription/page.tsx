'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Check, Zap } from 'lucide-react';

export default function SubscriptionPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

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

  const plans = [
    {
      name: 'Free',
      tier: 'free',
      price: 0,
      credits: 10,
      features: ['Basic content generation', 'Limited credits', 'Standard support'],
      popular: false,
    },
    {
      name: 'Pro',
      tier: 'pro',
      price: 9.99,
      credits: 100,
      features: ['Unlimited content generation', 'Priority support', 'Advanced fine-tuning', '100 credits/month'],
      popular: true,
    },
    {
      name: 'Premium',
      tier: 'premium',
      price: 19.99,
      credits: 500,
      features: ['Unlimited everything', 'Priority support', 'Advanced fine-tuning', 'Bulk generation', '500 credits/month'],
      popular: false,
    },
  ];

  const handleUpgrade = (tier: string) => {
    // In a real app, this would integrate with a payment provider like Stripe
    alert(`Upgrade to ${tier} plan - Payment integration would go here. For now, this is a demo.`);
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
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Sparkles className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">PoemMyPoem</span>
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 text-gray-700 hover:text-gray-900 transition"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600">Upgrade to get more credits and features</p>
          <div className="mt-4 inline-flex items-center space-x-2 bg-primary-50 px-4 py-2 rounded-lg">
            <Zap className="h-5 w-5 text-primary-600" />
            <span className="text-sm font-semibold text-primary-900">
              Current Credits: {user.credits}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.tier}
              className={`bg-white rounded-2xl shadow-lg p-8 ${
                plan.popular ? 'ring-2 ring-primary-600 scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="bg-primary-600 text-white text-sm font-semibold px-3 py-1 rounded-full inline-block mb-4">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                {plan.price > 0 && (
                  <span className="text-gray-600">/month</span>
                )}
              </div>
              <div className="mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="h-5 w-5 text-primary-600" />
                  <span className="font-semibold text-gray-900">{plan.credits} Credits</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start">
                    <Check className="h-5 w-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleUpgrade(plan.tier)}
                disabled={user.subscription_tier === plan.tier}
                className={`w-full py-3 rounded-lg font-semibold transition ${
                  plan.popular
                    ? 'bg-primary-600 text-white hover:bg-primary-700'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {user.subscription_tier === plan.tier ? 'Current Plan' : plan.price === 0 ? 'Current' : 'Upgrade'}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">How Credits Work</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">What Uses Credits?</h4>
              <ul className="space-y-2 text-gray-700">
                <li>• Generating a poem (1 credit)</li>
                <li>• Generating a story (1 credit)</li>
                <li>• Generating a coloring book (1 credit)</li>
                <li>• Refining content (1 credit)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Getting More Credits</h4>
              <ul className="space-y-2 text-gray-700">
                <li>• Upgrade to Pro or Premium plans</li>
                <li>• Credits refresh monthly on subscription plans</li>
                <li>• Free tier gets 10 credits on signup</li>
                <li>• Additional credits can be purchased (coming soon)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

