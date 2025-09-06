import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import About from "./pages/About";
import Footer from "./components/Footer";
import Contact from "./pages/ContactUsPage";
import OnboardingPage from "./pages/OnboardingPage";
import SignupPage from "./pages/SignupPage";
import AdminPanel from "./pages/AdminPanel";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import BrowseBooks from "./pages/BrowseBooks";
import BlogPage from "./pages/BlogPage";
import BlogPostView from "./pages/BlogPostView";
import PDFReader from "./components/PDFReader";
import Profile from "./pages/Profile";
import SubscriptionPage from "./pages/SubscriptionPage";
import SubscriptionSuccessPage from "./pages/SubscriptionSuccessPage";
import { Divide } from "lucide-react";

function App() {
  const [user, setUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on app load
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    const adminToken = localStorage.getItem('adminToken');
    const adminUserData = localStorage.getItem('adminUser');
    
    // Check for regular user session
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    // Check for admin session
    if (adminToken && adminUserData) {
      try {
        const parsedAdminUser = JSON.parse(adminUserData);
        setAdminUser(parsedAdminUser);
      } catch (error) {
        console.error('Error parsing stored admin data:', error);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
      }
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleAdminLogin = (adminUserData) => {
    setAdminUser(adminUserData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAdminUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Route guard function
  const ProtectedUserRoute = ({ children }) => {
    // Redirect admin/counselor users to admin dashboard
    if (user && (user.role === 'ADMIN' || user.role === 'COUNSELOR')) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    // Redirect admin users (from admin login) to admin dashboard
    if (adminUser) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return children;
  };

  const ProtectedAdminRoute = ({ children }) => {
    // Allow access only for admin/counselor users
    if (!adminUser || (adminUser.role !== 'ADMIN' && adminUser.role !== 'COUNSELOR')) {
      return <AdminLogin onAdminLogin={handleAdminLogin} />;
    }
    return children;
  };

  return (
    <Routes>
      {/* Admin Routes - Protected */}
      <Route 
        path="/admin/login" 
        element={
          // Redirect if already logged in (either admin or regular user)
          adminUser || user ? (
            <Navigate to={adminUser ? "/admin/dashboard" : "/"} replace />
          ) : (
            <AdminLogin onAdminLogin={handleAdminLogin} />
          )
        } 
      />
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedAdminRoute>
            <AdminDashboard adminUser={adminUser} onAdminLogout={handleAdminLogout} />
          </ProtectedAdminRoute>
        } 
      />
      
      {/* Admin panel route - Redirect to dashboard */}
      <Route 
        path="/adminpanel" 
        element={<Navigate to="/admin/dashboard" replace />} 
      />

      {/* Main Application Routes - Protected from admin users */}
      <Route
        path="/*"
        element={
          <ProtectedUserRoute>
            <div>
              <Header user={user || adminUser} onLogin={handleLogin} onLogout={user ? handleLogout : handleAdminLogout} />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/browse" element={<BrowseBooks />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostView />} />
                <Route path="/read/:bookId" element={<PDFReader />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route 
                  path="/profile" 
                  element={
                    user ? <Profile /> : <Navigate to="/" replace />
                  } 
                />
                <Route 
                  path="/subscription" 
                  element={
                    user ? <SubscriptionPage /> : <Navigate to="/" replace />
                  } 
                />
                <Route 
                  path="/subscription/success" 
                  element={
                    user ? <SubscriptionSuccessPage /> : <Navigate to="/" replace />
                  } 
                />
              </Routes>
              <Footer />
            </div>
          </ProtectedUserRoute>
        }
      />
    </Routes>
  );
}

export default App;
