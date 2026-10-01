/* eslint-disable react/no-unescaped-entities */
import { useRouter, usePathname } from 'next/navigation'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Download, ShoppingCart, User, UserPlus } from 'lucide-react'

interface AuthRequiredModalProps {
  isOpen: boolean
  onClose: () => void
  action?: string
  bookTitle?: string
}

export default function AuthRequiredModal({
  isOpen,
  onClose,
  action = "purchase",
  bookTitle
}: AuthRequiredModalProps) {
  const router = useRouter()
  const pathname = usePathname()

  const getActionText = () => {
    switch (action) {
      case "add-to-cart":
        return "adicionar ao carrinho"
      case "favorite":
        return "favoritar"
      case "download":
        return "baixar"
      case "purchase":
      default:
        return "comprar"
    }
  }

  const getIcon = () => {
    switch (action) {
      case "add-to-cart":
        return <ShoppingCart className="h-12 w-12 text-primary mx-auto mb-4" />
      case "favorite":
        return <User className="h-12 w-12 text-primary mx-auto mb-4" />
      case "download":
        return <Download className="h-12 w-12 text-primary mx-auto mb-4" />
      case "purchase":
      default:
        return <ShoppingCart className="h-12 w-12 text-primary mx-auto mb-4" />
    }
  }

  const getCurrentUrl = () => {
    if (typeof window === 'undefined') return pathname
    return `${pathname}${window.location.search}`
  }

  const handleLogin = () => {
    router.push(`/auth/login?redirect=${encodeURIComponent(getCurrentUrl())}`)
    onClose()
  }

  const handleRegister = () => {
    router.push(`/auth/register?redirect=${encodeURIComponent(getCurrentUrl())}`)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="text-center">
            {getIcon()}
            <DialogTitle className="text-xl font-bold mb-2">
              Login Necessário
            </DialogTitle>
            <DialogDescription className="text-center">
              {bookTitle ? (
                <>
                  Para {getActionText()} <strong>"{bookTitle}"</strong>, você precisa estar logado.
                </>
              ) : (
                <>
                  Para {getActionText()} este livro, você precisa estar logado.
                </>
              )}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-3 mt-6">
          <Button 
            onClick={handleLogin}
            className="w-full cursor-pointer"
          >
            <User className="h-4 w-4 mr-2" />
            Fazer Login
          </Button>
          
          <Button 
            variant="outline"
            onClick={handleRegister}
            className="w-full cursor-pointer"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Criar Conta
          </Button>
          
          <Button 
            variant="ghost"
            onClick={onClose}
            className="w-full cursor-pointer"
          >
            Cancelar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
