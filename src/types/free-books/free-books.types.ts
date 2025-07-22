import type { Book } from "../dashboard/book.types"

export interface FreeBook extends Book {
  isFree: true
}

export interface FreeBooksSection {
  books: FreeBook[]
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
  onDownload: (bookId: number) => void
  favoriteBooks: number[]
}
