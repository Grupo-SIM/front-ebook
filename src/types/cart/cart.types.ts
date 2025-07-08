import { Book } from '@/types/dashboard/book.types'

export interface CartItem {
  book: Book
  quantity: number
  addedAt: Date
}

export interface CartState {
  items: CartItem[]
  totalItems: number
  totalPrice: number
}

export interface CartPopoverProps {
  cartItems: CartItem[]
  onBookClick: (bookId: number) => void
  onRemoveItem: (bookId: number) => void
  onClearCart: () => void
}

export interface AddToCartAction {
  bookId: number
  quantity?: number
}
