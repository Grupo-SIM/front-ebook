export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

export interface PaginationData {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface SearchParams {
  query?: string
  category?: string
  sort?: string
  page?: number
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export interface ErrorState {
  message: string
  code?: number
}
