// src/api/user/change-password.ts
export interface ChangePasswordDTO {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface ChangePasswordResponse {
  message: string
}

export interface ApiError {
  message: string
  status: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function changePassword(data: ChangePasswordDTO): Promise<ChangePasswordResponse> {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError
    }

    const response = await fetch(`${API_BASE_URL}/users/change-password`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      let errorMessage = 'Erro ao alterar senha'
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorMessage
      } catch {
        errorMessage = `Erro HTTP ${response.status}`
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError
    }

    const responseData = await response.json()
    return responseData
  } catch (error) {
    console.error('Erro na API de alterar senha:', error)
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError
    }
    throw {
      message: 'Erro inesperado ao alterar senha',
      status: 500,
    } as ApiError
  }
}
