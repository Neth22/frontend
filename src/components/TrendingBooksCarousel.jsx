import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Star, Heart, Download, TrendingUp, Eye, BookOpen, Tag } from 'lucide-react';

const TrendingBooksCarousel = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingBooks();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/category/view');
      const data = await response.json();
      if (response.ok) {
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchTrendingBooks = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/books/viewAll?trending=true&limit=6&sortBy=popular');
      const data = await response.json();
      
      if (response.ok) {
        setTrendingBooks(data.books);
      } else {
        console.error('Error fetching trending books:', data.message);
      }
    } catch (error) {
      console.error('Error fetching trending books:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId) => {
    if (typeof categoryId === 'object' && categoryId?.categoryName) {
      return categoryId.categoryName;
    }
    const category = categories.find(cat => cat._id === categoryId);
    return category ? category.categoryName : 'Unknown';
  };

  const handleViewBook = (book) => {
    navigate(`/read/${book._id}`);
  };

  const handleDownloadBook = async (book) => {
    if (book?.pdfFile?.fileGuid) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:3000/api/books/pdf/${book.pdfFile.fileGuid}?download=true`, {
          headers: {
            'Authorization': `Bearer ${token || ''}`
          }
        });
        
        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = book.pdfFile.originalName || `${book.title}.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
        } else {
          const errorData = await response.json();
          if (errorData.requiresPremium) {
            alert('Premium access required for downloads. Please upgrade your account.');
          } else {
            alert('Download failed: ' + errorData.message);
          }
        }
      } catch (error) {
        console.error('Download error:', error);
        alert('Download failed');
      }
    }
  };

  const formatViewCount = (count) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const getBadgeInfo = (book) => {
    if (book.viewCount > 1000) return { text: 'Most Read', color: 'bg-blue-600' };
    if (book.viewCount > 500) return { text: 'Trending', color: 'bg-green-600' };
    if (book.isPremium) return { text: 'Premium', color: 'bg-purple-600' };
    return { text: 'Popular', color: 'bg-orange-600' };
  };

  const booksPerView = 3;
  const maxIndex = Math.max(0, trendingBooks.length - booksPerView);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentIndex(prev => (prev <= 0 ? maxIndex : prev - 1));
    setIsAutoPlaying(false);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-amber-600 animate-spin mr-4" />
            <p className="text-gray-600">Loading trending books...</p>
          </div>
        </div>
      </section>
    );
  }

  if (trendingBooks.length === 0) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No trending books available</h3>
            <p className="text-gray-600">Check back later for trending reads!</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="flex items-center mb-2">
              <TrendingUp className="h-6 w-6 text-amber-600 mr-2" />
              <h2 className="text-3xl font-bold text-slate-800">Trending Now</h2>
            </div>
            <p className="text-lg text-slate-600">
              Discover what everyone's reading this week
            </p>
          </div>
          
          {/* Navigation Controls */}
          <div className="hidden md:flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => navigate('/browse?sortBy=trending')}
              className="mr-2"
            >
              See All Trending
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={prevSlide}
              className="h-10 w-10 p-0 rounded-full"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={nextSlide}
              className="h-10 w-10 p-0 rounded-full"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Carousel Container */}
        <div className="relative overflow-hidden">
          <div 
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * (100 / booksPerView)}%)` }}
          >
            {trendingBooks.map((book, index) => {
              const badgeInfo = getBadgeInfo(book);
              return (
                <div
                  key={book._id}
                  className="w-full sm:w-1/2 lg:w-1/3 flex-shrink-0 px-3"
                >
                  <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 bg-gradient-to-br from-white to-slate-50">
                    <div className="relative overflow-hidden rounded-t-lg cursor-pointer" onClick={() => handleViewBook(book)}>
                      {book.coverImage?.fileGuid ? (
                        <img
                          src={`http://localhost:3000/api/books/cover/${book.coverImage.fileGuid}`}
                          alt={book.title}
                          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-64 bg-slate-100 flex items-center justify-center">
                          <BookOpen className="h-16 w-16 text-slate-400" />
                        </div>
                      )}
                      
                      {/* Overlay with stats */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center">
                                <Eye className="h-4 w-4 mr-1" />
                                {formatViewCount(book.viewCount || 0)}
                              </div>
                              <div className="flex items-center">
                                <Download className="h-4 w-4 mr-1" />
                                {formatViewCount(book.downloadCount || 0)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Badge */}
                      <Badge className={`absolute top-3 left-3 ${badgeInfo.color} text-white`}>
                        {badgeInfo.text}
                      </Badge>

                      {/* Category */}
                      <Badge 
                        variant="secondary" 
                        className="absolute top-3 right-3 bg-white/90 text-slate-700"
                      >
                        {getCategoryName(book.categoryId)}
                      </Badge>
                    </div>

                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg text-slate-800 mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-slate-600 mb-3 font-medium">by {book.author}</p>
                      {book.description && (
                        <p className="text-sm text-slate-600 mb-4 line-clamp-2">{book.description}</p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            <Eye className="h-4 w-4 text-blue-500" />
                            <span className="text-sm font-semibold text-slate-700">{book.viewCount || 0}</span>
                          </div>
                          {book.language && (
                            <Badge variant="outline" className="text-xs">
                              {book.language}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex space-x-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewBook(book);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadBook(book);
                            }}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                currentIndex === index 
                  ? 'bg-amber-600 scale-110' 
                  : 'bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        {/* Mobile Navigation */}
        <div className="flex justify-center mt-6 space-x-4 md:hidden">
          <Button
            variant="outline"
            onClick={prevSlide}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </Button>
          <Button
            variant="outline"
            onClick={nextSlide}
            className="flex items-center space-x-2"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Auto-play Toggle */}
        <div className="flex justify-center mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="text-slate-600 hover:text-amber-600"
          >
            {isAutoPlaying ? 'Pause Auto-play' : 'Resume Auto-play'}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default TrendingBooksCarousel;