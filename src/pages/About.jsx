import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Users,
  Award,
  Globe,
  Heart,
  Target,
  Lightbulb,
  Shield,
  ArrowRight,
  Calendar,
  Clock,
  User,
  TrendingUp,
  Zap,
  Star,
} from "lucide-react";

import useCounter from "@/hooks/useCounter"; // Import the custom hook

const AboutUsPage = () => {
  const navigate = useNavigate();
  
  // State for blog posts
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch blogs from API
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:3000/api/blogs?limit=4');
        const data = await response.json();
        
        if (data.success) {
          setBlogPosts(data.data.blogs);
        } else {
          setError(data.message || 'Failed to fetch blogs');
        }
      } catch (err) {
        setError('Failed to fetch blogs');
        console.error('Error fetching blogs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const stats = [
    { number: 50000, label: "Active Readers", icon: Users },
    { number: 25000, label: "Digital Books", icon: BookOpen },
    { number: 98, label: "User Satisfaction", icon: Heart },
    { number: 15, label: "Countries Served", icon: Globe },
  ];

  const values = [
    {
      icon: Target,
      title: "Mission Driven",
      description:
        "Making quality literature accessible to everyone through innovative technology",
    },
    {
      icon: Lightbulb,
      title: "Innovation First",
      description:
        "Pioneering AI-powered reading experiences that understand your emotions",
    },
    {
      icon: Shield,
      title: "Trust & Privacy",
      description:
        "Your reading data is secure and your privacy is our top priority",
    },
    {
      icon: Heart,
      title: "Community Focused",
      description:
        "Building a global community of passionate readers and learners",
    },
  ];

  // State to track if stats section is in view
  const [isStatsInView, setIsStatsInView] = useState(false);
  const statsRef = useRef(null);

  // Use the custom hook for each stat
  const activeReaders = useCounter(isStatsInView ? 50000 : 0, 0, 2000);
  const digitalBooks = useCounter(isStatsInView ? 25000 : 0, 0, 2000);
  const userSatisfaction = useCounter(isStatsInView ? 98 : 0, 0, 1500);
  const countriesServed = useCounter(isStatsInView ? 15 : 0, 0, 1000);

  // Intersection Observer to trigger animation when stats section is in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsStatsInView(true);
        }
      },
      { threshold: 0.3 }
    );

    if (statsRef.current) {
      observer.observe(statsRef.current);
    }

    return () => {
      if (statsRef.current) {
        observer.unobserve(statsRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-slate-900 py-32">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img
            src="src/assets/books.jpg"
            alt="Library Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/70"></div>
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl font-bold mb-6">ABOUT US</h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            We're on a mission to connect readers with their perfect books using
            cutting-edge AI technology that understands emotions, preferences,
            and reading patterns.
          </p>

          {/* Breadcrumb */}
          <div className="flex items-center justify-center space-x-3 text-slate-300">
            <a href="/" className="hover:text-amber-400 transition-colors">
              Homepage
            </a>
            <ArrowRight className="h-4 w-4" />
            <span className="text-amber-400">About Us</span>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Active Readers */}
            <div className="text-center">
              <div className="bg-amber-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8" />
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-2">
                {activeReaders.toLocaleString()}+
              </div>
              <div className="text-slate-600">Active Readers</div>
            </div>

            {/* Digital Books */}
            <div className="text-center">
              <div className="bg-amber-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8" />
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-2">
                {digitalBooks.toLocaleString()}+
              </div>
              <div className="text-slate-600">Digital Books</div>
            </div>

            {/* User Satisfaction */}
            <div className="text-center">
              <div className="bg-amber-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8" />
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-2">
                {userSatisfaction}%
              </div>
              <div className="text-slate-600">User Satisfaction</div>
            </div>

            {/* Countries Served */}
            <div className="text-center">
              <div className="bg-amber-600 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="h-8 w-8" />
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-2">
                {countriesServed}+
              </div>
              <div className="text-slate-600">Countries Served</div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-800 mb-6">
                Our Story
              </h2>
              <div className="prose prose-lg text-slate-600">
                <p className="mb-4">
                  Smart E-Library was born from a simple observation: choosing
                  the right book at the right time can be transformative, but
                  finding that perfect match shouldn't be left to chance.
                </p>
                <p className="mb-4">
                  Founded in 2020, we set out to solve this challenge using
                  artificial intelligence and emotional recognition technology.
                  Our platform doesn't just recommend books—it understands your
                  mood, your goals, and your unique reading journey.
                </p>
                <p>
                  Today, we're proud to serve over 50,000 readers worldwide,
                  helping them discover books that truly resonate with their
                  current state of mind and personal growth aspirations.
                </p>
              </div>
            </div>
            <div className="relative">
              <img
                src="src/assets/about.avif"
                alt="Our Journey"
                className="rounded-xl shadow-lg"
              />
              <div className="absolute -bottom-6 -right-6 bg-amber-600 text-white p-6 rounded-xl shadow-lg">
                <div className="text-2xl font-bold">2020</div>
                <div className="text-amber-200">Founded</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              Our Values
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              The principles that guide everything we do and every decision we
              make
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card
                key={index}
                className="text-center hover:shadow-lg transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="bg-amber-100 text-amber-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <value.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-slate-600">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              From Our Blog
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Insights, tips, and stories from the world of digital reading
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Loading blog posts...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                className="border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Featured Blog Post */}
          {!loading && !error && blogPosts.length > 0 && (
            <>
              {blogPosts
                .filter((post) => post.featured)
                .slice(0, 1)
                .map((post) => (
                  <Card
                    key={post._id}
                    className="mb-12 overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="relative h-64 md:h-auto">
                        <img
                          src={post.featuredImage?.filename 
                            ? `http://localhost:3000/api/blogs/image/${post.featuredImage.filename}`
                            : "src/assets/blog1.jpg"
                          }
                          alt={post.imageAlt || post.title}
                          className="w-full h-full object-cover"
                        />
                        <Badge className="absolute top-4 left-4 bg-amber-600 text-white">
                          Featured
                        </Badge>
                      </div>
                      <CardContent className="p-8 flex flex-col justify-center">
                        <Badge variant="secondary" className="w-fit mb-3">
                          {post.category}
                        </Badge>
                        <h3 
                          className="text-2xl font-bold text-slate-800 mb-3 hover:text-amber-600 cursor-pointer"
                          onClick={() => navigate(`/blog/${post.slug}`)}
                        >
                          {post.title}
                        </h3>
                        <p className="text-slate-600 mb-4">{post.excerpt}</p>
                        <div className="flex items-center justify-between text-sm text-slate-500">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{post.author}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{post.readTime}</span>
                            </div>
                          </div>
                        </div>
                        <Button 
                          className="mt-4 bg-amber-600 hover:bg-amber-700 w-fit"
                          onClick={() => navigate(`/blog/${post.slug}`)}
                        >
                          Read More
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </div>
                  </Card>
                ))}

              {/* If no featured blog, show first blog as featured */}
              {blogPosts.filter((post) => post.featured).length === 0 && blogPosts.length > 0 && (
                <Card className="mb-12 overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="grid md:grid-cols-2 gap-0">
                    <div className="relative h-64 md:h-auto">
                      <img
                        src={blogPosts[0].featuredImage?.filename 
                          ? `http://localhost:3000/api/blogs/image/${blogPosts[0].featuredImage.filename}`
                          : "src/assets/blog1.jpg"
                        }
                        alt={blogPosts[0].imageAlt || blogPosts[0].title}
                        className="w-full h-full object-cover"
                      />
                      <Badge className="absolute top-4 left-4 bg-amber-600 text-white">
                        Latest
                      </Badge>
                    </div>
                    <CardContent className="p-8 flex flex-col justify-center">
                      <Badge variant="secondary" className="w-fit mb-3">
                        {blogPosts[0].category}
                      </Badge>
                      <h3 
                        className="text-2xl font-bold text-slate-800 mb-3 hover:text-amber-600 cursor-pointer"
                        onClick={() => navigate(`/blog/${blogPosts[0].slug}`)}
                      >
                        {blogPosts[0].title}
                      </h3>
                      <p className="text-slate-600 mb-4">{blogPosts[0].excerpt}</p>
                      <div className="flex items-center justify-between text-sm text-slate-500">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>{blogPosts[0].author}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(blogPosts[0].publishedAt || blogPosts[0].createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{blogPosts[0].readTime}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        className="mt-4 bg-amber-600 hover:bg-amber-700 w-fit"
                        onClick={() => navigate(`/blog/${blogPosts[0].slug}`)}
                      >
                        Read More
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </div>
                </Card>
              )}
            </>
          )}

          {/* Other Blog Posts */}
          {!loading && !error && blogPosts.length > 0 && (
            <div className="grid md:grid-cols-3 gap-8">
              {(() => {
                // Get the remaining blogs (excluding the featured one shown above)
                const featuredPosts = blogPosts.filter(post => post.featured);
                const remainingPosts = featuredPosts.length > 0 
                  ? blogPosts.filter(post => !post.featured || post._id !== featuredPosts[0]._id)
                  : blogPosts.slice(1); // Skip first post if no featured posts
                
                return remainingPosts.slice(0, 3).map((post) => (
                  <Card
                    key={post._id}
                    className="group hover:shadow-lg transition-all overflow-hidden"
                  >
                    <div className="relative">
                      <img
                        src={post.featuredImage?.filename 
                          ? `http://localhost:3000/api/blogs/image/${post.featuredImage.filename}`
                          : "src/assets/blog1.jpg"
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
                      <h3 
                        className="text-xl font-semibold text-slate-800 mb-3 group-hover:text-amber-600 cursor-pointer line-clamp-2"
                        onClick={() => navigate(`/blog/${post.slug}`)}
                      >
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
                      <Button
                        variant="outline"
                        className="w-full group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 transition-all"
                        onClick={() => navigate(`/blog/${post.slug}`)}
                      >
                        Read Article
                      </Button>
                    </CardContent>
                  </Card>
                ));
              })()}
            </div>
          )}

          {/* No Blogs Available */}
          {!loading && !error && blogPosts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-600 mb-4">No blog posts available at the moment.</p>
              <p className="text-slate-500">Check back later for new content!</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Button 
              className="bg-amber-600 hover:bg-amber-700 px-8"
              onClick={() => navigate('/blog')}
            >
              View All Blog Posts
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-amber-600 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Reading Experience?
          </h2>
          <p className="text-xl text-amber-100 mb-8">
            Join thousands of readers who've discovered their perfect books with
            our AI-powered recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-white text-amber-600 hover:bg-amber-50 font-semibold px-8 py-3">
              Start Reading Today
            </Button>
            <Button
              variant="outline"
              className="border text-white bg-white/10 font-semibold px-8 py-3"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;
