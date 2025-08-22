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
      console.log('Token não encontrado, usuário não autenticado');
      return { hasPurchased: false, hasReviewed: false };
    }

    console.log('Verificando compra do livro:', bookId);

    // Primeiro tentar a API específica de verificação de compra
    try {
      const response = await fetch(`${API_BASE_URL}/books/${bookId}/purchase-status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Resposta da API de verificação de compra:', data);
        return {
          hasPurchased: data.hasPurchased || false,
          hasReviewed: data.hasReviewed || false
        };
      } else {
        console.log('API de verificação de compra retornou erro:', response.status);
      }
    } catch (apiError) {
      console.warn('Erro na API de verificação de compra:', apiError);
    }

    // Fallback: verificar através dos livros comprados
    try {
      console.log('Tentando fallback para verificar compra...');
      const purchasedResponse = await fetch(`${API_BASE_URL}/books/purchased`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (purchasedResponse.ok) {
        const purchasedData = await purchasedResponse.json();
        console.log('Dados dos livros comprados:', purchasedData);
        
        const hasPurchased = purchasedData.data?.some((book: unknown) => {
          const bookObj = book as { id: number };
          return bookObj.id === bookId;
        });
        
        console.log('Resultado da verificação de compra (fallback):', hasPurchased);
        return { hasPurchased: hasPurchased || false, hasReviewed: false };
      } else {
        console.log('API de livros comprados retornou erro:', purchasedResponse.status);
      }
    } catch (fallbackError) {
      console.warn('Fallback para verificar compra falhou:', fallbackError);
    }

    // Se todas as tentativas falharem, retornar false
    console.log('Todas as tentativas de verificação falharam, assumindo que não foi comprado');
    return { hasPurchased: false, hasReviewed: false };

  } catch (error) {
    console.error('Erro geral ao verificar compra:', error);
    return { hasPurchased: false, hasReviewed: false };
  }
}
