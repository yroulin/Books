import React, { useState, useEffect } from 'react';
import { searchBooks, GoogleBooksApiError } from '../services/googleBooksApi';
import { useBookStore } from '../store/bookStore';
import { Book, UserBook } from '../types';

interface BookSearchProps {
  query: string;
  onClose: () => void;
}

const BookSearch: React.FC<BookSearchProps> = ({ query: initialQuery, onClose }) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addBook, books } = useBookStore();

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const searchResults = await searchBooks(searchQuery);
      setResults(searchResults);
    } catch (err) {
      if (err instanceof GoogleBooksApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    handleSearch(query);
  };

  const handleAddBook = (book: Book) => {
    const userBook: UserBook = {
      ...book,
      status: 'want-to-read',
      dateAdded: new Date().toISOString(),
      notes: [],
    };
    addBook(userBook);
  };

  const isBookInLibrary = (bookId: string) => {
    return books.some(book => book.id === bookId);
  };

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="book-list">
      <div className="book-list-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 className="book-list-title">Search Books</h1>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ marginBottom: '24px' }}>
          <div className="search-container" style={{ width: '100%' }}>
            <div className="search-icon">⌕</div>
            <input
              type="text"
              placeholder="Search for books by title, author, or ISBN..."
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              style={{ width: '100%' }}
            />
          </div>
        </form>
      </div>

      {error && (
        <div style={{ 
          background: '#fee', 
          color: '#c33', 
          padding: '16px', 
          borderRadius: '8px', 
          marginBottom: '24px' 
        }}>
          {error}
        </div>
      )}

      {isLoading && (
        <div className="empty-state">
          <h3>Searching...</h3>
          <p>Please wait while we find books for you.</p>
        </div>
      )}

      {results.length === 0 && !isLoading && !error && query && (
        <div className="empty-state">
          <h3>No books found for "{query}"</h3>
          <p>Try searching with different keywords or check your spelling.</p>
        </div>
      )}

      <div className="books-grid">
        {results.map((book) => (
          <div key={book.id} className="book-item">
            <div className="book-details">
              <div className="book-genre">
                {book.categories?.[0] || 'Unknown'}
              </div>
              <h3 className="book-title">{book.title}</h3>
              <p className="book-author">{book.authors.join(', ')}</p>
              
              {book.description && (
                <p style={{ 
                  color: '#666', 
                  fontSize: '14px', 
                  marginTop: '8px',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {book.description}
                </p>
              )}

              <div style={{ marginTop: '16px' }}>
                {isBookInLibrary(book.id) ? (
                  <button 
                    style={{
                      background: '#f0f0f0',
                      color: '#666',
                      border: '1px solid #ddd',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      cursor: 'not-allowed'
                    }}
                    disabled
                  >
                    Already in Library
                  </button>
                ) : (
                  <button
                    style={{
                      background: '#007bff',
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                    onClick={() => handleAddBook(book)}
                  >
                    ＋ Add to Library
                  </button>
                )}
              </div>
            </div>
            <img
              src={book.imageUrl || `https://via.placeholder.com/120x160/e0e0e0/666?text=${encodeURIComponent(book.title.slice(0, 10))}`}
              alt={book.title}
              className="book-image"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookSearch;