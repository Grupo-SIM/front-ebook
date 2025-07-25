import type { Book } from "../dashboard/book.types";

export interface CartItem {
  id: number
  bookId: number
  bookTitle: string
  bookAuthor: string
  bookPrice: number
  bookOriginalPrice: number | null
  bookCover: string
  quantity: number
  totalPrice: number
  selected: boolean
  addedAt?: Date
  checkoutUrl?: string
}

export interface CheckoutItem extends CartItem {
  selected: boolean
  checkoutUrl?: string
}
export interface CartState {
  items: CheckoutItem[];
  totalItems: number;
  totalPrice: number;
}

export interface CartPopoverProps {
  cartItems: CartItem[]
  onBookClick: (bookId: number) => void
  onRemoveItem: (bookId: number) => void
  onClearCart: () => void
  onAuthRequired?: () => void
}

export interface AddToCartAction {
  bookId: number
  quantity?: number
}
export interface CartItemLegacy {
  book: Book;
  quantity: number;
  addedAt: Date;
}

export interface AddToCartAction {
  bookId: number;
  quantity?: number;
}
