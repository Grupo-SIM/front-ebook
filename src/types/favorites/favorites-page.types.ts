import { Book } from '@/types/dashboard/book.types'

export interface FavoritePageItem {
  book: Book
  addedAt: Date
}

export interface FavoritesPageState {
  items: FavoritePageItem[]
  sortBy: 'recent' | 'alphabetical' | 'price-low' | 'price-high' | 'rating'
  filterCategory: string
}

export interface FavoriteCardProps {
  item: FavoritePageItem
  onBookClick: (bookId: number) => void
  onRemoveFavorite: (bookId: number) => void
  onAddToCart: (bookId: number) => void
}

export interface FavoritesHeaderProps {
  totalItems: number
  filteredItems: number
  sortBy: string
  filterCategory: string
  categories: string[]
  onSortChange: (value: string) => void
  onFilterChange: (value: string) => void
  onClearAll: () => void
}

export interface FavoritesGridProps {
  items: FavoritePageItem[]
  onBookClick: (bookId: number) => void
  onRemoveFavorite: (bookId: number) => void
  onAddToCart: (bookId: number) => void
}
