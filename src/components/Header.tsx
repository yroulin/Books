import React, { useState, useEffect, useRef } from 'react';
import { searchBooks, GoogleBooksApiError } from '../services/googleBooksApi';
import { Book } from '../types';

interface HeaderProps {
  onSearch: (query: string) => void;
  onNavigate: (view: 'dashboard' | 'books' | 'search' | 'profile') => void;
  currentView: 'dashboard' | 'books' | 'search' | 'profile';
}

const Header: React.FC<HeaderProps> = ({ onSearch, onNavigate, currentView }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Book[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      setShowSuggestions(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // If query is empty, hide suggestions
    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Debounce search - wait 300ms after user stops typing
    searchTimeoutRef.current = setTimeout(async () => {
      if (value.trim().length >= 2) {
        setIsLoading(true);
        try {
          const results = await searchBooks(value.trim(), 5); // Limit to 5 suggestions
          setSuggestions(results);
          setShowSuggestions(true);
        } catch (error) {
          console.error('Search suggestions error:', error);
          setSuggestions([]);
        } finally {
          setIsLoading(false);
        }
      }
    }, 300);
  };

  const handleSuggestionClick = (book: Book) => {
    setSearchQuery(book.title);
    onSearch(book.title);
    setShowSuggestions(false);
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <header className="header">
      <div className="header-content">
        <a href="#" className="logo" onClick={(e) => {
          e.preventDefault();
          onNavigate('dashboard');
        }}>
          <div className="logo-icon">■</div>
          BookTracker
        </a>

        <nav className="nav-links">
          <a
            href="#"
            className={`nav-link ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('dashboard');
            }}
          >
            Home
          </a>
          <a
            href="#"
            className={`nav-link ${currentView === 'books' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('books');
            }}
          >
            My Books
          </a>
          <a href="#" className="nav-link">Browse</a>
          <a href="#" className="nav-link">Community</a>
        </nav>

        <div className="header-actions">
          <div className="search-container" ref={searchContainerRef}>
            <form onSubmit={handleSearchSubmit}>
              <div className="search-icon">⌕</div>
              <input
                type="text"
                placeholder="Search books..."
                className="search-input"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleInputFocus}
              />
            </form>

            {/* Search Suggestions Dropdown */}
            {showSuggestions && (
              <div className="search-suggestions">
                {isLoading ? (
                  <div className="search-suggestion-item loading">
                    <span>Searching...</span>
                  </div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((book) => (
                    <div
                      key={book.id}
                      className="search-suggestion-item"
                      onClick={() => handleSuggestionClick(book)}
                    >
                      <img
                        src={book.imageUrl || `https://via.placeholder.com/40x60/e0e0e0/666?text=${encodeURIComponent(book.title.slice(0, 2))}`}
                        alt={book.title}
                        className="suggestion-image"
                      />
                      <div className="suggestion-details">
                        <div className="suggestion-title">{book.title}</div>
                        <div className="suggestion-author">by {book.authors.join(', ')}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="search-suggestion-item no-results">
                    <span>No books found</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            className="add-books-button"
            onClick={() => onNavigate('search')}
            title="Add Books"
          >
            ＋
          </button>

          {/* <button className="notification-button">○</button> */}

          <img
            src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face"
            alt="Profile"
            className="profile-avatar"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('profile');
            }}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;