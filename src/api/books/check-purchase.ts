export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface PurchaseCheckResponse {
  hasPurchased: boolean;
  hasReviewed: boolean;
}

// Mudança: aceitar number em vez de string
export async function checkUserPurchase(bookId: number): Promise<PurchaseCheckResponse> {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      return { hasPurchased: false, hasReviewed: false };
    }

    const response = await fetch(`${API_BASE_URL}/books/${bookId}/purchase-status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Se a API não existir ainda, verificar através dos livros comprados
      try {
        const purchasedResponse = await fetch(`${API_BASE_URL}/books/purchased`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (purchasedResponse.ok) {
          const purchasedData = await purchasedResponse.json();
          // ✅ Corrigido: usando unknown em vez de any
          const hasPurchased = purchasedData.data?.some((book: unknown) => {
            const bookObj = book as { id: number };
            return bookObj.id === bookId;
          });
          return { hasPurchased: hasPurchased || false, hasReviewed: false };
        }
      } catch (fallbackError) {
        console.warn('Fallback para verificar compra falhou:', fallbackError);
      }

      return { hasPurchased: false, hasReviewed: false };
    }

    const data = await response.json();
    return {
      hasPurchased: data.hasPurchased || false,
      hasReviewed: data.hasReviewed || false
    };

  } catch (error) {
    console.error('Erro ao verificar compra:', error);
    return { hasPurchased: false, hasReviewed: false };
  }
}
