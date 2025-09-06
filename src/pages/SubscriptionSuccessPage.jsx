import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Crown, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

const SubscriptionSuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionData, setSessionData] = useState(null);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const sessionId = urlParams.get('session_id');

    if (!sessionId) {
      setError('Invalid checkout session. Please try again.');
      setLoading(false);
      return;
    }

    verifyCheckoutSession(sessionId);
  }, [location]);

  useEffect(() => {
    // Countdown timer for auto-redirect
    if (sessionData && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      navigate('/profile');
    }
  }, [countdown, sessionData, navigate]);

  const verifyCheckoutSession = async (sessionId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/subscription/verify/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setSessionData(data.session);
        
        // Simply update the user's premium status in localStorage
        setTimeout(() => {
          try {
            const currentUser = JSON.parse(localStorage.getItem('user'));
            if (currentUser) {
              // Set premium status to true
              currentUser.isPremium = true;
              // Set expiry to 1 month from now
              const premiumExpiry = new Date();
              premiumExpiry.setMonth(premiumExpiry.getMonth() + 1);
              currentUser.premiumExpiry = premiumExpiry.toISOString();
              
              // Update localStorage
              localStorage.setItem('user', JSON.stringify(currentUser));
              
              // Redirect to home page to see updated UI
              navigate('/');
            }
          } catch (error) {
            console.error('Error updating user premium status:', error);
            navigate('/');
          }
        }, 1000);
      } else {
        setError(data.message || 'Failed to verify checkout session');
      }
    } catch (err) {
      console.error('Error verifying checkout:', err);
      setError('Network error. Please contact support if the issue persists.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-amber-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Verifying your payment...</h2>
          <p className="text-slate-600">Please wait while we confirm your subscription.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full">
          <Card className="border-red-200">
            <CardHeader className="text-center">
              <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
              <CardTitle className="text-red-800">Payment Verification Failed</CardTitle>
              <CardDescription className="text-red-600">
                {error}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/subscription')}
                  className="w-full"
                >
                  Try Again
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/profile')}
                  className="w-full"
                >
                  Go to Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-lg w-full">
        <Card className="border-green-200 shadow-lg">
          <CardHeader className="text-center pb-6">
            <div className="relative">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <Crown className="h-6 w-6 text-amber-600 absolute top-0 right-1/2 translate-x-1/2 -translate-y-1" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-800 mb-2">
              🎉 Welcome to Premium!
            </CardTitle>
            <CardDescription className="text-lg text-slate-600">
              Your subscription has been activated successfully
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Payment Details */}
            {sessionData && (
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-semibold text-slate-800 mb-3">Payment Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Amount:</span>
                    <span className="font-medium">
                      ${(sessionData.amountTotal / 100).toFixed(2)} {sessionData.currency?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Email:</span>
                    <span className="font-medium">{sessionData.customerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Status:</span>
                    <span className="font-medium text-green-600 capitalize">
                      {sessionData.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Premium Benefits */}
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <h3 className="font-semibold text-amber-800 mb-3 flex items-center">
                <Crown className="h-5 w-5 mr-2" />
                Your Premium Benefits
              </h3>
              <ul className="space-y-2 text-sm text-amber-700">
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Full access to all books in the library
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Write reviews and rate books
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Comment and engage with other readers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Download books for offline reading
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Ad-free reading experience
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={() => navigate('/profile')}
                className="w-full bg-amber-600 hover:bg-amber-700"
              >
                Go to My Profile
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/')}
                className="w-full"
              >
                Start Reading Books
              </Button>
            </div>

            {/* Auto-redirect Notice */}
            <div className="text-center text-sm text-slate-600">
              You'll be automatically redirected to your profile in {countdown} seconds
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="text-center mt-6 text-sm text-slate-600">
          <p>
            Need help? Contact our{' '}
            <button
              onClick={() => navigate('/contact')}
              className="text-amber-600 hover:text-amber-700 underline"
            >
              support team
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionSuccessPage;