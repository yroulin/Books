import React from 'react';
import { useBookStore } from '../store/bookStore';

interface DashboardProps {
  onNavigateToSearch: () => void;
  onNavigateToBooks: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigateToSearch, onNavigateToBooks }) => {
  const { books } = useBookStore();

  // Calculate statistics
  const totalBooksRead = books.filter(book => book.status === 'read').length;
  const currentYear = new Date().getFullYear();
  const booksReadThisYear = books.filter(book => 
    book.status === 'read' && 
    book.dateFinished && 
    new Date(book.dateFinished).getFullYear() === currentYear
  ).length;

  // Calculate average rating
  const booksWithRatings = books.filter(book => book.personalRating);
  const averageRating = booksWithRatings.length > 0 
    ? booksWithRatings.reduce((sum, book) => sum + (book.personalRating || 0), 0) / booksWithRatings.length
    : 0;

  // Calculate books per month (mock data for now)
  const booksPerMonth = Math.round(booksReadThisYear / 12) || 0;

  // Find favorite genre
  const genreCounts: Record<string, number> = {};
  books.forEach(book => {
    if (book.categories) {
      book.categories.forEach(category => {
        genreCounts[category] = (genreCounts[category] || 0) + 1;
      });
    }
  });
  
  const favoriteGenre = Object.entries(genreCounts).length > 0 
    ? Object.entries(genreCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0]
    : 'Fiction';
  
  const favoriteGenreCount = genreCounts[favoriteGenre] || 0;

  // Mock chart data for the reading progress
  const chartData = [
    { month: 'Jan', books: 8 },
    { month: 'Feb', books: 6 },
    { month: 'Mar', books: 12 },
    { month: 'Apr', books: 9 },
    { month: 'May', books: 15 },
    { month: 'Jun', books: 11 },
  ];

  const maxBooks = Math.max(...chartData.map(d => d.books));

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-welcome">Welcome back, Sarah</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3 className="stat-label">Total Books Read</h3>
          <div className="stat-value">{totalBooksRead}</div>
        </div>
        
        <div className="stat-card">
          <h3 className="stat-label">Books Read This Year</h3>
          <div className="stat-value">{booksReadThisYear}</div>
        </div>
        
        <div className="stat-card">
          <h3 className="stat-label">Average Rating</h3>
          <div className="stat-value">{averageRating.toFixed(1)}</div>
        </div>
      </div>

      {/* Reading Progress Section */}
      <div className="dashboard-section">
        <h2 className="section-title">Reading Progress</h2>
        
        <div className="progress-stats">
          <div className="progress-metric">
            <div className="progress-label">Books Read Per Month</div>
            <div className="progress-value">{booksPerMonth}</div>
            <div className="progress-change">Last 6 Months +10%</div>
          </div>
        </div>

        {/* Simple Chart */}
        <div className="reading-chart">
          <div className="chart-container">
            {chartData.map((data, index) => (
              <div key={data.month} className="chart-bar-container">
                <div 
                  className="chart-bar"
                  style={{ 
                    height: `${(data.books / maxBooks) * 100}%`,
                    animationDelay: `${index * 0.1}s`
                  }}
                />
                <div className="chart-label">{data.month}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights Section */}
      <div className="dashboard-section">
        <h2 className="section-title">Insights</h2>
        
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-content">
              <div className="insight-label">Favorite Genre</div>
              <div className="insight-value">{favoriteGenre}</div>
              <div className="insight-description">
                You've read {favoriteGenreCount} books in this genre.
              </div>
            </div>
            <div className="insight-visual">
              <div className="genre-icon">📚</div>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-content">
              <div className="insight-label">Average Rating Given</div>
              <div className="insight-value">{averageRating.toFixed(1)}</div>
              <div className="insight-description">
                Your average rating for books read.
              </div>
            </div>
            <div className="insight-visual rating-visual">
              <div className="rating-display">
                <div className="rating-stars">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className="star">
                      {i < Math.floor(averageRating) ? '★' : '☆'}
                    </span>
                  ))}
                </div>
                <div className="rating-label">RATING</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2 className="section-title">Quick Actions</h2>
        <div className="quick-actions">
          <button className="action-button primary" onClick={onNavigateToSearch}>
            <span className="action-icon">＋</span>
            Add New Book
          </button>
          <button className="action-button secondary" onClick={onNavigateToBooks}>
            <span className="action-icon">📊</span>
            View Reading Stats
          </button>
          <button className="action-button secondary">
            <span className="action-icon">🎯</span>
            Set Reading Goal
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;