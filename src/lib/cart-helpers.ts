import type { CartItemLegacy } from '@/types/cart/cart.types';
import type { CheckoutItem } from '@/types/checkout/checkout.types';
import { Book } from '@/types/dashboard/book.types';

export function convertToLegacyFormat(item: CheckoutItem): CartItemLegacy {
  return {
    book: {
      id: item.bookId,
      title: item.bookTitle,
      author: item.bookAuthor,
      price: item.bookPrice,
      originalPrice: item.bookOriginalPrice,
      rating: 0, // Buscar de outra API se necessário
      reviews: 0,
      category: '',
      cover: item.bookCover,
      description: '',
      sales: 0
    } as Book,
    quantity: item.quantity,
    addedAt: item.addedAt
  };
}
