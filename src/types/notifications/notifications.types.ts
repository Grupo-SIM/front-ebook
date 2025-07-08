export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: Date
  action?: {
    label: string
    onClick: () => void
  }
}

export interface NotificationsState {
  items: Notification[]
  unreadCount: number
}

export interface NotificationsPopoverProps {
  notifications: Notification[]
  onMarkAsRead: (notificationId: string) => void
  onMarkAllAsRead: () => void
  onClearAll: () => void
}
