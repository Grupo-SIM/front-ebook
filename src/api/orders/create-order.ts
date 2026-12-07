export interface AddressDTO {
  name: string;
  street: string;
  complement?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface CartItemAffiliateDTO {
  cartItemId: number;
  affiliateCode: string;
}

export interface CreateOrderDTO {
  paymentMethod: 'credit_card' | 'pix' | 'bank_transfer' | 'paypal';
  shippingAddress: AddressDTO;
  billingAddress?: AddressDTO;
  notes?: string;
  cartItemIds: number[];
  affiliateCode?: string;
  itemAffiliateCodes?: CartItemAffiliateDTO[];
}

export interface SimpleOrderDTO {
  cartItemIds: number[];
  affiliateCode?: string;
  itemAffiliateCodes?: CartItemAffiliateDTO[];
}

import { getOrderTrackingFields } from '@/lib/tracking/client';

const AFFILIATE_COOKIE = 'affiliate_ref';

function getAffiliateCodeFromCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${AFFILIATE_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export interface OrderItemDTO {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderResponseDTO {
  id: number;
  orderNumber: string;
  status: 'pending' | 'paid' | 'cancelled' | 'delivered';
  totalAmount: number;
  subtotal: number;
  tax: number;
  discount: number;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  shippingAddress: AddressDTO;
  billingAddress?: AddressDTO;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemDTO[];
  checkoutUrl?: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function createOrder(data: CreateOrderDTO): Promise<OrderResponseDTO> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ ...data, affiliateCode: data.affiliateCode ?? getAffiliateCodeFromCookie(), ...getOrderTrackingFields() }),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao criar pedido';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = `Erro HTTP ${response.status}`;
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError;
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    console.error('Erro na API de criar pedido:', error);
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error;
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError;
    }
    throw {
      message: 'Erro inesperado ao criar pedido',
      status: 500,
    } as ApiError;
  }
}

export async function createSimpleOrder(data: SimpleOrderDTO): Promise<OrderResponseDTO> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const payload = { ...data, affiliateCode: data.affiliateCode ?? getAffiliateCodeFromCookie(), ...getOrderTrackingFields() };
    console.log('🔥 Enviando dados para API:', payload);
    const response = await fetch(`${API_BASE_URL}/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    console.log('🔥 Response status:', response.status);
    if (!response.ok) {
      let errorMessage = 'Erro ao criar pedido';
      try {
        const errorData = await response.json();
        console.log('🔥 Error data:', errorData);
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = `Erro HTTP ${response.status}`;
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError;
    }

    const responseData = await response.json();
    console.log('🔥 Response data:', responseData);
    return responseData;
  } catch (error) {
    console.error('🔥 Erro na API de criar pedido:', error);
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error;
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError;
    }
    throw {
      message: 'Erro inesperado ao criar pedido',
      status: 500,
    } as ApiError;
  }
}

export async function createBookOrder(data: { bookId: number; quantity: number; affiliateCode?: string; bumpBookIds?: number[] }): Promise<OrderResponseDTO> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/checkout/orders/book`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ ...data, affiliateCode: data.affiliateCode ?? getAffiliateCodeFromCookie(), ...getOrderTrackingFields() }),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao criar pedido do livro';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = `Erro HTTP ${response.status}`;
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError;
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    console.error('Erro na API de criar pedido do livro:', error);
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error;
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError;
    }
    throw {
      message: 'Erro inesperado ao criar pedido do livro',
      status: 500,
    } as ApiError;
  }
}
