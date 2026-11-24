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
  type?: 'SINGLE' | 'COMBO'
  comboBooks?: Array<Pick<Book, 'id' | 'title' | 'author' | 'cover' | 'price'> & Partial<Pick<Book, 'description'>>>
}

export interface BookFilters {
  searchTerm: string
  selectedCategory: string
  sortBy: string
}

export type SortOption = 'default' | 'bestsellers' | 'toprated' | 'price-low' | 'price-high' | 'free' | 'promo'
