import React, { useState, useEffect } from 'react';
import BookCard from './BookCard';

const BookRecommendations = ({ emotion }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooksByEmotion = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch books that have the detected emotion as a tag
        const response = await fetch(`http://localhost:3000/api/books/viewAll`);
        if (!response.ok) {
          throw new Error('Failed to fetch books');
        }
        
        const data = await response.json();
        
        console.log('All books from API:', data.books);
        console.log('Looking for emotion:', emotion);
        
        // Convert emotion to lowercase to match database
        const emotionLower = emotion.toLowerCase();
        console.log('Looking for emotion (lowercase):', emotionLower);
        
        // Filter books by emotion tag
        const emotionBooks = data.books?.filter(book => {
          console.log(`Book: ${book.title}, emotionTags:`, book.emotionTags);
          return book.emotionTags && book.emotionTags.includes(emotionLower);
        }) || [];
        
        console.log('Filtered emotion books:', emotionBooks);
        
        // Only show books that match the emotion
        const recommendedBooks = emotionBooks.slice(0, 3); // Show only 3 emotion-matched books
        
        // Transform books to include proper cover image URLs  
        const booksWithCovers = recommendedBooks.map(book => ({
          ...book,
          cover: book.coverImage?.fileGuid 
            ? `http://localhost:3000/api/books/cover/${book.coverImage.fileGuid}`
            : '/api/placeholder/200/300',
          emotion: emotion // Add emotion for the badge
        }));
        
        console.log('Final books to display:', booksWithCovers);
        setBooks(booksWithCovers);
      } catch (err) {
        console.error('Error fetching books:', err);
        setError(err.message);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    if (emotion) {
      fetchBooksByEmotion();
    }
  }, [emotion]);

  if (loading) {
    return (
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              Finding Books for Your <span className="text-amber-600 capitalize">{emotion}</span> Mood
            </h2>
            <div className="animate-pulse">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="w-full h-48 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              Books for Your <span className="text-amber-600 capitalize">{emotion}</span> Mood
            </h2>
            <p className="text-red-600">Error loading books: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="emotion-books" className="py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">
            Books for Your <span className="text-amber-600 capitalize">{emotion}</span> Mood
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {books.length > 0 
              ? `Found ${books.length} books tagged with "${emotion}" emotion`
              : "Here are some recommended books from our library"
            }
          </p>
        </div>
        
        {books.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map(book => (
              <BookCard key={book._id} book={book} isPremium />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600 mb-4">
              No books found with "{emotion}" emotion tag yet.
            </p>
            <p className="text-sm text-slate-500">
              Check back later as we add more books to our collection!
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default BookRecommendations;