export type ReadingStatus = 'want-to-read' | 'reading' | 'read';

export interface Book {
  id: string;
  title: string;
  authors: string[];
  description?: string;
  imageUrl?: string;
  publishedDate?: string;
  pageCount?: number;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
  isbn?: string;
}

export interface UserBook extends Book {
  status: ReadingStatus;
  personalRating?: number;
  personalReview?: string;
  dateAdded: string;
  dateStarted?: string;
  dateFinished?: string;
  notes: Note[];
}

export interface Note {
  id: string;
  bookId: string;
  content: string;
  chapterTitle?: string;
  chapterNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleBooksResponse {
  kind: string;
  totalItems: number;
  items?: GoogleBookItem[];
}

export interface GoogleBookItem {
  kind: string;
  id: string;
  etag: string;
  selfLink: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    industryIdentifiers?: Array<{
      type: string;
      identifier: string;
    }>;
    readingModes?: {
      text: boolean;
      image: boolean;
    };
    pageCount?: number;
    printType?: string;
    categories?: string[];
    averageRating?: number;
    ratingsCount?: number;
    maturityRating?: string;
    allowAnonLogging?: boolean;
    contentVersion?: string;
    panelizationSummary?: {
      containsEpubBubbles: boolean;
      containsImageBubbles: boolean;
    };
    imageLinks?: {
      smallThumbnail?: string;
      thumbnail?: string;
      small?: string;
      medium?: string;
      large?: string;
      extraLarge?: string;
    };
    language?: string;
    previewLink?: string;
    infoLink?: string;
    canonicalVolumeLink?: string;
  };
}