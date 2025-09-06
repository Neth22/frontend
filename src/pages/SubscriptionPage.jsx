import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, Check, X, Loader2, AlertCircle } from 'lucide-react';

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [error, setError] = useState(null);
  const [canceled, setCanceled] = useState(false);

  useEffect(() => {
    // Check if user was redirected from canceled payment
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('canceled') === 'true') {
      setCanceled(true);
    }

    // Fetch current subscription status
    fetchSubscriptionStatus();
  }, [location]);

  const fetchSubscriptionStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      const response = await fetch('http://localhost:3000/api/subscription/status', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSubscriptionStatus(data.subscription);
      }
    } catch (err) {
      console.error('Error fetching subscription status:', err);
    }
  };

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      const response = await fetch('http://localhost:3000/api/subscription/create-checkout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // You can pass a specific priceId here if you have multiple plans
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Redirect to Stripe checkout
        window.location.href = data.checkoutUrl;
      } else {
        setError(data.message || 'Failed to create checkout session');
      }
    } catch (err) {
      console.error('Error creating checkout:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your premium subscription? You will lose access to premium features at the end of your current billing period.')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      // First get subscription status to find the subscription ID
      const statusResponse = await fetch('http://localhost:3000/api/subscription/status', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const statusData = await statusResponse.json();
      
      if (statusData.success && statusData.subscription.subscriptions.length > 0) {
        const subscriptionId = statusData.subscription.subscriptions[0].id;
        
        const response = await fetch('http://localhost:3000/api/subscription/cancel', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subscriptionId: subscriptionId
          }),
        });

        const data = await response.json();

        if (data.success) {
          alert('Your subscription has been canceled. You will retain premium access until the end of your current billing period.');
          // Refresh the page to show updated status
          window.location.reload();
        } else {
          setError(data.message || 'Failed to cancel subscription');
        }
      } else {
        setError('No active subscription found');
      }
    } catch (err) {
      console.error('Error canceling subscription:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      name: 'Full Book Access',
      free: '15 pages preview only',
      premium: 'Complete book reading',
      icon: '📖'
    },
    {
      name: 'Book Reviews & Ratings',
      free: false,
      premium: true,
      icon: '⭐'
    },
    {
      name: 'Comment on Books',
      free: false,
      premium: true,
      icon: '💬'
    },
    {
      name: 'AI Emotion Detection',
      free: true,
      premium: true,
      icon: '🤖'
    },
    {
      name: 'Personalized Recommendations',
      free: true,
      premium: true,
      icon: '🎯'
    },
    {
      name: 'Book Downloads',
      free: false,
      premium: true,
      icon: '⬇️'
    },
    {
      name: 'Ad-free Experience',
      free: false,
      premium: true,
      icon: '🚫'
    },
    {
      name: 'Priority Support',
      free: false,
      premium: true,
      icon: '🎧'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-4">
            <Crown className="h-12 w-12 text-amber-600 mr-3" />
            <h1 className="text-4xl font-bold text-slate-800">Premium Membership</h1>
          </div>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Unlock the complete library experience with unlimited access to all books and premium features
          </p>
        </div>

        {/* Canceled Payment Alert */}
        {canceled && (
          <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
            <p className="text-yellow-800">
              Payment was canceled. You can try again anytime.
            </p>
          </div>
        )}

        {/* Current Status */}
        {subscriptionStatus && (
          <div className="mb-8 p-4 bg-white rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">Current Status</h3>
                <p className="text-slate-600">
                  {subscriptionStatus.isPremium ? (
                    <>
                      Premium Member 
                      {subscriptionStatus.premiumExpiry && (
                        <span className="text-sm ml-2">
                          (expires {new Date(subscriptionStatus.premiumExpiry).toLocaleDateString()})
                        </span>
                      )}
                    </>
                  ) : (
                    'Free Member'
                  )}
                </p>
              </div>
              <Badge variant={subscriptionStatus.isPremium ? 'default' : 'secondary'}>
                {subscriptionStatus.isPremium ? 'Premium' : 'Free'}
              </Badge>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Free Plan */}
          <Card className="border-2 border-slate-200">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl font-bold text-slate-800">Free</CardTitle>
              <div className="text-4xl font-bold text-slate-600 mb-2">LKR 0</div>
              <CardDescription className="text-lg">Perfect for casual readers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {features.map((feature) => (
                  <div key={feature.name} className="flex items-center">
                    <span className="text-lg mr-3">{feature.icon}</span>
                    <div className="flex-1">
                      <span className="text-slate-700">{feature.name}</span>
                    </div>
                    <div className="text-right">
                      {typeof feature.free === 'boolean' ? (
                        feature.free ? (
                          <Check className="h-5 w-5 text-green-600" />
                        ) : (
                          <X className="h-5 w-5 text-slate-400" />
                        )
                      ) : (
                        <span className="text-sm text-slate-500">{feature.free}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full mt-8"
                onClick={() => navigate('/')}
              >
                Continue with Free
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="border-2 border-amber-400 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-amber-600 text-white px-4 py-1 text-sm font-semibold">
              Recommended
            </div>
            <CardHeader className="text-center pb-8">
              <div className="flex justify-center items-center mb-2">
                <Crown className="h-6 w-6 text-amber-600 mr-2" />
                <CardTitle className="text-2xl font-bold text-slate-800">Premium</CardTitle>
              </div>
              <div className="text-4xl font-bold text-amber-600 mb-2">
                LKR 2,500
                <span className="text-lg font-normal text-slate-600">/month</span>
              </div>
              <CardDescription className="text-lg">Full library access & premium features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {features.map((feature) => (
                  <div key={feature.name} className="flex items-center">
                    <span className="text-lg mr-3">{feature.icon}</span>
                    <div className="flex-1">
                      <span className="text-slate-700">{feature.name}</span>
                    </div>
                    <div className="text-right">
                      {typeof feature.premium === 'boolean' ? (
                        feature.premium ? (
                          <Check className="h-5 w-5 text-green-600" />
                        ) : (
                          <X className="h-5 w-5 text-slate-400" />
                        )
                      ) : (
                        <span className="text-sm text-green-600 font-medium">{feature.premium}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {subscriptionStatus?.isPremium ? (
                <div className="space-y-3 mt-8">
                  <div className="text-center">
                    {subscriptionStatus.subscriptions?.[0]?.cancelAtPeriodEnd ? (
                      <div className="text-orange-600 font-medium mb-2">⚠ Subscription Canceled</div>
                    ) : (
                      <div className="text-green-600 font-medium mb-2">✓ Active Premium Subscription</div>
                    )}
                    {subscriptionStatus.premiumExpiry && (
                      <div className="text-sm text-slate-500">
                        {subscriptionStatus.subscriptions?.[0]?.cancelAtPeriodEnd ? (
                          <>Access expires: {new Date(subscriptionStatus.premiumExpiry).toLocaleDateString()}</>
                        ) : (
                          <>Renews: {new Date(subscriptionStatus.premiumExpiry).toLocaleDateString()}</>
                        )}
                      </div>
                    )}
                    {subscriptionStatus.subscriptions?.[0]?.cancelAtPeriodEnd && (
                      <div className="text-sm text-orange-600 mt-2">
                        Your subscription will not renew. You'll retain premium access until the expiry date above.
                      </div>
                    )}
                  </div>
                  {!subscriptionStatus.subscriptions?.[0]?.cancelAtPeriodEnd && (
                    <Button
                      variant="outline"
                      className="w-full border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
                      onClick={handleCancelSubscription}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Canceling...
                        </>
                      ) : (
                        'Cancel Subscription'
                      )}
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  className="w-full mt-8 bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={handleSubscribe}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating checkout...
                    </>
                  ) : (
                    'Upgrade to Premium'
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">Can I cancel anytime?</h3>
              <p className="text-slate-600">Yes, you can cancel your subscription at any time. You'll continue to have premium access until the end of your current billing period.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">What payment methods do you accept?</h3>
              <p className="text-slate-600">We accept all major credit cards, debit cards, and digital wallets through Stripe's secure payment processing.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">Is there a free trial?</h3>
              <p className="text-slate-600">Yes! Free users can preview the first 15 pages of any book. Upgrade to premium for full access to our entire library.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">How does billing work?</h3>
              <p className="text-slate-600">You'll be billed monthly at $9.99/month. All billing is handled securely through Stripe, and you'll receive email receipts.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;