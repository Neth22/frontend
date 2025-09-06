import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Filter,
  Calendar,
  Clock,
  User,
  TrendingUp,
  BarChart3,
  PenTool,
  Globe,
  FileText,
  Star,
} from "lucide-react";

const ManageBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [stats, setStats] = useState({
    totalBlogs: 0,
    publishedBlogs: 0,
    draftBlogs: 0,
    totalViews: 0,
    totalLikes: 0
  });

  const [blogForm, setBlogForm] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "",
    tags: "",
    featured: false,
    author: "",
    imageAlt: "",
    status: "draft"
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const categories = [
    "Technology",
    "Psychology", 
    "Lifestyle",
    "Accessibility",
    "Community",
    "Environment",
    "Education",
    "Health"
  ];

  // Fetch blogs from API
  useEffect(() => {
    fetchBlogs();
    fetchStats();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      const response = await fetch('http://localhost:3000/api/blogs/admin/all', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch blogs');
      }

      const data = await response.json();
      setBlogs(data.data.blogs || []);
      setFilteredBlogs(data.data.blogs || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      // Set empty array on error to prevent crashes
      setBlogs([]);
      setFilteredBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      
      const response = await fetch('http://localhost:3000/api/blogs/admin/stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching blog stats:', error);
    }
  };

  // Filter blogs based on search and filters
  useEffect(() => {
    let filtered = blogs.filter(blog => {
      const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          blog.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          blog.author.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === "all" || blog.status === filterStatus;
      const matchesCategory = filterCategory === "all" || blog.category === filterCategory;

      return matchesSearch && matchesStatus && matchesCategory;
    });

    setFilteredBlogs(filtered);
  }, [searchTerm, filterStatus, filterCategory, blogs]);

  const handleCreateBlog = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('adminToken');
      const tagsArray = blogForm.tags ? blogForm.tags.split(',').map(tag => tag.trim()) : [];
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('title', blogForm.title);
      formData.append('content', blogForm.content);
      formData.append('excerpt', blogForm.excerpt);
      formData.append('category', blogForm.category);
      formData.append('tags', JSON.stringify(tagsArray));
      formData.append('featured', blogForm.featured);
      formData.append('author', blogForm.author);
      formData.append('imageAlt', blogForm.imageAlt);
      formData.append('status', blogForm.status);
      
      if (selectedImage) {
        formData.append('featuredImage', selectedImage);
      }
      
      const response = await fetch('http://localhost:3000/api/blogs/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to create blog');
      }

      const data = await response.json();
      
      // Add new blog to the state
      setBlogs(prev => [data.data.blog, ...prev]);
      
      // Reset form and close modal
      setBlogForm({
        title: "",
        content: "",
        excerpt: "",
        category: "",
        tags: "",
        featured: false,
        author: "",
        imageAlt: "",
        status: "draft"
      });
      setSelectedImage(null);
      setImagePreview("");
      setShowCreateModal(false);
      
      // Refresh stats
      fetchStats();
      
      alert('Blog created successfully!');
    } catch (error) {
      console.error('Error creating blog:', error);
      alert('Failed to create blog. Please try again.');
    }
  };

  const handleEditBlog = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('adminToken');
      const tagsArray = blogForm.tags ? blogForm.tags.split(',').map(tag => tag.trim()) : [];
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('title', blogForm.title);
      formData.append('content', blogForm.content);
      formData.append('excerpt', blogForm.excerpt);
      formData.append('category', blogForm.category);
      formData.append('tags', JSON.stringify(tagsArray));
      formData.append('featured', blogForm.featured);
      formData.append('author', blogForm.author);
      formData.append('imageAlt', blogForm.imageAlt);
      formData.append('status', blogForm.status);
      
      if (selectedImage) {
        formData.append('featuredImage', selectedImage);
      }
      
      const response = await fetch(`http://localhost:3000/api/blogs/update/${selectedBlog._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to update blog');
      }

      const data = await response.json();
      
      // Update blog in the state
      setBlogs(prev => prev.map(blog => 
        blog._id === selectedBlog._id ? data.data.blog : blog
      ));
      
      // Reset form and close modal
      setShowEditModal(false);
      setSelectedBlog(null);
      setSelectedImage(null);
      setImagePreview("");
      
      alert('Blog updated successfully!');
    } catch (error) {
      console.error('Error updating blog:', error);
      alert('Failed to update blog. Please try again.');
    }
  };

  const handleDeleteBlog = async (blogId) => {
    if (!window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      const response = await fetch(`http://localhost:3000/api/blogs/delete/${blogId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete blog');
      }

      // Remove blog from state
      setBlogs(prev => prev.filter(blog => blog._id !== blogId));
      
      // Refresh stats
      fetchStats();
      
      alert('Blog deleted successfully!');
    } catch (error) {
      console.error('Error deleting blog:', error);
      alert('Failed to delete blog. Please try again.');
    }
  };

  const handleTogglePublishStatus = async (blogId) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      const response = await fetch(`http://localhost:3000/api/blogs/toggle-publish/${blogId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to toggle publish status');
      }

      const data = await response.json();
      
      // Update blog in state
      setBlogs(prev => prev.map(blog => 
        blog._id === blogId ? data.data.blog : blog
      ));
      
      // Refresh stats
      fetchStats();
      
    } catch (error) {
      console.error('Error toggling publish status:', error);
      alert('Failed to update blog status. Please try again.');
    }
  };

  const handleEditClick = (blog) => {
    setSelectedBlog(blog);
    setBlogForm({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      category: blog.category,
      tags: blog.tags.join(', '),
      featured: blog.featured,
      author: blog.author,
      imageAlt: blog.imageAlt || "",
      status: blog.status
    });
    
    // Set existing image preview
    if (blog.featuredImage && blog.featuredImage.filename) {
      setImagePreview(`http://localhost:3000/api/blogs/image/${blog.featuredImage.filename}`);
    } else {
      setImagePreview("");
    }
    setSelectedImage(null);
    setShowEditModal(true);
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          <p className="ml-4 text-slate-600">Loading blogs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center">
              <PenTool className="h-8 w-8 text-amber-600 mr-3" />
              Manage Blogs
            </h1>
            <p className="text-slate-600">Create, edit, and manage blog posts</p>
          </div>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-amber-600 hover:bg-amber-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create New Blog
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 text-amber-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.totalBlogs}</p>
            <p className="text-sm text-slate-600">Total Blogs</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Globe className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.publishedBlogs}</p>
            <p className="text-sm text-slate-600">Published</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Edit className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.draftBlogs}</p>
            <p className="text-sm text-slate-600">Drafts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.totalViews}</p>
            <p className="text-sm text-slate-600">Total Views</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.totalLikes}</p>
            <p className="text-sm text-slate-600">Total Likes</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search blogs by title, excerpt, or author..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          />
        </div>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* Blogs List */}
      <div className="space-y-6">
        {filteredBlogs.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <PenTool className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-800 mb-2">No blogs found</h3>
              <p className="text-slate-600 mb-6">
                {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                  ? 'Try adjusting your search or filters.'
                  : 'Get started by creating your first blog post.'
                }
              </p>
              {(!searchTerm && filterStatus === 'all' && filterCategory === 'all') && (
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Blog
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredBlogs.map((blog) => (
            <Card key={blog._id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge variant="secondary">{blog.category}</Badge>
                      <Badge 
                        variant={blog.status === 'published' ? 'default' : 'outline'}
                        className={blog.status === 'published' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                        }
                      >
                        {blog.status}
                      </Badge>
                      {blog.featured && (
                        <Badge className="bg-purple-100 text-purple-800">
                          <Star className="h-3 w-3 mr-1" />
                          Featured
                        </Badge>
                      )}
                    </div>
                    
                    <h3 className="text-xl font-semibold text-slate-900 mb-2 hover:text-amber-600 cursor-pointer">
                      {blog.title}
                    </h3>
                    
                    <p className="text-slate-600 mb-3 line-clamp-2">
                      {blog.excerpt}
                    </p>
                    
                    <div className="flex items-center text-sm text-slate-500 space-x-4">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>{blog.author}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>{blog.readTime}</span>
                      </div>
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        <span>{blog.views} views</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditClick(blog)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePublishStatus(blog._id)}
                      className={blog.status === 'published' 
                        ? 'text-orange-600 hover:text-orange-700' 
                        : 'text-green-600 hover:text-green-700'
                      }
                    >
                      {blog.status === 'published' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteBlog(blog._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create/Edit Blog Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold text-slate-900">
                {showCreateModal ? 'Create New Blog Post' : 'Edit Blog Post'}
              </h2>
            </div>
            
            <form onSubmit={showCreateModal ? handleCreateBlog : handleEditBlog} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Blog Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={blogForm.title}
                    onChange={(e) => setBlogForm(prev => ({...prev, title: e.target.value}))}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="Enter blog title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={blogForm.author}
                    onChange={(e) => setBlogForm(prev => ({...prev, author: e.target.value}))}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="Enter author name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Excerpt (Short Summary) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm(prev => ({...prev, excerpt: e.target.value}))}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Enter a short summary of the blog post"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Content *
                </label>
                <textarea
                  required
                  rows={10}
                  value={blogForm.content}
                  onChange={(e) => setBlogForm(prev => ({...prev, content: e.target.value}))}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Enter the full blog content"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={blogForm.category}
                    onChange={(e) => setBlogForm(prev => ({...prev, category: e.target.value}))}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Status
                  </label>
                  <select
                    value={blogForm.status}
                    onChange={(e) => setBlogForm(prev => ({...prev, status: e.target.value}))}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={blogForm.tags}
                  onChange={(e) => setBlogForm(prev => ({...prev, tags: e.target.value}))}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g., technology, ai, reading"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Featured Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                  {imagePreview && (
                    <div className="mt-3">
                      <img
                        src={imagePreview}
                        alt="Featured image preview"
                        className="max-w-full h-32 object-cover rounded-lg border"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={blogForm.imageAlt}
                    onChange={(e) => setBlogForm(prev => ({...prev, imageAlt: e.target.value}))}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    placeholder="Describe the image"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={blogForm.featured}
                  onChange={(e) => setBlogForm(prev => ({...prev, featured: e.target.checked}))}
                  className="mr-2"
                />
                <label htmlFor="featured" className="text-sm text-slate-700">
                  Mark as featured post
                </label>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setSelectedBlog(null);
                    setSelectedImage(null);
                    setImagePreview("");
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  {showCreateModal ? 'Create Blog' : 'Update Blog'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBlogs;