import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  BookOpen,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  UserCircle,
  Crown,
} from "lucide-react";
import AuthDialog from "./AuthDialog"; // Import the auth dialog component
import logo from "@/assets/logo.png";

const Header = ({ user, onLogin, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    setIsUserMenuOpen(false);
  };

  const openAuthDialog = () => {
    setIsAuthDialogOpen(true);
  };

  const closeAuthDialog = () => {
    setIsAuthDialogOpen(false);
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            {/* Logo */}
            <div className="flex items-center min-w-0 flex-1 sm:flex-none">
              <div className="flex-shrink-0 flex items-center">
                <div className="flex items-center gap-2 sm:gap-3">
                  <img
                    src={logo}
                    alt="e-library Logo"
                    className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 object-contain flex-shrink-0"
                  />
                </div>
                <span className="ml-1 sm:ml-2 text-sm sm:text-lg lg:text-xl font-bold text-slate-800 truncate">
                  <span className="hidden sm:inline">
                    Richard Pathirana E-Books
                  </span>
                  <span className="sm:hidden">RP E-Books</span>
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6">
              <Link
                to="/"
                className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                Home
              </Link>

              {/* Show user navigation only if user is not an admin/counselor */}
              {(!user ||
                (user.role !== "ADMIN" && user.role !== "COUNSELOR")) && (
                <>
                  <Link
                    to="/browse"
                    className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    Browse Books
                  </Link>
                  <Link
                    to="/blog"
                    className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    Blog
                  </Link>
                  <Link
                    to="/about"
                    className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    About
                  </Link>
                  <Link
                    to="/contact"
                    className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    Contact
                  </Link>
                </>
              )}

              {/* Show admin link only for non-logged in users */}
              {!user && (
                <Link
                  to="/admin/login"
                  className="text-slate-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors"
                >
                  Admin
                </Link>
              )}
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
              {user ? (
                <div className="relative">
                  <div
                    className="flex items-center space-x-2 sm:space-x-3 cursor-pointer hover:bg-slate-50 rounded-lg px-2 sm:px-3 py-2 transition-colors"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  >
                    <Avatar className="h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-amber-100 text-amber-700">
                        <User className="h-3 w-3 sm:h-4 sm:w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden md:block text-right">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-slate-700 truncate max-w-32">
                          {user.userName || user.name}
                        </span>
                        {user.isPremium && (
                          <span className="ml-2 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs rounded-full font-medium whitespace-nowrap">
                            Premium
                          </span>
                        )}
                      </div>
                      {user.role && user.role !== "USER" && (
                        <div className="text-xs text-slate-500 capitalize">
                          {user.role.toLowerCase()}
                        </div>
                      )}
                    </div>
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-slate-400 hidden sm:block" />
                  </div>

                  {/* User Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 sm:w-54 bg-white rounded-md shadow-lg py-1 z-50 border">
                      <div className="px-4 sm:px-6 py-2 text-sm text-slate-500 border-b">
                        <div className="md:hidden mb-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-slate-900 truncate">
                              {user.userName || user.name}
                            </span>
                            {user.isPremium && (
                              <span className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs rounded-full font-medium">
                                Premium
                              </span>
                            )}
                          </div>
                          {user.role && user.role !== "USER" && (
                            <div className="text-xs text-slate-500 capitalize">
                              {user.role.toLowerCase()}
                            </div>
                          )}
                        </div>
                        <div className="hidden md:block">Signed in as</div>
                        <div className="font-medium text-slate-900 truncate">
                          {user.email}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          navigate("/profile");
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <UserCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                        Your Profile
                      </button>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          navigate("/subscription");
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Crown className="h-4 w-4 mr-2 text-amber-600 flex-shrink-0" />
                        <span className="truncate">
                          {user.isPremium
                            ? "Manage Subscription"
                            : "Upgrade to Premium"}
                        </span>
                      </button>
                      <div className="border-t">
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <LogOut className="h-4 w-4 mr-2 flex-shrink-0" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex space-x-1 sm:space-x-2">
                  <Button
                    variant="ghost"
                    onClick={openAuthDialog}
                    className="text-slate-600 hover:text-amber-600 text-sm px-2 sm:px-4"
                  >
                    <span className="hidden sm:inline">Sign In</span>
                    <span className="sm:hidden">Sign In</span>
                  </Button>
                  <Button
                    onClick={() => navigate("/onboarding")}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-sm px-2 sm:px-4"
                  >
                    <span className="hidden sm:inline">Get Started</span>
                    <span className="sm:hidden">Start</span>
                  </Button>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                className="lg:hidden p-1.5 sm:p-2 rounded-md text-slate-600 hover:text-amber-600 flex-shrink-0"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                ) : (
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden">
              <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t">
                <Link
                  to="/"
                  className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>

                {/* Show user navigation only if user is not an admin/counselor */}
                {(!user ||
                  (user.role !== "ADMIN" && user.role !== "COUNSELOR")) && (
                  <>
                    <Link
                      to="/browse"
                      className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Browse Books
                    </Link>
                    <Link
                      to="/blog"
                      className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Blog
                    </Link>
                    <Link
                      to="/about"
                      className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      About
                    </Link>
                    <Link
                      to="/contact"
                      className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Contact
                    </Link>
                  </>
                )}

                {/* Show admin link only for non-logged in users */}
                {!user && (
                  <Link
                    to="/admin/login"
                    className="block px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin
                  </Link>
                )}

                {user ? (
                  <>
                    <div className="px-3 py-2 border-t">
                      <div className="flex items-center space-x-3 mb-2">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="bg-amber-100 text-amber-700">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-slate-700 truncate">
                              {user.userName || user.name}
                            </span>
                            {user.isPremium && (
                              <span className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs rounded-full font-medium flex-shrink-0">
                                Premium
                              </span>
                            )}
                          </div>
                          {user.role && user.role !== "USER" && (
                            <div className="text-xs text-slate-500 capitalize">
                              {user.role.toLowerCase()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigate("/profile");
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center w-full text-left px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                    >
                      <UserCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                      Your Profile
                    </button>
                    <button
                      onClick={() => {
                        navigate("/subscription");
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center w-full text-left px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                    >
                      <Crown className="h-4 w-4 mr-2 text-amber-600 flex-shrink-0" />
                      <span className="truncate">
                        {user.isPremium
                          ? "Manage Subscription"
                          : "Upgrade to Premium"}
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center w-full text-left px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                    >
                      <LogOut className="h-4 w-4 mr-2 flex-shrink-0" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        openAuthDialog();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-slate-600 hover:text-amber-600 text-base font-medium"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        navigate("/onboarding");
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-amber-600 text-base font-medium"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Authentication Dialog */}
      <AuthDialog
        isOpen={isAuthDialogOpen}
        onClose={closeAuthDialog}
        onLogin={onLogin}
      />

      {/* Overlay to close user menu when clicking outside */}
      {isUserMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Header;
