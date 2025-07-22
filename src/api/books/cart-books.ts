export interface AddToCartDTO {
  bookId: number;
  quantity?: number;
}

export interface CartItemDTO {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookPrice: number;
  bookOriginalPrice: number | null;
  bookCover: string;
  quantity: number;
  totalPrice: number;
  selected: boolean;
  checkoutUrl?: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function addToCart(data: AddToCartDTO): Promise<CartItemDTO> {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/checkout/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        bookId: data.bookId,
        quantity: data.quantity || 1,
      }),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao adicionar item ao carrinho';
      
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
    console.error('Erro na API de adicionar ao carrinho:', error);
    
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
      message: 'Erro inesperado ao adicionar ao carrinho',
      status: 500,
    } as ApiError;
  }
}
