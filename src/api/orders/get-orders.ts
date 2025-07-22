export interface OrderQueryDTO {
  page?: number;
  limit?: number;
  status?: 'pending' | 'paid' | 'cancelled' | 'delivered';
}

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
}

export interface OrdersResponseDTO {
  orders: OrderResponseDTO[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getOrders(query: OrderQueryDTO = {}): Promise<OrdersResponseDTO> {
  try {
    const params = new URLSearchParams();
    if (query.page) params.append('page', query.page.toString());
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.status) params.append('status', query.status);

    const token = localStorage.getItem('token');
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/checkout/orders?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar pedidos';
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
    console.error('Erro na API de pedidos:', error);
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
      message: 'Erro inesperado ao buscar pedidos',
      status: 500,
    } as ApiError;
  }
}
