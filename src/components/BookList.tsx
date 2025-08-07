import React, { useState } from 'react';
import { useBookStore } from '../store/bookStore';
import { ReadingStatus } from '../types';

interface BookListProps {
  status: ReadingStatus | 'all';
  onStatusChange: (status: ReadingStatus | 'all') => void;
  onBookSelect: (bookId: string) => void;
  onAddBooks?: () => void;
}

const BookList: React.FC<BookListProps> = ({ status, onStatusChange, onBookSelect, onAddBooks }) => {
  const { books, getBooksByStatus, removeBook, changeBookStatus } = useBookStore();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const displayBooks = status === 'all' ? books : getBooksByStatus(status);

  const tabs = [
    { key: 'all' as const, label: 'All' },
    { key: 'want-to-read' as const, label: 'Want to Read' },
    { key: 'reading' as const, label: 'Reading' },
    { key: 'read' as const, label: 'Finished' },
  ];

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className="star">
        {i < Math.floor(rating) ? '★' : '☆'}
      </span>
    ));
  };

  const handleMenuClick = (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === bookId ? null : bookId);
  };

  const handleStatusChange = (e: React.MouseEvent, bookId: string, newStatus: ReadingStatus) => {
    e.stopPropagation();
    changeBookStatus(bookId, newStatus);
    setOpenMenuId(null);
  };

  const handleDeleteBook = (e: React.MouseEvent, bookId: string, bookTitle: string) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to remove "${bookTitle}" from your library?`)) {
      removeBook(bookId);
    }
    setOpenMenuId(null);
  };

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  if (displayBooks.length === 0) {
    return (
      <div className="book-list">
        <div className="book-list-header">
          <h1 className="book-list-title">My Books</h1>
          <div className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`tab ${status === tab.key ? 'active' : ''}`}
                onClick={() => onStatusChange(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="empty-state">
          <h3>No books in your library yet</h3>
          <p>Start by searching for books to add to your collection!</p>
          {onAddBooks && (
            <button
              onClick={onAddBooks}
              style={{
                background: '#007bff',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500',
                marginTop: '16px'
              }}
            >
              ＋ Add Books
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="book-list">
      <div className="book-list-header">
        <h1 className="book-list-title">My Books</h1>
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`tab ${status === tab.key ? 'active' : ''}`}
              onClick={() => onStatusChange(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="books-grid">
        {displayBooks.map((book) => (
          <div
            key={book.id}
            className="book-item"
            onClick={() => onBookSelect(book.id)}
          >
            {/* Book Menu */}
            <div className="book-menu">
              <button
                className="book-menu-button"
                onClick={(e) => handleMenuClick(e, book.id)}
                title="Book options"
              >
                ⋯
              </button>
              {openMenuId === book.id && (
                <div className="book-menu-dropdown">
                  <button
                    className="book-menu-item"
                    onClick={(e) => handleStatusChange(e, book.id, 'want-to-read')}
                  >
                    📖 Want to Read
                  </button>
                  <button
                    className="book-menu-item"
                    onClick={(e) => handleStatusChange(e, book.id, 'reading')}
                  >
                    📚 Currently Reading
                  </button>
                  <button
                    className="book-menu-item"
                    onClick={(e) => handleStatusChange(e, book.id, 'read')}
                  >
                    ✓ Mark as Read
                  </button>
                  <button
                    className="book-menu-item danger"
                    onClick={(e) => handleDeleteBook(e, book.id, book.title)}
                  >
                    🗑️ Remove from Library
                  </button>
                </div>
              )}
            </div>

            <div className="book-details">
              <div className="book-genre">
                {book.categories?.[0] || 'Fiction'}
              </div>
              <h3 className="book-title">{book.title}</h3>
              <p className="book-author">{book.authors.join(', ')}</p>
              <div className="book-rating">
                <div className="rating-stars">
                  {renderStars(book.personalRating || book.averageRating || 0)}
                </div>
                <span className="rating-value">
                  {(book.personalRating || book.averageRating || 0).toFixed(1)}
                </span>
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

export default BookList;