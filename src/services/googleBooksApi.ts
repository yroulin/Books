import { Book, GoogleBooksResponse, GoogleBookItem } from '../types';

const GOOGLE_BOOKS_API_BASE = 'https://www.googleapis.com/books/v1/volumes';

export class GoogleBooksApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'GoogleBooksApiError';
  }
}

const transformGoogleBookToBook = (item: GoogleBookItem): Book => {
  const { volumeInfo } = item;
  
  return {
    id: item.id,
    title: volumeInfo.title || 'Unknown Title',
    authors: volumeInfo.authors || ['Unknown Author'],
    description: volumeInfo.description,
    imageUrl: volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:'),
    publishedDate: volumeInfo.publishedDate,
    pageCount: volumeInfo.pageCount,
    categories: volumeInfo.categories,
    averageRating: volumeInfo.averageRating,
    ratingsCount: volumeInfo.ratingsCount,
    isbn: volumeInfo.industryIdentifiers?.find(
      (id) => id.type === 'ISBN_13' || id.type === 'ISBN_10'
    )?.identifier,
  };
};

export const searchBooks = async (query: string, maxResults = 20): Promise<Book[]> => {
  if (!query.trim()) {
    throw new GoogleBooksApiError('Search query cannot be empty');
  }

  try {
    const encodedQuery = encodeURIComponent(query.trim());
    const url = `${GOOGLE_BOOKS_API_BASE}?q=${encodedQuery}&maxResults=${maxResults}&printType=books`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new GoogleBooksApiError(
        `Failed to search books: ${response.statusText}`,
        response.status
      );
    }

    const data: GoogleBooksResponse = await response.json();
    
    if (!data.items || data.items.length === 0) {
      return [];
    }

    return data.items.map(transformGoogleBookToBook);
  } catch (error) {
    if (error instanceof GoogleBooksApiError) {
      throw error;
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new GoogleBooksApiError('Network error: Please check your internet connection');
    }
    
    throw new GoogleBooksApiError('An unexpected error occurred while searching books');
  }
};

export const getBookById = async (bookId: string): Promise<Book | null> => {
  if (!bookId.trim()) {
    throw new GoogleBooksApiError('Book ID cannot be empty');
  }

  try {
    const url = `${GOOGLE_BOOKS_API_BASE}/${bookId}`;
    const response = await fetch(url);
    
    if (response.status === 404) {
      return null;
    }
    
    if (!response.ok) {
      throw new GoogleBooksApiError(
        `Failed to get book details: ${response.statusText}`,
        response.status
      );
    }

    const data: GoogleBookItem = await response.json();
    return transformGoogleBookToBook(data);
  } catch (error) {
    if (error instanceof GoogleBooksApiError) {
      throw error;
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new GoogleBooksApiError('Network error: Please check your internet connection');
    }
    
    throw new GoogleBooksApiError('An unexpected error occurred while fetching book details');
  }
};