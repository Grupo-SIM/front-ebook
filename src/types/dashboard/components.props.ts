import { Book } from './book.types'

export interface HeaderProps {
  searchTerm: string
  onSearchChange: (value: string) => void
}

export interface FiltersPopoverProps {
  selectedCategory: string
  sortBy: string
  categories: string[]
  hasActiveFilters: boolean
  onCategoryChange: (value: string) => void
  onSortChange: (value: string) => void
  onClearFilters: () => void
}

export interface BookCardProps {
  book: Book
  isFavorite: boolean
  isTopSeller?: boolean
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
}

export interface BooksGridProps {
  books: Book[]
  favoriteBooks: number[]
  topSellerIds?: Set<number>
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
  onAddToCart: (bookId: number) => void
}

export interface EmptyStateProps {
  onClearFilters: () => void
}
