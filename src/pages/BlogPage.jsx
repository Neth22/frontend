import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  User,
  ArrowRight,
  Search,
  Filter,
  BookOpen,
  TrendingUp,
  Heart,
  Lightbulb,
} from "lucide-react";

const BlogPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  // Fetch blogs from API
  useEffect(() => {
    fetchBlogs();
  }, [searchTerm, selectedCategory, currentPage]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12,
        ...(searchTerm && { search: searchTerm }),
        ...(selectedCategory !== 'all' && { category: selectedCategory })
      });

      const response = await fetch(`http://localhost:3000/api/blogs?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch blogs');
      }

      const data = await response.json();
      setBlogPosts(data.data.blogs || []);
      setPagination(data.data.pagination || {});
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setBlogPosts([]);
    } finally {
      setLoading(false);
    }
  };

  // Static blog posts data as fallback
  const fallbackBlogPosts = [
    {
      id: 1,
      title: "The Future of Digital Reading: AI-Powered Recommendations",
      excerpt:
        "Discover how artificial intelligence is revolutionizing the way we discover and consume books.",
      author: "Sarah Johnson",
      date: "2024-08-15",
      readTime: "5 min read",
      image: "src/assets/blog1.jpg",
      category: "Technology",
      featured: true,
    },
    {
      id: 2,
      title: "Building Reading Habits That Last: A Scientific Approach",
      excerpt:
        "Learn evidence-based strategies to develop consistent reading habits that stick.",
      author: "Emily Rodriguez",
      date: "2024-08-10",
      readTime: "7 min read",
      image: "src/assets/api12.jpg",
      category: "Lifestyle",
      featured: false,
    },
    {
      id: 3,
      title: "The Psychology Behind Emotional Book Recommendations",
      excerpt:
        "Understanding how mood affects reading preferences and book satisfaction.",
      author: "Michael Chen",
      date: "2024-08-05",
      readTime: "6 min read",
      image: "src/assets/blog2.jpg",
      category: "Psychology",
      featured: false,
    },
    {
      id: 4,
      title: "Creating Inclusive Digital Libraries for Everyone",
      excerpt:
        "Our commitment to accessibility and making reading available to all communities.",
      author: "David Kim",
      date: "2024-07-30",
      readTime: "4 min read",
      image: "src/assets/blog3.jpg",
      category: "Accessibility",
      featured: false,
    },
    {
      id: 5,
      title: "How Emotion Detection Improves Your Reading Experience",
      excerpt:
        "Exploring the technology behind mood-based book recommendations and personalized reading journeys.",
      author: "Alex Thompson",
      date: "2024-07-25",
      readTime: "8 min read",
      image: "src/assets/blog1.jpg",
      category: "Technology",
      featured: false,
    },
    {
      id: 6,
      title: "The Science of Reading Comprehension in Digital Age",
      excerpt:
        "Research-backed insights into how digital reading affects comprehension and retention.",
      author: "Dr. Lisa Park",
      date: "2024-07-20",
      readTime: "6 min read",
      image: "src/assets/blog2.jpg",
      category: "Psychology",
      featured: false,
    },
    {
      id: 7,
      title: "Building Community Through Shared Reading Experiences",
      excerpt:
        "How digital libraries are fostering connections between readers worldwide.",
      author: "Maria Santos",
      date: "2024-07-15",
      readTime: "5 min read",
      image: "src/assets/blog3.jpg",
      category: "Community",
      featured: false,
    },
    {
      id: 8,
      title: "Sustainable Reading: The Environmental Impact of Digital Books",
      excerpt:
        "Examining how e-libraries contribute to environmental conservation and sustainable practices.",
      author: "James Wilson",
      date: "2024-07-10",
      readTime: "7 min read",
      image: "src/assets/api12.jpg",
      category: "Environment",
      featured: false,
    },
  ];

  const categories = [
    "all",
    "Technology",
    "Lifestyle", 
    "Psychology",
    "Accessibility",
    "Community",
    "Environment",
    "Education",
    "Health"
  ];

  // Use API data directly (filtering is done server-side)
  const currentBlogPosts = blogPosts.length > 0 ? blogPosts : fallbackBlogPosts;
  
  const featuredPost = currentBlogPosts.find((post) => post.featured);
  const regularPosts = currentBlogPosts.filter((post) => !post.featured);

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when search changes
      fetchBlogs();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory]);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-slate-900 py-24">
        <div className="absolute inset-0">
          <img
            src="src/assets/books.jpg"
            alt="Blog Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/70"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl font-bold mb-6">Our Blog</h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Insights, tips, and stories from the world of digital reading and AI-powered literature discovery.
          </p>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-8 bg-slate-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 text-slate-600">
            {loading ? (
              "Loading articles..."
            ) : (
              <>
                Showing {pagination.totalBlogs || currentBlogPosts.length} article{(pagination.totalBlogs || currentBlogPosts.length) !== 1 ? "s" : ""}
                {selectedCategory !== "all" && ` in ${selectedCategory}`}
                {searchTerm && ` for "${searchTerm}"`}
                {pagination.totalPages > 1 && (
                  <span> (Page {pagination.currentPage} of {pagination.totalPages})</span>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Blog Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
              <p className="ml-4 text-slate-600">Loading articles...</p>
            </div>
          ) : currentBlogPosts.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-800 mb-2">No articles found</h3>
              <p className="text-slate-600 mb-6">
                Try adjusting your search terms or category filter.
              </p>
              <Button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              {/* Featured Post */}
              {featuredPost && (
                <div className="mb-16">
                  <div className="flex items-center mb-6">
                    <TrendingUp className="h-5 w-5 text-amber-600 mr-2" />
                    <h2 className="text-2xl font-bold text-slate-800">Featured Article</h2>
                  </div>
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="relative h-64 md:h-auto">
                        <img
                          src={featuredPost.featuredImage?.filename 
                            ? `http://localhost:3000/api/blogs/image/${featuredPost.featuredImage.filename}`
                            : featuredPost.image || 'src/assets/blog1.jpg'
                          }
                          alt={featuredPost.imageAlt || featuredPost.title}
                          className="w-full h-full object-cover"
                        />
                        <Badge className="absolute top-4 left-4 bg-amber-600 text-white">
                          Featured
                        </Badge>
                      </div>
                      <CardContent className="p-8 flex flex-col justify-center">
                        <Badge variant="secondary" className="w-fit mb-3">
                          {featuredPost.category}
                        </Badge>
                        <h3 
                          className="text-2xl font-bold text-slate-800 mb-3 hover:text-amber-600 cursor-pointer"
                          onClick={() => navigate(`/blog/${featuredPost.slug}`)}
                        >
                          {featuredPost.title}
                        </h3>
                        <p className="text-slate-600 mb-4">{featuredPost.excerpt}</p>
                        <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{featuredPost.author}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {new Date(featuredPost.publishedAt || featuredPost.createdAt || featuredPost.date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{featuredPost.readTime}</span>
                            </div>
                          </div>
                        </div>
                        <Button 
                          className="mt-4 bg-amber-600 hover:bg-amber-700 w-fit"
                          onClick={() => navigate(`/blog/${featuredPost.slug}`)}
                        >
                          Read Article
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </div>
                  </Card>
                </div>
              )}

              {/* Regular Posts */}
              {regularPosts.length > 0 && (
                <div>
                  <div className="flex items-center mb-8">
                    <Heart className="h-5 w-5 text-amber-600 mr-2" />
                    <h2 className="text-2xl font-bold text-slate-800">Latest Articles</h2>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {regularPosts.map((post) => (
                      <Card
                        key={post.id || post._id}
                        className="group hover:shadow-lg transition-all overflow-hidden cursor-pointer"
                        onClick={() => navigate(`/blog/${post.slug}`)}
                      >
                        <div className="relative">
                          <img
                            src={post.featuredImage?.filename 
                              ? `http://localhost:3000/api/blogs/image/${post.featuredImage.filename}`
                              : post.image || 'src/assets/blog2.jpg'
                            }
                            alt={post.imageAlt || post.title}
                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                          />
                          <Badge
                            variant="secondary"
                            className="absolute top-4 left-4 bg-white/90 text-slate-700"
                          >
                            {post.category}
                          </Badge>
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-xl font-semibold text-slate-800 mb-3 group-hover:text-amber-600 line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-slate-600 mb-4 line-clamp-3">
                            {post.excerpt}
                          </p>
                          <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                            <span className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{post.author}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{post.readTime}</span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-400">
                              {new Date(post.publishedAt || post.createdAt || post.date).toLocaleDateString()}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/blog/${post.slug}`);
                              }}
                            >
                              Read More
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center mt-12 space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={!pagination.hasPrevPage}
                      >
                        Previous
                      </Button>
                      
                      <div className="flex space-x-1">
                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                          const page = i + 1;
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              onClick={() => setCurrentPage(page)}
                              size="sm"
                              className={currentPage === page ? "bg-amber-600 hover:bg-amber-700" : ""}
                            >
                              {page}
                            </Button>
                          );
                        })}
                      </div>
                      
                      <Button
                        variant="outline"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                        disabled={!pagination.hasNextPage}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 bg-gradient-to-r from-amber-600 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Lightbulb className="h-12 w-12 mx-auto mb-4 text-amber-200" />
          <h2 className="text-3xl font-bold mb-4">
            Stay Updated with Our Latest Insights
          </h2>
          <p className="text-xl text-amber-100 mb-8">
            Get the latest articles about digital reading, AI technology, and book recommendations delivered to your inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-slate-800 focus:ring-2 focus:ring-white"
            />
            <Button className="bg-white text-amber-600 hover:bg-amber-50 font-semibold px-6 py-3">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogPage;