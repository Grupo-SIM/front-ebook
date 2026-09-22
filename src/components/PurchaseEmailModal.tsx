'use client'

import { Check, Mail } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'

interface PurchaseEmailModalProps {
  isOpen: boolean
  onClose: () => void
  onGoToLibrary: () => void
  email?: string
}

export default function PurchaseEmailModal({
  isOpen,
  onClose,
  onGoToLibrary,
  email,
}: PurchaseEmailModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="items-center text-center">
          <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50">
            <Check className="h-7 w-7" />
          </div>
          <DialogTitle>Compra confirmada!</DialogTitle>
          <DialogDescription className="pt-2 leading-relaxed">
            O ebook foi enviado para o seu e-mail
            {email ? <strong className="block pt-1 text-foreground">{email}</strong> : '.'}
            <span className="mt-2 block">O arquivo também está disponível na sua biblioteca.</span>
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
          <Mail className="h-5 w-5 shrink-0 text-primary" />
          <span>Confira também a pasta de spam ou promoções caso não encontre a mensagem.</span>
        </div>
        <DialogFooter className="sm:justify-center">
          <Button variant="outline" onClick={onClose}>Fechar</Button>
          <Button onClick={onGoToLibrary}>Ir para minha biblioteca</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
