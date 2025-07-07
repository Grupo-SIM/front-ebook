import { Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/Dialog'


interface EmailSentModalProps {
  isOpen: boolean
  onClose: () => void
  email: string
  onBackToLogin: () => void
}

export default function EmailSentModal({ 
  isOpen, 
  onClose, 
  email, 
  onBackToLogin 
}: EmailSentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-green-100 dark:bg-green-900/20 rounded-full">
            <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <DialogTitle className="text-center">
            Email Enviado!
          </DialogTitle>
          <DialogDescription className="text-center space-y-2">
            <p>
              Se o email <strong>{email}</strong> estiver cadastrado em nosso sistema, 
              você receberá as instruções para recuperar sua senha.
            </p>
            <p className="text-sm text-muted-foreground">
              Verifique sua caixa de entrada e também a pasta de spam.
            </p>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          <Button 
            onClick={onClose}
            className="w-full cursor-pointer"
          >
            Entendi
          </Button>
          <Button 
            variant="outline" 
            onClick={onBackToLogin}
            className="w-full cursor-pointer"
          >
            Voltar para Login
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
