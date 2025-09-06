import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  BookOpen,
  Star,
  Heart,
  Download,
  X,
  SlidersHorizontal,
  Eye,
  Tag,
  CheckCircle,
} from "lucide-react";

const SearchSection = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    categories: [],
    language: "all",
    isPremium: "all",
  });

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Search functionality with debounce
  useEffect(() => {
    if (
      searchQuery.trim() === "" &&
      selectedFilters.categories.length === 0 &&
      selectedFilters.language === "all" &&
      selectedFilters.isPremium === "all"
    ) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);

    const searchTimeout = setTimeout(() => {
      performSearch();
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery, selectedFilters]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/category/view");
      const data = await response.json();
      if (response.ok) {
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const performSearch = async () => {
    try {
      const queryParams = new URLSearchParams();

      if (searchQuery.trim()) {
        queryParams.append("search", searchQuery.trim());
      }

      // Add category filters
      if (selectedFilters.categories.length > 0) {
        selectedFilters.categories.forEach((categoryId) => {
          queryParams.append("category[]", categoryId);
        });
      }

      // Add other filters
      if (selectedFilters.language !== "all") {
        queryParams.append("language", selectedFilters.language);
      }

      if (selectedFilters.isPremium !== "all") {
        queryParams.append("isPremium", selectedFilters.isPremium);
      }

      queryParams.append("limit", "4");

      const response = await fetch(
        `http://localhost:3000/api/books/viewAll?${queryParams}`
      );
      const data = await response.json();

      if (response.ok) {
        setSearchResults(data.books);
      } else {
        console.error("Search error:", data.message);
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Error performing search:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const getCategoryName = (categoryId) => {
    if (typeof categoryId === "object" && categoryId?.categoryName) {
      return categoryId.categoryName;
    }
    const category = categories.find((cat) => cat._id === categoryId);
    return category ? category.categoryName : "Unknown";
  };

  const handleViewBook = (book) => {
    navigate(`/read/${book._id}`);
  };

  const handleSeeMore = () => {
    const queryParams = new URLSearchParams();

    if (searchQuery.trim()) {
      queryParams.append("search", searchQuery.trim());
    }

    if (selectedFilters.categories.length > 0) {
      queryParams.append("category", selectedFilters.categories[0]); // Browse page handles single category
    }

    if (selectedFilters.language !== "all") {
      queryParams.append("language", selectedFilters.language);
    }

    if (selectedFilters.isPremium !== "all") {
      queryParams.append("isPremium", selectedFilters.isPremium);
    }

    navigate(`/browse?${queryParams}`);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSelectedFilters({
      categories: [],
      language: "all",
      isPremium: "all",
    });
    setSearchResults([]);
  };

  const toggleCategory = (categoryId) => {
    setSelectedFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const updateFilter = (filterType, value) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const hasActiveFilters =
    selectedFilters.categories.length > 0 ||
    selectedFilters.language !== "all" ||
    selectedFilters.isPremium !== "all";

  // Display only first 4 results
  const displayedResults = searchResults.slice(0, 4);

  return (
    <section className="py-16 bg-amber-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Discover Your Next Great Read
          </h2>
          <p className="text-lg text-amber-100 max-w-2xl mx-auto">
            Search through thousands of books and find exactly what you're
            looking for
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <Input
              type="text"
              placeholder="Search books, authors, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-24 py-4 text-lg border-2 border-slate-200 focus:border-amber-500 bg-white text-slate-800 placeholder-slate-400 rounded-xl shadow-lg transition-all"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`mr-2 text-slate-600 hover:text-amber-600 hover:bg-slate-50 transition-colors ${
                  hasActiveFilters ? "bg-amber-50 text-amber-600" : ""
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 bg-amber-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {selectedFilters.categories.length +
                      (selectedFilters.language !== "all" ? 1 : 0) +
                      (selectedFilters.isPremium !== "all" ? 1 : 0)}
                  </span>
                )}
              </Button>
              {(searchQuery || hasActiveFilters) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearSearch}
                  className="text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-white rounded-xl border-2 border-amber-100 shadow-lg p-6">
              <div className="space-y-6">
                {/* Categories Filter */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
                    <Tag className="h-5 w-5 mr-2 text-amber-600" />
                    Categories
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {categories.map((category) => (
                      <label
                        key={category._id}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                          selectedFilters.categories.includes(category._id)
                            ? "bg-amber-50 border-amber-300 text-amber-800"
                            : "bg-white border-slate-200 text-slate-700 hover:border-amber-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedFilters.categories.includes(
                            category._id
                          )}
                          onChange={() => toggleCategory(category._id)}
                          className="sr-only"
                        />
                        <span className="text-sm font-medium">
                          {category.categoryName}
                        </span>
                        {selectedFilters.categories.includes(category._id) && (
                          <CheckCircle className="h-4 w-4 ml-auto text-amber-600" />
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Other Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Language Filter */}
                  <div>
                    <h4 className="text-md font-semibold text-slate-800 mb-3">
                      Language
                    </h4>
                    <div className="space-y-2">
                      {["all", "English", "Sinhala", "Tamil"].map((lang) => (
                        <label
                          key={lang}
                          className={`flex items-center p-2 rounded-lg cursor-pointer transition-all ${
                            selectedFilters.language === lang
                              ? "bg-amber-50 text-amber-800"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="language"
                            value={lang}
                            checked={selectedFilters.language === lang}
                            onChange={(e) =>
                              updateFilter("language", e.target.value)
                            }
                            className="sr-only"
                          />
                          <span className="text-sm font-medium">
                            {lang === "all" ? "All Languages" : lang}
                          </span>
                          {selectedFilters.language === lang && (
                            <CheckCircle className="h-4 w-4 ml-auto text-amber-600" />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Access Type Filter */}
                  <div>
                    <h4 className="text-md font-semibold text-slate-800 mb-3">
                      Access Type
                    </h4>
                    <div className="space-y-2">
                      {[
                        { value: "all", label: "All Books" },
                        { value: "false", label: "Free Books" },
                        { value: "true", label: "Premium Books" },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`flex items-center p-2 rounded-lg cursor-pointer transition-all ${
                            selectedFilters.isPremium === option.value
                              ? "bg-amber-50 text-amber-800"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="isPremium"
                            value={option.value}
                            checked={selectedFilters.isPremium === option.value}
                            onChange={(e) =>
                              updateFilter("isPremium", e.target.value)
                            }
                            className="sr-only"
                          />
                          <span className="text-sm font-medium">
                            {option.label}
                          </span>
                          {selectedFilters.isPremium === option.value && (
                            <CheckCircle className="h-4 w-4 ml-auto text-amber-600" />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filter Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <div className="text-sm text-slate-600">
                    {hasActiveFilters ? (
                      <span>
                        {selectedFilters.categories.length +
                          (selectedFilters.language !== "all" ? 1 : 0) +
                          (selectedFilters.isPremium !== "all" ? 1 : 0)}{" "}
                        filter
                        {selectedFilters.categories.length +
                          (selectedFilters.language !== "all" ? 1 : 0) +
                          (selectedFilters.isPremium !== "all" ? 1 : 0) !==
                        1
                          ? "s"
                          : ""}{" "}
                        applied
                      </span>
                    ) : (
                      <span>No filters applied</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {hasActiveFilters && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearSearch}
                        className="text-slate-600 border-slate-300 hover:bg-slate-50"
                      >
                        Clear All
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => setShowAdvancedFilters(false)}
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Tags */}
        {hasActiveFilters && !showAdvancedFilters && (
          <div className="max-w-4xl mx-auto mb-6">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-slate-600 mr-2">
                Active filters:
              </span>
              {selectedFilters.categories.map((categoryId) => {
                const category = categories.find(
                  (cat) => cat._id === categoryId
                );
                return category ? (
                  <Badge
                    key={categoryId}
                    variant="secondary"
                    className="bg-amber-100 text-amber-800 hover:bg-amber-200 cursor-pointer"
                    onClick={() => toggleCategory(categoryId)}
                  >
                    {category.categoryName}
                    <X className="h-3 w-3 ml-1" />
                  </Badge>
                ) : null;
              })}
              {selectedFilters.language !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer"
                  onClick={() => updateFilter("language", "all")}
                >
                  {selectedFilters.language}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              {selectedFilters.isPremium !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer"
                  onClick={() => updateFilter("isPremium", "all")}
                >
                  {selectedFilters.isPremium === "true" ? "Premium" : "Free"}{" "}
                  Books
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSearch}
                className="text-slate-500 hover:text-slate-700 ml-2"
              >
                Clear all
              </Button>
            </div>
          </div>
        )}

        {/* Search Results */}
        {(searchQuery || searchResults.length > 0) && (
          <div className="max-w-6xl mx-auto">
            {isSearching ? (
              <div className="text-center py-12">
                <div className="text-amber-100 text-lg">Searching...</div>
              </div>
            ) : (
              <>
                {searchResults.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-16 w-16 text-amber-200 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">
                      No books found
                    </h3>
                    <p className="text-amber-100 mb-4">
                      Try adjusting your search terms
                    </p>
                    <Button
                      onClick={clearSearch}
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10 hover:border-white transition-all"
                    >
                      Clear Search
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <p className="text-amber-100 text-center">
                        Found {searchResults.length} book
                        {searchResults.length !== 1 ? "s" : ""} for "
                        {searchQuery}"
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {searchResults.map((book) => (
                        <Card
                          key={book._id}
                          className="group hover:shadow-2xl hover:shadow-amber-900/20 transition-all duration-300 bg-white border-none overflow-hidden hover:scale-105 cursor-pointer"
                          onClick={() => handleViewBook(book)}
                        >
                          <div className="relative overflow-hidden">
                            {book.coverImage?.fileGuid ? (
                              <img
                                src={`http://localhost:3000/api/books/cover/${book.coverImage.fileGuid}`}
                                alt={book.title}
                                className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                            ) : (
                              <div className="w-full h-48 bg-slate-100 flex items-center justify-center">
                                <BookOpen className="h-16 w-16 text-slate-400" />
                              </div>
                            )}
                            {book.isPremium ? (
                              <Badge className="absolute top-2 right-2 bg-amber-500 text-white text-xs">
                                Premium
                              </Badge>
                            ) : (
                              <Badge className="absolute top-2 right-2 bg-green-500 text-white text-xs">
                                Free
                              </Badge>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-slate-800 mb-1 line-clamp-2 group-hover:text-amber-600 transition-colors">
                              {book.title}
                            </h4>
                            <p className="text-sm text-slate-600 mb-2">
                              by {book.author}
                            </p>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-1">
                                <Eye className="h-4 w-4 text-blue-500" />
                                <span className="text-sm text-slate-700 font-medium">
                                  {book.viewCount || 0}
                                </span>
                              </div>
                              {book.pages && (
                                <span className="text-xs text-slate-500">
                                  {book.pages} pages
                                </span>
                              )}
                            </div>
                            <div className="flex items-center">
                              <Tag className="h-3 w-3 text-slate-400 mr-1" />
                              <Badge
                                variant="secondary"
                                className="text-xs bg-slate-100 text-slate-600"
                              >
                                {getCategoryName(book.categoryId)}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {searchResults.length >= 4 && (
                      <div className="mt-8 text-center">
                        <Button
                          onClick={handleSeeMore}
                          className="bg-white text-amber-600 hover:bg-amber-50 border-2 border-white shadow-lg hover:shadow-xl transition-all font-semibold"
                        >
                          See More Books
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default SearchSection;
