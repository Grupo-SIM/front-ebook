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

// ✅ Adicione este tipo que está faltando:
export type PaymentMethod = 'credit_card' | 'pix' | 'bank_transfer' | 'paypal'

// Ou se quiser mais detalhado:
export interface PaymentMethodOption {
  value: PaymentMethod
  label: string
  icon?: string
  description?: string
}
