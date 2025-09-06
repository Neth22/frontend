import React from "react";
import {
  BookOpen,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from '@/assets/logo.png';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center">
              <img
                src={logo}
                alt="e-library Logo"
                className="w-20 h-20 object-contain"
              />
              <span className="ml-2 text-xl font-bold">Richard Pathirana <br />E-Books</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Discover your next favorite book with our AI-powered emotion-based
              recommendations. Your mood, your perfect read.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-slate-400 hover:text-amber-400 transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-slate-400 hover:text-amber-400 transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-slate-400 hover:text-amber-400 transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-slate-400 hover:text-amber-400 transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Quick Links</h3>
            <div className="space-y-2">
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Browse Books
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Emotion Detection
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                My Library
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Reading History
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Recommendations
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">
              Book Categories
            </h3>
            <div className="space-y-2">
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Fiction
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Self-Help
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Romance
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Mystery & Thriller
              </a>
              <a
                href="#"
                className="block text-slate-300 hover:text-amber-400 text-sm transition-colors"
              >
                Science Fiction
              </a>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Get in Touch</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-slate-300">
                <Mail className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span>support@smartelibrary.com</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-slate-300">
                <Phone className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span>123 Library St, Book City, BC 12345</span>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="pt-4">
              <h4 className="text-sm font-semibold text-white mb-2">
                Stay Updated
              </h4>
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                />
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 px-4"
                >
                  Subscribe
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6 text-sm text-slate-400">
              <span>© 2025 Smart E-Library. All rights reserved.</span>
              <div className="flex space-x-4">
                <a href="#" className="hover:text-amber-400 transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="hover:text-amber-400 transition-colors">
                  Terms of Service
                </a>
                <a href="#" className="hover:text-amber-400 transition-colors">
                  Cookie Policy
                </a>
              </div>
            </div>
            <div className="flex items-center space-x-1 text-sm text-slate-400">
              <span>Made with</span>
              <Heart className="h-4 w-4 text-red-500 fill-current" />
              <span>for book lovers</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
