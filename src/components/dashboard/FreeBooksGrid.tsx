import type { FreeBook } from '@/types/free-books/free-books.types'
import FreeBookCard from './FreeBookCard'

interface FreeBooksGridProps {
  books: FreeBook[]
  favoriteBooks: number[]
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
  onDownload: (bookId: number) => void
}

export default function FreeBooksGrid({
  books,
  favoriteBooks,
  onBookClick,
  onToggleFavorite,
  onDownload
}: FreeBooksGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
      {books.map((book) => (
        <FreeBookCard
          key={book.id}
          book={book}
          isFavorite={favoriteBooks.includes(book.id)}
          onBookClick={onBookClick}
          onToggleFavorite={onToggleFavorite}
          onDownload={onDownload}
        />
      ))}
    </div>
  )
}
