import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Lock,
  Crown,
  Home,
  AlertTriangle,
  Loader,
  MessageCircle,
  Star,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import "pdfjs-dist/web/pdf_viewer.css";
import Comments from "./Comments";

// Set up PDF.js worker (using local worker)
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const PDFReader = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const pdfDocRef = useRef(null);

  // State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageLoading, setPageLoading] = useState(false);

  // Book and User State
  const [book, setBook] = useState(null);
  const [user, setUser] = useState(null);
  const [maxAllowedPage, setMaxAllowedPage] = useState(15);
  const [isUserPremium, setIsUserPremium] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchBookDetails();
    checkUserStatus();
    fetchBookReviews();
  }, [bookId]);

  const fetchBookReviews = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/reviews/book/${bookId}`
      );
      const data = await response.json();

      if (response.ok && data.success) {
        setComments(data.data.reviews);
      } else {
        console.error("Failed to fetch reviews:", data.message);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  // Effect to render page when PDF loads or page changes
  useEffect(() => {
    if (pdfDocRef.current && canvasRef.current && totalPages > 0 && !loading) {
      console.log("useEffect triggered - rendering page:", currentPage);
      renderPage(currentPage);
    }
  }, [totalPages, currentPage, scale, rotation]);

  const fetchBookDetails = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/books/viewAll?limit=1000`
      );
      const data = await response.json();

      if (response.ok && data.books) {
        const bookData = data.books.find((book) => book._id === bookId);
        if (bookData && bookData.pdfFile?.fileGuid) {
          setBook(bookData);
          setMaxAllowedPage(bookData.previewPages || 15);
          await loadPDF(bookData.pdfFile.fileGuid);
        } else {
          setError("Book not found or no PDF available");
          setLoading(false);
        }
      } else {
        setError("Book not found");
        setLoading(false);
      }
    } catch (error) {
      setError("Failed to load book");
      setLoading(false);
    }
  };

  const loadPDF = async (fileGuid) => {
    try {
      const pdfUrl = `http://localhost:3000/api/books/pdf/${fileGuid}`;
      const token = localStorage.getItem("token");

      const response = await fetch(pdfUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        throw new Error("Failed to load PDF");
      }

      const pdfArrayBuffer = await response.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: pdfArrayBuffer })
        .promise;

      pdfDocRef.current = pdfDoc;
      setTotalPages(pdfDoc.numPages);
      setLoading(false);
      // Initial page will be rendered by useEffect
    } catch (error) {
      console.error("Error loading PDF:", error);
      setError("Failed to load PDF document");
      setLoading(false);
    }
  };

  const renderPage = async (pageNum, pdfDoc = pdfDocRef.current) => {
    if (!pdfDoc || !canvasRef.current) {
      console.log("Missing PDF doc or canvas:", {
        pdfDoc: !!pdfDoc,
        canvas: !!canvasRef.current,
      });
      return;
    }

    setPageLoading(true);

    try {
      const page = await pdfDoc.getPage(pageNum);
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      // Clear the canvas first
      context.clearRect(0, 0, canvas.width, canvas.height);

      // Get viewport with current scale and rotation
      const viewport = page.getViewport({ scale, rotation });

      // Set canvas dimensions to match viewport
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Set a white background
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      console.log("Rendering page:", pageNum, "viewport:", {
        width: viewport.width,
        height: viewport.height,
        scale,
        rotation,
      });

      await page.render(renderContext).promise;
      setPageLoading(false);
    } catch (error) {
      console.error("Error rendering page:", error);
      setPageLoading(false);
    }
  };

  const checkUserStatus = () => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setIsUserPremium(parsedUser.isPremium || false);
    }
  };

  const handleAddReview = async (rating, comment = "") => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3000/api/reviews/book/${bookId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: rating,
            comment: comment,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        // Refresh reviews to show the new/updated review
        await fetchBookReviews();
      } else {
        if (data.requiresPremium) {
          setShowUpgradePrompt(true);
        } else {
          alert(data.message || "Failed to add review");
        }
      }
    } catch (error) {
      console.error("Error adding review:", error);
      alert("Failed to add review");
    }
  };

  const goToPrevPage = () => {
    const prevPage = Math.max(1, currentPage - 1);
    if (prevPage !== currentPage) {
      setCurrentPage(prevPage);
      // useEffect will handle rendering
    }
  };

  const goToNextPage = () => {
    const nextPage = currentPage + 1;

    if (!isUserPremium && nextPage > maxAllowedPage) {
      setShowUpgradePrompt(true);
      return;
    }

    if (nextPage <= totalPages) {
      setCurrentPage(nextPage);
      // useEffect will handle rendering
    }
  };

  const goToPage = (page) => {
    if (!isUserPremium && page > maxAllowedPage) {
      setShowUpgradePrompt(true);
      return;
    }

    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setCurrentPage(page);
      // useEffect will handle rendering
    }
  };

  const zoomIn = () => {
    const newScale = Math.min(3.0, scale + 0.2);
    setScale(newScale);
    // useEffect will handle rendering
  };

  const zoomOut = () => {
    const newScale = Math.max(0.5, scale - 0.2);
    setScale(newScale);
    // useEffect will handle rendering
  };

  const rotateRight = () => {
    const newRotation = (rotation + 90) % 360;
    setRotation(newRotation);
    // useEffect will handle rendering
  };

  const handleDownload = async () => {
    if (!isUserPremium) {
      setShowUpgradePrompt(true);
      return;
    }

    if (book?.pdfFile?.fileGuid) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:3000/api/books/pdf/${book.pdfFile.fileGuid}?download=true`,
          {
            headers: {
              Authorization: `Bearer ${token || ""}`,
            },
          }
        );

        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.style.display = "none";
          a.href = url;
          a.download = book.pdfFile.originalName || `${book.title}.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
        } else {
          const errorData = await response.json();
          if (errorData.requiresPremium) {
            setShowUpgradePrompt(true);
          } else {
            alert("Download failed: " + errorData.message);
          }
        }
      } catch (error) {
        alert("Download failed");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-12 w-12 text-blue-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading book...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Error Loading Book
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button
            onClick={() => navigate("/browse")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Browse
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-white shadow-sm border-b px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/browse")}
              className="text-gray-600 hover:text-gray-900"
            >
              <Home className="h-4 w-4 mr-2" />
              Back
            </Button>
            {book && (
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {book.title}
                </h1>
                <p className="text-sm text-gray-600">by {book.author}</p>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {!isUserPremium && (
              <div className="flex items-center space-x-2 bg-amber-50 px-3 py-1 rounded-lg">
                <Lock className="h-4 w-4 text-amber-600" />
                <span className="text-sm text-amber-800">
                  Preview: {maxAllowedPage} pages
                </span>
              </div>
            )}

            {isUserPremium && (
              <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-lg">
                <Crown className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-800">Premium Access</span>
              </div>
            )}

            <Button
              size="sm"
              onClick={handleDownload}
              className={`${
                isUserPremium
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              <Download className="h-4 w-4 mr-2" />
              {isUserPremium ? "Download" : "Upgrade to Download"}
            </Button>
          </div>
        </div>
      </header>

      {/* Page Viewer */}
      <div className="flex flex-col items-center justify-center min-h-screen pt-4 pb-20">
        <div className="bg-white shadow-2xl mb-4 relative">
          {book?.pdfFile?.fileGuid ? (
            <div className="relative overflow-auto">
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto border"
                style={{
                  transform: `rotate(${rotation}deg)`,
                }}
              />

              {/* Loading overlay */}
              {pageLoading && (
                <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
                  <div className="text-center">
                    <Loader className="h-8 w-8 text-blue-500 animate-spin mx-auto mb-2" />
                    <p className="text-gray-600">
                      Loading page {currentPage}...
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-96 w-96 bg-gray-100">
              <div className="text-center p-8">
                <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <p className="text-red-600">No PDF file available</p>
              </div>
            </div>
          )}

          {/* Page restriction overlay for non-premium users */}
          {!isUserPremium && currentPage > maxAllowedPage && (
            <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
              <div className="text-center text-white">
                <Lock className="h-16 w-16 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Premium Content</h3>
                <p className="mb-4">Upgrade to premium to continue reading</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Page Navigation */}
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={goToPrevPage}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={currentPage}
                  onChange={(e) => goToPage(parseInt(e.target.value))}
                  className="w-16 px-2 py-1 text-center border rounded"
                  min="1"
                  max={totalPages}
                />
                <span className="text-sm text-gray-600">of {totalPages}</span>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={goToNextPage}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="outline" onClick={zoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600 min-w-16 text-center">
                {Math.round(scale * 100)}%
              </span>
              <Button size="sm" variant="outline" onClick={zoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={rotateRight}>
                <RotateCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-2">
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(currentPage / totalPages) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs text-gray-500">
                {currentPage}/{totalPages}
              </span>
            </div>

            {/* Preview limit indicator for non-premium users */}
            {!isUserPremium && (
              <div className="flex items-center mt-1">
                <div className="flex-1 bg-gray-200 rounded-full h-1 mr-2 relative">
                  <div
                    className="bg-amber-400 h-1 rounded-full"
                    style={{
                      width: `${(maxAllowedPage / totalPages) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-amber-600">
                  Free: {maxAllowedPage} pages
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upgrade Prompt Modal */}
      {showUpgradePrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <div className="text-center">
              <Crown className="h-16 w-16 text-amber-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Upgrade to Premium
              </h3>
              <p className="text-gray-600 mb-6">
                Continue reading and download books with premium access. You've
                reached the {maxAllowedPage}-page preview limit for free users.
              </p>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowUpgradePrompt(false)}
                  className="flex-1"
                >
                  Continue Preview
                </Button>
                <Button
                  onClick={() => {
                    setShowUpgradePrompt(false);
                    navigate("/subscription");
                  }}
                  className="flex-1 bg-amber-600 hover:bg-amber-700"
                >
                  Upgrade Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button for Reviews */}
      <div className="fixed bottom-20 right-4 z-40">
        <Button
          onClick={() => setShowCommentsModal(true)}
          className="rounded-full w-16 h-16 bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all duration-200"
          size="sm"
          title="Reviews & Ratings"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>

      {/* Comments Modal */}
      {showCommentsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center">
                <MessageCircle className="h-5 w-5 mr-2" />
                {book?.title || "Book"} - Reviews & Comments
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCommentsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </Button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <Comments
                bookId={bookId}
                comments={comments}
                onAddReview={handleAddReview}
                canAddReview={isUserPremium}
                currentUser={user}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PDFReader;
