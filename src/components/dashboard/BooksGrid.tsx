import type { BooksGridProps } from '@/types/dashboard'
import BookCard from './BookCard'

export default function BooksGrid({ books, favoriteBooks, topSellerIds, onBookClick, onToggleFavorite, onAddToCart }: BooksGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 md:gap-8">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          isFavorite={favoriteBooks.includes(book.id)}
          isTopSeller={topSellerIds?.has(book.id)}
          onBookClick={onBookClick}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  )
}
