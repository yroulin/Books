import React, { useState } from 'react';
import { useBookStore } from '../store/bookStore';
import NotesSection from './NotesSection';

interface BookDetailViewProps {
  bookId: string;
  onClose: () => void;
}

const BookDetailView: React.FC<BookDetailViewProps> = ({ bookId, onClose }) => {
  const { getBookById, rateBook, reviewBook, changeBookStatus, removeBook } = useBookStore();
  const [currentTab, setCurrentTab] = useState<'details' | 'notes'>('details');
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [reviewText, setReviewText] = useState('');

  const book = getBookById(bookId);

  React.useEffect(() => {
    if (book?.personalReview) {
      setReviewText(book.personalReview);
    } else {
      setReviewText('');
    }
  }, [book?.personalReview]);

  if (!book) return null;

  const handleRatingChange = (rating: number) => {
    rateBook(book.id, rating);
  };

  const handleSaveReview = () => {
    reviewBook(book.id, reviewText);
    setIsEditingReview(false);
  };

  const handleStatusChange = (status: 'want-to-read' | 'reading' | 'read') => {
    changeBookStatus(book.id, status);
  };

  const handleDeleteBook = () => {
    if (window.confirm(`Are you sure you want to remove "${book.title}" from your library? This will delete all your notes and reviews for this book.`)) {
      removeBook(book.id);
      onClose();
    }
  };

  const renderStars = (rating: number, interactive = false) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span 
        key={i} 
        className="star"
        style={{ 
          cursor: interactive ? 'pointer' : 'default',
          fontSize: '20px'
        }}
        onClick={interactive ? () => handleRatingChange(i + 1) : undefined}
      >
        {i < Math.floor(rating) ? '★' : '☆'}
      </span>
    ));
  };

  return (
    <div className="book-detail-view">
      {/* Header with close button */}
      <div className="book-detail-header">
        <h2>Book Details</h2>
        <button className="close-button" onClick={onClose}>×</button>
      </div>

      {/* Two-column layout */}
      <div className="book-detail-content">
        {/* Left column - Book image */}
        <div className="book-detail-image-column">
          <img
            src={book.imageUrl || `https://via.placeholder.com/300x400/e0e0e0/666?text=${encodeURIComponent(book.title.slice(0, 10))}`}
            alt={book.title}
            className="book-detail-image"
          />
        </div>

        {/* Right column - Book details */}
        <div className="book-detail-info-column">
          <div className="book-detail-info">
            <h1 className="book-detail-title">{book.title}</h1>
            <p className="book-detail-author">by {book.authors.join(', ')}</p>

            {book.publishedDate && (
              <p className="book-detail-meta">
                Published: {new Date(book.publishedDate).getFullYear()}
              </p>
            )}

            {book.pageCount && (
              <p className="book-detail-meta">
                Pages: {book.pageCount}
              </p>
            )}

            {book.categories && book.categories.length > 0 && (
              <div className="book-detail-genres">
                {book.categories.slice(0, 3).map((category, index) => (
                  <span key={index} className="genre-tag">
                    {category}
                  </span>
                ))}
              </div>
            )}

            {/* Reading Status */}
            <div className="book-detail-section">
              <h3>Reading Status</h3>
              <div className="status-buttons">
                {(['want-to-read', 'reading', 'read'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`status-button ${book.status === status ? 'active' : ''}`}
                  >
                    {status === 'want-to-read' ? 'Want to Read' : 
                     status === 'reading' ? 'Reading' : 'Finished'}
                  </button>
                ))}
              </div>
            </div>

            {/* Your Rating */}
            <div className="book-detail-section">
              <h3>Your Rating</h3>
              <div className="rating-stars">
                {renderStars(book.personalRating || 0, true)}
              </div>
            </div>

            {/* Average Rating */}
            {book.averageRating && (
              <div className="book-detail-section">
                <h3>Average Rating</h3>
                <div className="rating-display">
                  <div className="rating-stars">
                    {renderStars(book.averageRating)}
                  </div>
                  <span className="rating-text">
                    {book.averageRating.toFixed(1)} ({book.ratingsCount || 0} ratings)
                  </span>
                </div>
              </div>
            )}

            {/* Description */}
            {book.description && (
              <div className="book-detail-section">
                <h3>Description</h3>
                <p className="book-description">{book.description}</p>
              </div>
            )}

            {/* Tabs for Review and Notes */}
            <div className="book-detail-tabs">
              <button
                className={`tab-button ${currentTab === 'details' ? 'active' : ''}`}
                onClick={() => setCurrentTab('details')}
              >
                Review
              </button>
              <button
                className={`tab-button ${currentTab === 'notes' ? 'active' : ''}`}
                onClick={() => setCurrentTab('notes')}
              >
                Notes
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {currentTab === 'details' && (
                <div className="review-section">
                  <div className="review-header">
                    <h3>Your Review</h3>
                    {!isEditingReview && (
                      <button
                        onClick={() => setIsEditingReview(true)}
                        className="edit-button"
                      >
                        ✎ Edit
                      </button>
                    )}
                  </div>

                  {isEditingReview ? (
                    <div className="review-editor">
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Write your review here..."
                        className="review-textarea"
                      />
                      <div className="review-actions">
                        <button onClick={handleSaveReview} className="save-button">
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setReviewText(book.personalReview || '');
                            setIsEditingReview(false);
                          }}
                          className="cancel-button"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="review-display">
                      {book.personalReview ? (
                        <p className="review-text">{book.personalReview}</p>
                      ) : (
                        <p className="review-placeholder">
                          No review written yet. Click the edit button to add your thoughts about this book.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {currentTab === 'notes' && (
                <NotesSection bookId={book.id} />
              )}
            </div>

            {/* Delete Book Section */}
            <div className="delete-section">
              <button onClick={handleDeleteBook} className="delete-button">
                🗑️ Remove from Library
              </button>
              <p className="delete-warning">
                This will permanently delete all your notes and reviews for this book
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetailView;