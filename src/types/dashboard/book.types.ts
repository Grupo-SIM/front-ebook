export interface Book {
  id: number
  title: string
  author: string
  publisher?: string | null
  price: number
  originalPrice: number | null
  rating: number
  reviews: number
  category: string
  cover: string
  description: string
  sales: number
  checkoutUrl?: string
  isFree?: boolean
}

export interface BookFilters {
  searchTerm: string
  selectedCategory: string
  sortBy: string
}

export type SortOption = 'default' | 'bestsellers' | 'toprated' | 'price-low' | 'price-high' | 'free' | 'promo'
