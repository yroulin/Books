import React, { useState } from 'react';
import './App.scss';
import Header from './components/Header';
import BookList from './components/BookList';
import BookSearch from './components/BookSearch';
import BookDetailView from './components/BookDetailView';
import ProfileView from './components/ProfileView';
import Dashboard from './components/Dashboard';
import { ReadingStatus } from './types';

type ViewType = 'dashboard' | 'books' | 'search' | 'profile';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [currentTab, setCurrentTab] = useState<ReadingStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentView('search');
  };

  const handleNavigateToSearch = () => {
    setSearchQuery('');
    setCurrentView('search');
  };

  const handleCloseSearch = () => {
    setCurrentView('books');
    setSearchQuery('');
  };

  const handleBookSelect = (bookId: string) => {
    setSelectedBookId(bookId);
  };

  const handleCloseModal = () => {
    setSelectedBookId(null);
  };

  return (
    <div className="app">
      <Header
        onSearch={handleSearch}
        onNavigate={setCurrentView}
        currentView={currentView}
      />

      <main className="main-content">
        {selectedBookId ? (
          <BookDetailView
            bookId={selectedBookId}
            onClose={handleCloseModal}
          />
        ) : (
          <>
            {currentView === 'dashboard' && (
              <Dashboard 
                onNavigateToSearch={handleNavigateToSearch}
                onNavigateToBooks={() => setCurrentView('books')}
              />
            )}
            
            {currentView === 'profile' && <ProfileView />}

            {currentView === 'books' && (
              <BookList
                status={currentTab}
                onStatusChange={setCurrentTab}
                onBookSelect={handleBookSelect}
                onAddBooks={handleNavigateToSearch}
              />
            )}

            {currentView === 'search' && (
              <BookSearch
                query={searchQuery}
                onClose={handleCloseSearch}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;