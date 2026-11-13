
export interface BookDetail {
  id: number
  title: string
  author: string
  price: number
  originalPrice: number | null
  rating: number
  reviewCount: number
  reviews: number
  categoryId: number
  categoryName: string
  cover: string
  description: string
  sales: number
  createdAt: string
  updatedAt: string
  favoritesCount: number
  cartCount: number
  isFree?: boolean
  checkoutUrl?: string
  readingAge?: string
  videoUrl?: string
  printLength?: number
  language?: string
  publisher?: string
  publishedDate?: string
  type?: 'SINGLE' | 'COMBO'
  comboBooks?: Array<{
    id: number
    title: string
    author: string
    cover: string
    description?: string
    price: number
  }>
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
