import React from 'react';
import { useBookStore } from '../store/bookStore';

const ProfileView: React.FC = () => {
  const { books } = useBookStore();

  const stats = {
    booksRead: books.filter(book => book.status === 'read').length,
    currentlyReading: books.filter(book => book.status === 'reading').length,
    favoriteGenres: books.length > 0 ? 15 : 0, // Mock data
  };

  const favoriteBooks = books
    .filter(book => book.personalRating && book.personalRating >= 4)
    .slice(0, 6);

  return (
    <div className="profile-view">
      <div className="profile-header">
        <img
          src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face"
          alt="Sophia Bennett"
          className="profile-avatar-large"
        />
        <h1 className="profile-name">Your Profile</h1>
        <p className="profile-handle">@reader</p>
        <p className="profile-joined">Joined 2021</p>
      </div>

      <div className="profile-stats">
        <div className="stat">
          <span className="stat-value">{stats.booksRead}</span>
          <div className="stat-label">Books Read</div>
        </div>
        <div className="stat">
          <span className="stat-value">{stats.currentlyReading}</span>
          <div className="stat-label">Currently Reading</div>
        </div>
        <div className="stat">
          <span className="stat-value">{stats.favoriteGenres}</span>
          <div className="stat-label">Favorite Genres</div>
        </div>
      </div>

      <div className="favorite-books">
        <h2 className="section-title">Favorite Books</h2>
        {favoriteBooks.length > 0 ? (
          <div className="favorite-books-grid">
            {favoriteBooks.map((book) => (
              <div key={book.id} className="favorite-book">
                <img
                  src={book.imageUrl || `https://via.placeholder.com/150x200/e0e0e0/666?text=${encodeURIComponent(book.title.slice(0, 10))}`}
                  alt={book.title}
                  className="favorite-book-image"
                />
                <h3 className="favorite-book-title">{book.title}</h3>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No favorite books yet. Rate some books 4+ stars to see them here!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileView;