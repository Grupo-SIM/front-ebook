export interface PasswordRecoveryInputDTO {
  email: string;
}

export interface PasswordRecoveryResponseDTO {
  message: string;
  email: string;
}

export interface ResetPasswordInputDTO {
  password: string;
  confirmPassword: string;
}

export interface ResetPasswordResponseDTO {
  message: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function requestPasswordRecovery(email: string): Promise<PasswordRecoveryResponseDTO> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/recovery/${encodeURIComponent(email)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao solicitar recuperação de senha';
      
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
    console.error('Erro na API de recuperação de senha:', error);
    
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
      message: 'Erro inesperado na recuperação de senha',
      status: 500,
    } as ApiError;
  }
}

export async function resetPassword(token: string, data: ResetPasswordInputDTO): Promise<ResetPasswordResponseDTO> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password/${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao redefinir senha';
      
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
    console.error('Erro na API de redefinição de senha:', error);
    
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
      message: 'Erro inesperado na redefinição de senha',
      status: 500,
    } as ApiError;
  }
}
