'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'warning'
}

let toastMessages: ToastMessage[] = []
let listeners: Array<(messages: ToastMessage[]) => void> = []

function addToast(toast: Omit<ToastMessage, 'id'>) {
  const id = Date.now().toString()
  const newToast = { ...toast, id }
  toastMessages = [newToast, ...toastMessages.slice(0, 4)] // Máximo 5 toasts
  
  listeners.forEach(listener => listener(toastMessages))
  
  // Auto remove após 5 segundos
  setTimeout(() => {
    removeToast(id)
  }, 5000)
  
  return id
}

function removeToast(id: string) {
  toastMessages = toastMessages.filter(toast => toast.id !== id)
  listeners.forEach(listener => listener(toastMessages))
}

export function useSimpleToast() {
  const [messages, setMessages] = useState<ToastMessage[]>(toastMessages)
  
  useEffect(() => {
    listeners.push(setMessages)
    return () => {
      const index = listeners.indexOf(setMessages)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [])
  
  return {
    messages,
    toast: addToast,
    removeToast
  }
}

export function SimpleToaster() {
  const { messages, removeToast } = useSimpleToast()
  
  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`
            pointer-events-auto relative flex w-80 items-start space-x-4 overflow-hidden rounded-md border bg-popover text-popover-foreground p-4 shadow-md animate-in slide-in-from-top-2 duration-300
            ${message.variant === 'warning' ? 'border-yellow-500/60' : ''}
          `}
        >
          <div className="flex-1 space-y-1">
            <div className="font-semibold text-sm">
              {message.title}
            </div>
            {message.description && (
              <div className="text-sm opacity-90">
                {message.description}
              </div>
            )}
          </div>
          <button
            onClick={() => removeToast(message.id)}
            className="absolute top-2 right-2 rounded-md p-1 text-popover-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}