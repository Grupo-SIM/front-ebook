export interface EmailSentModalProps {
  isOpen: boolean
  onClose: () => void
  email: string
  onBackToLogin: () => void
}
