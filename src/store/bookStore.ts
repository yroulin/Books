import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserBook, Note, ReadingStatus } from '../types';

interface BookStore {
  books: UserBook[];
  searchResults: UserBook[];
  isLoading: boolean;
  error: string | null;
  
  // Book actions
  addBook: (book: UserBook) => void;
  updateBook: (bookId: string, updates: Partial<UserBook>) => void;
  removeBook: (bookId: string) => void;
  changeBookStatus: (bookId: string, status: ReadingStatus) => void;
  rateBook: (bookId: string, rating: number) => void;
  reviewBook: (bookId: string, review: string) => void;
  
  // Note actions
  addNote: (bookId: string, note: Omit<Note, 'id' | 'bookId' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (noteId: string, content: string) => void;
  deleteNote: (noteId: string) => void;
  
  // Search actions
  setSearchResults: (results: UserBook[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Utility functions
  getBooksByStatus: (status: ReadingStatus) => UserBook[];
  getBookById: (id: string) => UserBook | undefined;
}

// Sample data for testing
const sampleBooks: UserBook[] = [
  {
    id: '1',
    title: 'The Secret Garden',
    authors: ['Frances Hodgson Burnett'],
    description: 'A young girl discovers a hidden garden on her uncle\'s estate and, with the help of a local boy, brings it back to life.',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop',
    categories: ['Fiction', 'Children\'s Literature'],
    averageRating: 4.2,
    ratingsCount: 1250,
    status: 'read',
    personalRating: 4.5,
    dateAdded: '2024-01-15T10:00:00Z',
    dateFinished: '2024-01-20T15:30:00Z',
    notes: []
  },
  {
    id: '2',
    title: 'The Enigma Code',
    authors: ['Alan Turing'],
    description: 'A fascinating look into the world of cryptography and code-breaking during World War II.',
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop',
    categories: ['Mystery', 'History'],
    averageRating: 4.0,
    ratingsCount: 890,
    status: 'reading',
    personalRating: 4.2,
    dateAdded: '2024-02-01T09:00:00Z',
    dateStarted: '2024-02-05T14:00:00Z',
    notes: []
  },
  {
    id: '3',
    title: 'Dune',
    authors: ['Frank Herbert'],
    description: 'Set in the distant future amidst a feudal interstellar society, this epic science fiction novel follows young Paul Atreides.',
    imageUrl: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=300&h=400&fit=crop',
    categories: ['Science Fiction'],
    averageRating: 4.7,
    ratingsCount: 2100,
    status: 'want-to-read',
    dateAdded: '2024-02-10T11:00:00Z',
    notes: []
  }
];

export const useBookStore = create<BookStore>()(
  persist(
    (set, get) => ({
      books: sampleBooks,
      searchResults: [],
      isLoading: false,
      error: null,

      addBook: (book) => {
        set((state) => ({
          books: [...state.books, book],
        }));
      },

      updateBook: (bookId, updates) => {
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId ? { ...book, ...updates } : book
          ),
        }));
      },

      removeBook: (bookId) => {
        set((state) => ({
          books: state.books.filter((book) => book.id !== bookId),
        }));
      },

      changeBookStatus: (bookId, status) => {
        const now = new Date().toISOString();
        const updates: Partial<UserBook> = { status };
        
        if (status === 'reading' && !get().getBookById(bookId)?.dateStarted) {
          updates.dateStarted = now;
        } else if (status === 'read') {
          updates.dateFinished = now;
        }
        
        get().updateBook(bookId, updates);
      },

      rateBook: (bookId, rating) => {
        get().updateBook(bookId, { personalRating: rating });
      },

      reviewBook: (bookId, review) => {
        get().updateBook(bookId, { personalReview: review });
      },

      addNote: (bookId, noteData) => {
        const note: Note = {
          id: Date.now().toString(),
          bookId,
          ...noteData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId
              ? { ...book, notes: [...book.notes, note] }
              : book
          ),
        }));
      },

      updateNote: (noteId, content) => {
        set((state) => ({
          books: state.books.map((book) => ({
            ...book,
            notes: book.notes.map((note) =>
              note.id === noteId
                ? { ...note, content, updatedAt: new Date().toISOString() }
                : note
            ),
          })),
        }));
      },

      deleteNote: (noteId) => {
        set((state) => ({
          books: state.books.map((book) => ({
            ...book,
            notes: book.notes.filter((note) => note.id !== noteId),
          })),
        }));
      },

      setSearchResults: (results) => {
        set({ searchResults: results });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      getBooksByStatus: (status) => {
        return get().books.filter((book) => book.status === status);
      },

      getBookById: (id) => {
        return get().books.find((book) => book.id === id);
      },
    }),
    {
      name: 'book-tracker-storage',
    }
  )
);