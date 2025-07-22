import { Book } from '../dashboard/book.types'

export interface BookDetail extends Book {
  readingAge: string
  printLength: number
  language: string
  publisher: string
  publicationDate: string
  isbn: string
}

export interface BookDetailsProps {
  book: BookDetail
  isFavorite: boolean
  onToggleFavorite: (bookId: number) => void
  onAddToCart: (bookId: number) => void
  onPurchase: (bookId: number) => void
  isFreeBook?: boolean
}

export interface BookRatingProps {
  rating: number
  reviews: number
  ratingDistribution?: RatingDistribution
}

export interface RatingDistribution {
  5: number
  4: number
  3: number
  2: number
  1: number
}

export interface BookActionsProps {
  bookId: number
  price: number
  originalPrice: number | null
  isFavorite: boolean
  isFreeBook?: boolean 
  isInCart?: boolean
  onToggleFavorite: (bookId: number) => void
  onAddToCart: (bookId: number) => void
  onRemoveFromCart?: (bookId: number) => void
  onPurchase: (bookId: number) => void
}
