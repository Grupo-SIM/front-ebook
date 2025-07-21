export interface RegisterInputDTO {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
  role?: 'ADMIN' | 'USER' | 'CUSTOMER';
}

export interface AuthOutputDTO {
  token: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
    createdById: string | null;
    admin?: {
      id: string;
      userId: string;
      createdAt: Date;
      updatedAt: Date;
    } | null;
  };
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';


export async function registerUser(data: RegisterInputDTO): Promise<AuthOutputDTO> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw {
        message: responseData.message || 'Erro ao registrar usuário',
        status: response.status,
      } as ApiError;
    }

    return responseData;
  } catch (error) {
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError;
    }
    
    throw error;
  }
}
