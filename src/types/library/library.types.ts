import { Book } from '../dashboard/book.types'

export interface PurchasedBook extends Book {
  purchaseDate: Date
  downloadUrl?: string
}

export interface LibraryItem {
  book: PurchasedBook
  purchasedAt: Date
}

export interface LibraryHeaderProps {
  totalBooks: number
  sortBy: string
  filterStatus: string
  onSortChange: (sort: string) => void
  onFilterChange: (filter: string) => void
}

export interface LibraryGridProps {
  books: LibraryItem[]
  onBookClick: (bookId: number) => void
  onDownload: (bookId: number) => void
}

export interface LibraryCardProps {
  item: LibraryItem
  onBookClick: (bookId: number) => void
  onDownload: (bookId: number) => void
}
