import { CartItem } from '@/types/cart'

export interface CheckoutItem extends CartItem {
  selected: boolean
  checkoutUrl?: string
}

export interface CheckoutState {
  items: CheckoutItem[]
  selectedItem: CheckoutItem | null
  step: 'selection' | 'payment' | 'confirmation'
}

export interface CartPageProps {
  initialCartItems: CartItem[]
}

export interface CartItemCardProps {
  item: CheckoutItem
  onSelect: (itemId: number) => void
  onRemove: (itemId: number) => void
}

export interface CartSummaryProps {
  selectedItem: CheckoutItem | null
  onProceed: () => void
  onCancel: () => void
}

export interface PaymentMethod {
  id: string
  name: string
  type: 'credit' | 'debit' | 'pix' | 'paypal'
  icon: string
}
