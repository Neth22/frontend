import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  IdCard, 
  MapPin,
  ArrowLeft,
  Check
} from "lucide-react";

const SignupPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [onboardingPreferences, setOnboardingPreferences] = useState(null);

  const [signUpData, setSignUpData] = useState({
    userName: "",
    email: "",
    nic: "",
    phoneNumber: "",
    gender: "",
    userAddress: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false
  });

  // Load onboarding preferences from sessionStorage
  useEffect(() => {
    const preferences = sessionStorage.getItem('onboardingPreferences');
    if (preferences) {
      setOnboardingPreferences(JSON.parse(preferences));
    }
  }, []);

  const handleInputChange = (field, value) => {
    setSignUpData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const { userName, email, nic, phoneNumber, gender, password, confirmPassword, agreeTerms } = signUpData;
    
    if (!userName || !email || !nic || !phoneNumber || !gender || !password || !confirmPassword) {
      alert('Please fill in all required fields');
      return false;
    }
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return false;
    }
    
    if (!agreeTerms) {
      alert('Please agree to the Terms of Service and Privacy Policy');
      return false;
    }
    
    // Basic NIC validation for Sri Lankan format
    if (nic.length !== 10 && nic.length !== 12) {
      alert('Please enter a valid NIC number');
      return false;
    }
    
    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const registrationData = {
        userName: signUpData.userName,
        email: signUpData.email,
        nic: signUpData.nic,
        phoneNumber: signUpData.phoneNumber,
        gender: signUpData.gender,
        userAddress: signUpData.userAddress,
        password: signUpData.password,
        preferences: onboardingPreferences || {
          selectedGenres: [],
          readingGoal: "",
          experienceLevel: ""
        }
      };

      const response = await fetch('http://localhost:3000/api/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData)
      });

      const result = await response.json();

      if (response.ok) {
        // Clear stored preferences
        sessionStorage.removeItem('onboardingPreferences');
        
        // Show success message and redirect
        alert('Account created successfully! You can now sign in with your credentials.');
        navigate('/', { replace: true });
      } else {
        alert(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-t-lg">
          <div className="flex items-center">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors mr-3"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-2xl font-bold">Complete Your Registration</h1>
          </div>
        </div>

        {/* Onboarding Summary */}
        {onboardingPreferences && (
          <div className="p-6 bg-amber-50 border-b">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center">
              <Check className="h-5 w-5 text-green-600 mr-2" />
              Your Reading Preferences
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-slate-700">Genres:</span>
                <p className="text-slate-600">{onboardingPreferences.selectedGenres?.join(', ') || 'None selected'}</p>
              </div>
              <div>
                <span className="font-medium text-slate-700">Reading Goal:</span>
                <p className="text-slate-600">{onboardingPreferences.readingGoal || 'Not specified'}</p>
              </div>
              <div>
                <span className="font-medium text-slate-700">Experience:</span>
                <p className="text-slate-600">{onboardingPreferences.experienceLevel || 'Not specified'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Registration Form */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Personal Information</h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={signUpData.userName}
                      onChange={(e) => handleInputChange('userName', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={signUpData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    NIC Number *
                  </label>
                  <div className="relative">
                    <IdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={signUpData.nic}
                      onChange={(e) => handleInputChange('nic', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Enter your NIC number"
                      maxLength="12"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">10 or 12 digit NIC number</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={signUpData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Gender *
                  </label>
                  <select
                    required
                    value={signUpData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address (Optional)
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      value={signUpData.userAddress}
                      onChange={(e) => handleInputChange('userAddress', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Enter your address"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Security */}
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Account Security</h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={signUpData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={signUpData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-amber-600 focus:border-amber-600 outline-none transition-colors"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {signUpData.password && signUpData.confirmPassword && signUpData.password !== signUpData.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">Passwords do not match</p>
                  )}
                </div>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start">
              <input
                type="checkbox"
                required
                checked={signUpData.agreeTerms}
                onChange={(e) => handleInputChange('agreeTerms', e.target.checked)}
                className="h-4 w-4 text-amber-600 focus:ring-amber-600 border-slate-300 rounded mt-1"
              />
              <span className="ml-2 text-sm text-slate-600">
                I agree to the{" "}
                <button type="button" className="text-amber-600 hover:text-amber-700 font-medium">
                  Terms of Service
                </button>{" "}
                and{" "}
                <button type="button" className="text-amber-600 hover:text-amber-700 font-medium">
                  Privacy Policy
                </button>
              </span>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                onClick={handleSignUp}
                disabled={isLoading || signUpData.password !== signUpData.confirmPassword || !signUpData.agreeTerms}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 px-4 rounded-md transition-colors font-medium"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </div>

            {/* Sign In Link */}
            <div className="text-center pt-4 border-t">
              <span className="text-sm text-slate-600">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  Sign in here
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;