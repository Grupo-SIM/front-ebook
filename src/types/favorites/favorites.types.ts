import { Book } from '@/types/dashboard/book.types'

export interface FavoriteItem {
  book: Book
  addedAt: Date
}

export interface FavoritesState {
  items: FavoriteItem[]
  count: number
}

export interface FavoritesPopoverProps {
  favoriteBooks: number[]
  books: Book[]
  onBookClick: (bookId: number) => void
  onRemoveFavorite: (bookId: number) => void
  onFavoritesUpdate?: (favoriteIds: number[]) => void
}
