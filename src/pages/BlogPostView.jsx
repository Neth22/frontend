import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  Eye,
  Heart,
  Share2,
  BookOpen,
} from "lucide-react";

const BlogPostView = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBlog();
  }, [slug]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3000/api/blogs/slug/${slug}`);
      
      if (!response.ok) {
        throw new Error('Blog post not found');
      }

      const data = await response.json();
      setBlog(data.data.blog);
    } catch (error) {
      console.error('Error fetching blog:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
            <p className="ml-4 text-slate-600">Loading article...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <BookOpen className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Article Not Found</h1>
          <p className="text-slate-600 mb-6">
            The article you're looking for doesn't exist or has been removed.
          </p>
          <Button
            onClick={() => navigate('/blog')}
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/blog')}
            className="text-slate-600 hover:text-slate-800"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center mb-4">
            <Badge variant="secondary" className="mr-4">
              {blog.category}
            </Badge>
            {blog.featured && (
              <Badge className="bg-amber-600 text-white">
                Featured
              </Badge>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6 leading-tight">
            {blog.title}
          </h1>

          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            {blog.excerpt}
          </p>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-6 text-slate-500 mb-8">
            <div className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              <span className="font-medium">{blog.author}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              <span>
                {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <div className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              <span>{blog.readTime}</span>
            </div>
            <div className="flex items-center">
              <Eye className="h-5 w-5 mr-2" />
              <span>{blog.views} views</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center"
            >
              <Heart className="h-4 w-4 mr-2" />
              Like ({blog.likes})
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </header>

        {/* Featured Image */}
        {blog.featuredImage?.filename && (
          <div className="mb-8">
            <img
              src={`http://localhost:3000/api/blogs/image/${blog.featuredImage.filename}`}
              alt={blog.imageAlt || blog.title}
              className="w-full rounded-lg shadow-lg"
            />
            {blog.imageAlt && (
              <p className="text-sm text-slate-500 mt-2 text-center italic">
                {blog.imageAlt}
              </p>
            )}
          </div>
        )}

        {/* Article Content */}
        <div 
          className="prose prose-slate max-w-none prose-lg
            prose-headings:text-slate-800 prose-headings:font-bold
            prose-p:text-slate-700 prose-p:leading-relaxed prose-p:mb-6
            prose-a:text-amber-600 prose-a:no-underline hover:prose-a:underline
            prose-strong:text-slate-800 prose-strong:font-semibold
            prose-ul:text-slate-700 prose-ol:text-slate-700
            prose-li:mb-2 prose-li:leading-relaxed
            prose-blockquote:border-l-4 prose-blockquote:border-amber-500
            prose-blockquote:bg-amber-50 prose-blockquote:p-4 prose-blockquote:rounded-r-lg
            prose-code:bg-slate-100 prose-code:px-2 prose-code:py-1 prose-code:rounded
            prose-pre:bg-slate-800 prose-pre:text-slate-100"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {blog.tags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="text-slate-600 border-slate-300 hover:bg-slate-100"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Author Info */}
        <div className="mt-12 pt-8 border-t bg-slate-50 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-amber-600 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                {blog.author}
              </h3>
              <p className="text-slate-600">
                Author at Richard Pathirana Library E-Library System
              </p>
              {blog.authorId?.email && (
                <p className="text-sm text-slate-500 mt-1">
                  {blog.authorId.email}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Back to Blog */}
        <div className="mt-12 text-center">
          <Button
            onClick={() => navigate('/blog')}
            className="bg-amber-600 hover:bg-amber-700"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All Articles
          </Button>
        </div>
      </article>
    </div>
  );
};

export default BlogPostView;