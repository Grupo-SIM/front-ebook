const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export interface NotificationApiItem {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
  action?: {
    label: string
    onClick: string
  }
}

export interface NotificationsApiState {
  items: NotificationApiItem[]
  unreadCount: number
}

function authHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  })

  if (!response.ok) {
    throw new Error(`Falha ao carregar notificações (${response.status})`)
  }

  return response
}

export async function getNotificationsState(): Promise<NotificationsApiState> {
  const response = await request('/notifications/state')
  return response.json()
}

export async function markNotificationAsRead(notificationId: string) {
  await request(`/notifications/${notificationId}/read`, { method: 'PUT' })
}

export async function markAllNotificationsAsRead() {
  await request('/notifications/read-all', { method: 'PUT' })
}

export async function clearNotifications() {
  await request('/notifications', { method: 'DELETE' })
}
