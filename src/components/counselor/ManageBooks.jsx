import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  BookOpen,
  Upload,
  Eye,
  Download,
  Filter,
  FileText,
  Calendar,
  User,
  Tag,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showBookDetails, setShowBookDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [editFiles, setEditFiles] = useState({
    pdfFile: null,
    coverImage: null,
  });
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    description: "",
    categoryId: "",
    isbn: "",
    publishedYear: "",
    language: "English",
    pages: "",
    isPremium: false,
    previewPages: 15,
    emotionTags: [],
    isActive: true,
  });
  const [files, setFiles] = useState({
    pdfFile: null,
    coverImage: null,
  });

  // Fetch books from API
  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("adminToken");

      if (!token) {
        console.error("No admin token found");
        return;
      }

      // Build query parameters
      const queryParams = new URLSearchParams();
      queryParams.append("limit", "1000");

      // Add filters to API call
      if (filterCategory && filterCategory !== "all") {
        queryParams.append("category", filterCategory);
      }
      if (searchTerm && searchTerm.trim()) {
        queryParams.append("search", searchTerm.trim());
      }
      if (filterStatus && filterStatus !== "all") {
        queryParams.append(
          "isActive",
          filterStatus === "active" ? "true" : "false"
        );
      }

      console.log(
        "ManageBooks API URL:",
        `http://localhost:3000/api/books/viewAll?${queryParams}`
      );
      console.log(
        "Filters - Category:",
        filterCategory,
        "Status:",
        filterStatus,
        "Search:",
        searchTerm
      );

      const response = await fetch(
        `http://localhost:3000/api/books/viewAll?${queryParams}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // Handle both old and new API response formats
      const booksData = Array.isArray(data) ? data : data.books || [];
      setBooks(booksData);
      setFilteredBooks(booksData);
    } catch (error) {
      console.error("Error fetching books:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        console.error("No admin token found");
        return;
      }

      const response = await fetch("http://localhost:3000/api/category/view", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, []);

  // Refetch books from server when filters change (for better performance)
  useEffect(() => {
    fetchBooks();
  }, [filterCategory, filterStatus, searchTerm]);

  // Filter books based on search only (client-side for immediate response)
  // Category and status filtering are handled server-side for better performance
  useEffect(() => {
    let filtered = books.filter((book) => {
      const matchesSearch =
        !searchTerm ||
        book.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch;
    });

    setFilteredBooks(filtered);
  }, [searchTerm, books]);

  const handleCreateBook = async (e) => {
    e.preventDefault();

    // Validate required files
    if (!files.pdfFile) {
      alert("PDF file is required");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("adminToken");

      if (!token) {
        console.error("No admin token found");
        return;
      }

      // Create FormData for file upload
      const formDataToSend = new FormData();

      // Add all form fields
      Object.keys(formData).forEach((key) => {
        if (key === "emotionTags") {
          formData[key].forEach((tag) =>
            formDataToSend.append("emotionTags", tag)
          );
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add files
      formDataToSend.append("pdfFile", files.pdfFile);
      if (files.coverImage) {
        formDataToSend.append("coverImage", files.coverImage);
      }

      const response = await fetch("http://localhost:3000/api/books/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type for FormData, browser will set it with boundary
        },
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();

      // Add the new book to the local state
      setBooks((prev) => [data.book, ...prev]);

      // Reset form and close modal
      setFormData({
        title: "",
        author: "",
        description: "",
        categoryId: "",
        isbn: "",
        publishedYear: "",
        language: "English",
        pages: "",
        isPremium: false,
        previewPages: 15,
        emotionTags: [],
        isActive: true,
      });
      setFiles({
        pdfFile: null,
        coverImage: null,
      });
      setShowAddModal(false);

      alert("Book created successfully!");
    } catch (error) {
      console.error("Error creating book:", error);
      alert(`Error creating book: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this book? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        console.error("No admin token found");
        return;
      }

      const response = await fetch(
        `http://localhost:3000/api/books/${bookId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Remove the book from the local state
      setBooks((prev) => prev.filter((book) => book._id !== bookId));

      console.log("Book deleted successfully");
    } catch (error) {
      console.error("Error deleting book:", error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getCategoryName = (categoryId) => {
    // Handle both populated object and ID string
    if (typeof categoryId === "object" && categoryId?.categoryName) {
      return categoryId.categoryName;
    }

    const category = categories.find((cat) => cat._id === categoryId);
    return category ? category.categoryName : "Unknown";
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setSelectedBook(null);
    setFormData({
      title: "",
      author: "",
      description: "",
      categoryId: "",
      isbn: "",
      publishedYear: "",
      language: "English",
      pages: "",
      isPremium: false,
      previewPages: 15,
      emotionTags: [],
      isActive: true,
    });
    setFiles({
      pdfFile: null,
      coverImage: null,
    });
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      setFiles((prev) => ({
        ...prev,
        [fileType]: file,
      }));
    }
  };

  const handleEmotionTagsChange = (tag) => {
    setFormData((prev) => ({
      ...prev,
      emotionTags: prev.emotionTags.includes(tag)
        ? prev.emotionTags.filter((t) => t !== tag)
        : [...prev.emotionTags, tag],
    }));
  };

  const emotionOptions = [
    "angry",
    "disgust",
    "fear",
    "happy",
    "neutral",
    "sad",
    "surprise",
  ];

  // Handle book editing
  const handleEditBook = () => {
    setEditFormData({
      title: selectedBook.title,
      author: selectedBook.author,
      description: selectedBook.description || "",
      categoryId:
        typeof selectedBook.categoryId === "object"
          ? selectedBook.categoryId._id
          : selectedBook.categoryId,
      isbn: selectedBook.isbn || "",
      publishedYear: selectedBook.publishedYear || "",
      language: selectedBook.language || "English",
      pages: selectedBook.pages || "",
      isPremium: selectedBook.isPremium || false,
      previewPages: selectedBook.previewPages || 15,
      emotionTags: selectedBook.emotionTags || [],
      isActive: selectedBook.isActive,
    });
    setEditFiles({
      pdfFile: null,
      coverImage: null,
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("adminToken");

      if (!token) {
        console.error("No admin token found");
        return;
      }

      // If files are being updated, use FormData
      if (editFiles.pdfFile || editFiles.coverImage) {
        const formDataToSend = new FormData();

        // Add all form fields
        Object.keys(editFormData).forEach((key) => {
          if (key === "emotionTags") {
            editFormData[key].forEach((tag) =>
              formDataToSend.append("emotionTags", tag)
            );
          } else {
            formDataToSend.append(key, editFormData[key]);
          }
        });

        // Add files if provided
        if (editFiles.pdfFile) {
          formDataToSend.append("pdfFile", editFiles.pdfFile);
        }
        if (editFiles.coverImage) {
          formDataToSend.append("coverImage", editFiles.coverImage);
        }

        // For file updates, we need a different endpoint or modify the existing one
        const response = await fetch(
          `http://localhost:3000/api/books/update-with-files/${selectedBook._id}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formDataToSend,
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      } else {
        // Regular update without files
        const response = await fetch(
          `http://localhost:3000/api/books/update/${selectedBook._id}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(editFormData),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      // Refresh books list
      await fetchBooks();
      setIsEditing(false);
      setShowBookDetails(false);
      setSelectedBook(null);
      alert("Book updated successfully!");
    } catch (error) {
      console.error("Error updating book:", error);
      alert(`Error updating book: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPDF = (book) => {
    if (book.pdfFile?.fileGuid) {
      const downloadUrl = `http://localhost:3000/api/books/pdf/${book.pdfFile.fileGuid}?download=true`;
      window.open(downloadUrl, "_blank");
    }
  };

  const handleEditFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      setEditFiles((prev) => ({
        ...prev,
        [fileType]: file,
      }));
    }
  };

  const handleEditEmotionTagsChange = (tag) => {
    setEditFormData((prev) => ({
      ...prev,
      emotionTags: prev.emotionTags.includes(tag)
        ? prev.emotionTags.filter((t) => t !== tag)
        : [...prev.emotionTags, tag],
    }));
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">
            Manage Books
          </h1>
          <p className="text-slate-600">
            Add, edit, and manage book collection
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="mt-4 sm:mt-0 bg-slate-800 hover:bg-slate-900"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add New Book
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search books by title, author, or ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Total Books</p>
              <p className="text-xl font-bold text-slate-900">{books.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Active Books</p>
              <p className="text-xl font-bold text-slate-900">
                {books.filter((b) => b.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Inactive Books</p>
              <p className="text-xl font-bold text-slate-900">
                {books.filter((b) => !b.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Tag className="h-5 w-5 text-purple-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Categories</p>
              <p className="text-xl font-bold text-slate-900">
                {categories.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredBooks.map((book) => (
          <div
            key={book._id}
            className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-200"
          >
            {/* Book Cover */}
            <div className="relative">
              <div
                className="w-full h-48 bg-slate-100 rounded-t-lg overflow-hidden cursor-pointer"
                onClick={() => {
                  setSelectedBook(book);
                  setShowBookDetails(true);
                }}
              >
                {book.coverImage?.fileGuid ? (
                  <img
                    src={`http://localhost:3000/api/books/cover/${book.coverImage.fileGuid}`}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    display: book.coverImage?.fileGuid ? "none" : "flex",
                  }}
                >
                  <BookOpen className="h-12 w-12 text-slate-400" />
                </div>
              </div>

              {/* Status Badge */}
              <div className="absolute top-2 right-2">
                <span
                  className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                    book.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {book.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Premium Badge */}
              {book.isPremium && (
                <div className="absolute top-2 left-2">
                  <span className="inline-flex items-center px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                    Premium
                  </span>
                </div>
              )}
            </div>

            {/* Book Info */}
            <div className="p-4">
              <h3
                className="font-medium text-slate-900 truncate cursor-pointer hover:text-slate-700 mb-1"
                onClick={() => {
                  setSelectedBook(book);
                  setShowBookDetails(true);
                }}
                title={book.title}
              >
                {book.title}
              </h3>
              <p
                className="text-sm text-slate-600 truncate mb-2"
                title={book.author}
              >
                by {book.author || "Unknown"}
              </p>

              {/* Category */}
              <div className="mb-3">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {getCategoryName(book.categoryId)}
                </span>
              </div>

              {/* Emotion Tags */}
              {book.emotionTags && book.emotionTags.length > 0 && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {book.emotionTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                    {book.emotionTags.length > 3 && (
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">
                        +{book.emotionTags.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Meta Info */}
              <div className="text-xs text-slate-500 mb-3">
                <div className="flex items-center space-x-3">
                  <span>Added: {formatDate(book.createdAt)}</span>
                  {book.pages && <span>Pages: {book.pages}</span>}
                </div>
                {book.viewCount > 0 && (
                  <div className="mt-1">Views: {book.viewCount}</div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedBook(book);
                    setShowBookDetails(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 text-white text-sm rounded-md hover:bg-slate-900 transition-colors"
                >
                  <Eye className="h-3 w-3" />
                  <span>Details</span>
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleDeleteBook(book._id)}
                    className="p-1.5 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors"
                    title="Delete Book"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center py-8">
          <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 mb-2">No books found</p>
          <p className="text-sm text-slate-400">
            {searchTerm || filterCategory !== "all" || filterStatus !== "all"
              ? "Try adjusting your search or filter criteria"
              : "Get started by adding your first book"}
          </p>
        </div>
      )}

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <form onSubmit={handleCreateBook}>
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold">Add New Book</h3>
                <p className="text-slate-600 text-sm mt-1">
                  Fill in the book details to add it to the collection
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="Book title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Author *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.author}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          author: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="Author name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Category *
                    </label>
                    <select
                      required
                      value={formData.categoryId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          categoryId: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.categoryName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      ISBN
                    </label>
                    <input
                      type="text"
                      value={formData.isbn}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          isbn: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="ISBN number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Published Year
                    </label>
                    <input
                      type="number"
                      value={formData.publishedYear}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          publishedYear: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="2024"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Language
                    </label>
                    <select
                      value={formData.language}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          language: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Sinhala">Sinhala</option>
                      <option value="Tamil">Tamil</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Pages
                    </label>
                    <input
                      type="number"
                      value={formData.pages}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          pages: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="Number of pages"
                    />
                  </div>
                </div>

                {/* File Upload Section */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="font-medium text-slate-900">File Uploads</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        PDF File *
                      </label>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileChange(e, "pdfFile")}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                        required
                      />
                      {files.pdfFile && (
                        <p className="text-sm text-green-600 mt-1">
                          Selected: {files.pdfFile.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Cover Image (Optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "coverImage")}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      />
                      {files.coverImage && (
                        <p className="text-sm text-green-600 mt-1">
                          Selected: {files.coverImage.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    placeholder="Book description..."
                    rows="3"
                  />
                </div>

                {/* Premium Settings */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="font-medium text-slate-900">
                    Access Settings
                  </h4>
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isPremium"
                        checked={formData.isPremium}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            isPremium: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 text-slate-600 focus:ring-slate-600 border-slate-300 rounded"
                      />
                      <label
                        htmlFor="isPremium"
                        className="ml-2 block text-sm text-slate-700"
                      >
                        Premium Book
                      </label>
                    </div>
                    {formData.isPremium && (
                      <div className="flex items-center space-x-2">
                        <label className="text-sm text-slate-700">
                          Preview Pages:
                        </label>
                        <input
                          type="number"
                          value={formData.previewPages}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              previewPages: parseInt(e.target.value) || 15,
                            }))
                          }
                          className="w-20 px-2 py-1 border border-slate-300 rounded focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none text-sm"
                          min="1"
                          max="50"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Emotion Tags */}
                <div className="space-y-3 border-t pt-4">
                  <h4 className="font-medium text-slate-900">Emotion Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {emotionOptions.map((emotion) => (
                      <button
                        key={emotion}
                        type="button"
                        onClick={() => handleEmotionTagsChange(emotion)}
                        className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                          formData.emotionTags.includes(emotion)
                            ? "bg-slate-800 text-white border-slate-800"
                            : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {emotion}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 text-slate-600 focus:ring-slate-600 border-slate-300 rounded"
                  />
                  <label
                    htmlFor="isActive"
                    className="ml-2 block text-sm text-slate-700"
                  >
                    Active Book
                  </label>
                </div>
              </div>

              <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
                <Button
                  type="button"
                  onClick={handleCloseModal}
                  variant="outline"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-slate-800 hover:bg-slate-900"
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    "Create Book"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enhanced Book Details Modal */}
      {showBookDetails && selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">
                {isEditing ? "Edit Book" : "Book Details"}
              </h3>
              <div className="flex items-center space-x-2">
                {!isEditing && (
                  <>
                    <button
                      onClick={handleEditBook}
                      className="px-3 py-1 bg-slate-800 text-white text-sm rounded-md hover:bg-slate-900 transition-colors"
                    >
                      <Edit className="h-4 w-4 inline mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(selectedBook)}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                    >
                      <Download className="h-4 w-4 inline mr-1" />
                      Download
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setShowBookDetails(false);
                    setSelectedBook(null);
                    setIsEditing(false);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {!isEditing ? (
                // View Mode
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Cover Image */}
                  <div className="lg:col-span-1">
                    <div className="w-full h-64 bg-slate-100 rounded-lg overflow-hidden">
                      {selectedBook.coverImage?.fileGuid ? (
                        <img
                          src={`http://localhost:3000/api/books/cover/${selectedBook.coverImage.fileGuid}`}
                          alt={selectedBook.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{
                          display: selectedBook.coverImage?.fileGuid
                            ? "none"
                            : "flex",
                        }}
                      >
                        <BookOpen className="h-16 w-16 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  {/* Book Information */}
                  <div className="lg:col-span-2 space-y-4">
                    <div>
                      <h4 className="font-medium text-slate-900 mb-3">
                        Book Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Title
                          </label>
                          <p className="text-slate-900 font-medium">
                            {selectedBook.title}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Author
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.author || "Unknown"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Category
                          </label>
                          <p className="text-slate-900">
                            {getCategoryName(selectedBook.categoryId)}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            ISBN
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.isbn || "N/A"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Language
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.language || "English"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Published Year
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.publishedYear || "N/A"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Pages
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.pages || "N/A"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Status
                          </label>
                          <span
                            className={`inline-flex items-center px-2 py-1 text-sm rounded-full ${
                              selectedBook.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {selectedBook.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Access Type
                          </label>
                          <span
                            className={`inline-flex items-center px-2 py-1 text-sm rounded-full ${
                              selectedBook.isPremium
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {selectedBook.isPremium
                              ? `Premium (${selectedBook.previewPages} preview pages)`
                              : "Free"}
                          </span>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Added Date
                          </label>
                          <p className="text-slate-900">
                            {formatDate(selectedBook.createdAt)}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Views
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.viewCount || 0}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-600">
                            Uploaded By
                          </label>
                          <p className="text-slate-900">
                            {selectedBook.uploadedBy?.userName || "Unknown"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {selectedBook.description && (
                      <div>
                        <h4 className="font-medium text-slate-900 mb-3">
                          Description
                        </h4>
                        <p className="text-slate-600">
                          {selectedBook.description}
                        </p>
                      </div>
                    )}

                    {selectedBook.emotionTags &&
                      selectedBook.emotionTags.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-900 mb-3">
                            Emotion Tags
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedBook.emotionTags.map((tag) => (
                              <span
                                key={tag}
                                className="px-3 py-1 bg-slate-100 text-slate-700 text-sm rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              ) : (
                // Edit Mode
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveEdit();
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Cover Image Upload */}
                    <div className="lg:col-span-1">
                      <h4 className="font-medium text-slate-900 mb-3">
                        Cover Image
                      </h4>
                      <div className="w-full h-64 bg-slate-100 rounded-lg overflow-hidden mb-3">
                        {selectedBook.coverImage?.fileGuid ? (
                          <img
                            src={`http://localhost:3000/api/books/cover/${selectedBook.coverImage.fileGuid}`}
                            alt={selectedBook.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{
                            display: selectedBook.coverImage?.fileGuid
                              ? "none"
                              : "flex",
                          }}
                        >
                          <BookOpen className="h-16 w-16 text-slate-400" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          New Cover Image
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleEditFileChange(e, "coverImage")
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                        />
                        {editFiles.coverImage && (
                          <p className="text-sm text-green-600 mt-1">
                            Selected: {editFiles.coverImage.name}
                          </p>
                        )}
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          New PDF File
                        </label>
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={(e) => handleEditFileChange(e, "pdfFile")}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                        />
                        {editFiles.pdfFile && (
                          <p className="text-sm text-green-600 mt-1">
                            Selected: {editFiles.pdfFile.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Edit Form Fields */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={editFormData.title || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Author *
                          </label>
                          <input
                            type="text"
                            required
                            value={editFormData.author || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                author: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Category *
                          </label>
                          <select
                            required
                            value={editFormData.categoryId || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                categoryId: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          >
                            <option value="">Select Category</option>
                            {categories.map((category) => (
                              <option key={category._id} value={category._id}>
                                {category.categoryName}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            ISBN
                          </label>
                          <input
                            type="text"
                            value={editFormData.isbn || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                isbn: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Published Year
                          </label>
                          <input
                            type="number"
                            value={editFormData.publishedYear || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                publishedYear: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Language
                          </label>
                          <select
                            value={editFormData.language || "English"}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                language: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          >
                            <option value="English">English</option>
                            <option value="Sinhala">Sinhala</option>
                            <option value="Tamil">Tamil</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Pages
                          </label>
                          <input
                            type="number"
                            value={editFormData.pages || ""}
                            onChange={(e) =>
                              setEditFormData((prev) => ({
                                ...prev,
                                pages: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Description
                        </label>
                        <textarea
                          value={editFormData.description || ""}
                          onChange={(e) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              description: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                          rows="3"
                        />
                      </div>

                      {/* Premium Settings */}
                      <div className="space-y-4 border-t pt-4">
                        <h4 className="font-medium text-slate-900">
                          Access Settings
                        </h4>
                        <div className="flex items-center space-x-6">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              id="editIsPremium"
                              checked={editFormData.isPremium || false}
                              onChange={(e) =>
                                setEditFormData((prev) => ({
                                  ...prev,
                                  isPremium: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 text-slate-600 focus:ring-slate-600 border-slate-300 rounded"
                            />
                            <label
                              htmlFor="editIsPremium"
                              className="ml-2 block text-sm text-slate-700"
                            >
                              Premium Book
                            </label>
                          </div>
                          {editFormData.isPremium && (
                            <div className="flex items-center space-x-2">
                              <label className="text-sm text-slate-700">
                                Preview Pages:
                              </label>
                              <input
                                type="number"
                                value={editFormData.previewPages || 15}
                                onChange={(e) =>
                                  setEditFormData((prev) => ({
                                    ...prev,
                                    previewPages:
                                      parseInt(e.target.value) || 15,
                                  }))
                                }
                                className="w-20 px-2 py-1 border border-slate-300 rounded focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none text-sm"
                                min="1"
                                max="50"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Emotion Tags */}
                      <div className="space-y-3 border-t pt-4">
                        <h4 className="font-medium text-slate-900">
                          Emotion Tags
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {emotionOptions.map((emotion) => (
                            <button
                              key={emotion}
                              type="button"
                              onClick={() =>
                                handleEditEmotionTagsChange(emotion)
                              }
                              className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                editFormData.emotionTags?.includes(emotion)
                                  ? "bg-slate-800 text-white border-slate-800"
                                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-500"
                              }`}
                            >
                              {emotion}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="editIsActive"
                          checked={editFormData.isActive || false}
                          onChange={(e) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              isActive: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 text-slate-600 focus:ring-slate-600 border-slate-300 rounded"
                        />
                        <label
                          htmlFor="editIsActive"
                          className="ml-2 block text-sm text-slate-700"
                        >
                          Active Book
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Save/Cancel Buttons */}
                  <div className="flex justify-end space-x-3 border-t pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Saving...
                        </div>
                      ) : (
                        "Save Changes"
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBooks;
