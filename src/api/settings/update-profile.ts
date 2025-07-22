/* eslint-disable @typescript-eslint/no-unused-vars */
// src/api/user/update-profile.ts
export interface UpdateUserProfileDTO {
  name?: string
  email?: string
  password?: string
  avatarUrl?: string
}

export interface UpdateProfileResponse {
  id: string
  userId: string
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
  avatar?: string
  createdBy?: {
    id: string
    name: string
    email: string
  }
}

export interface ApiError {
  message: string
  status: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function updateUserProfile(data: UpdateUserProfileDTO): Promise<UpdateProfileResponse> {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError
    }

    const { email, ...dataWithoutEmail } = data

    const response = await fetch(`${API_BASE_URL}/users/my-profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(dataWithoutEmail),
    })

    if (!response.ok) {
      let errorMessage = 'Erro ao atualizar perfil do usuário'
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
    console.error('Erro na API de atualizar perfil:', error)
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
      message: 'Erro inesperado ao atualizar perfil',
      status: 500,
    } as ApiError
  }
}
