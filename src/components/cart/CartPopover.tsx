import { useState } from 'react'
import { ShoppingCart, X, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/Popover'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { Separator } from '@/components/ui/Separator'
import type { CartPopoverProps } from '@/types/cart'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import AuthRequiredModal from '@/components/auth/AuthRequiredModal'
import { useSimpleToast } from '@/components/ui/SimpleToast'

export default function CartPopover({
  cartItems,
  onBookClick,
  onRemoveItem,
  onClearCart,
  onAuthRequired
}: CartPopoverProps) {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.bookPrice * item.quantity), 0)

  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const { toast } = useSimpleToast()
  const [isOpen, setIsOpen] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)

  const handlePopoverOpen = (open: boolean) => {
    if (open && !isAuthenticated) {
      setShowAuthModal(true)
      return
    }
    setIsOpen(open)
  }

  const handleRemoveItem = (cartItemId: number) => {
    const item = cartItems.find(item => item.id === cartItemId)
    onRemoveItem(cartItemId)
    
    if (item) {
      toast({
        title: "Item removido! 🗑️",
        description: `"${item.bookTitle}" foi removido do carrinho.`,
        variant: "default",
      })
    }
  }

  const handleClearCart = () => {
    onClearCart()
    toast({
      title: "Carrinho limpo! 🧹",
      description: "Todos os itens foram removidos do carrinho.",
      variant: "default",
    })
  }

  return (
    <>
      <Popover open={isOpen} onOpenChange={handlePopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="cursor-pointer relative">
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
              >
                {totalItems}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-96" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Meu Carrinho</h4>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{totalItems} itens</Badge>
                {cartItems.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearCart}
                    className="h-6 w-6 p-0"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-6">
                <ShoppingCart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Seu carrinho está vazio
                </p>
              </div>
            ) : (
              <>
                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.bookId} className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded-lg"> {/* <- Corrigido: item.bookId */}
                        <img
                          src={item.bookCover} // <- Corrigido: item.bookCover
                          alt={item.bookTitle} // <- Corrigido: item.bookTitle
                          className="w-12 h-16 object-cover rounded cursor-pointer"
                          onClick={() => onBookClick(item.bookId)} // <- Corrigido: item.bookId
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm line-clamp-1 mb-1 cursor-pointer hover:text-primary"
                            onClick={() => onBookClick(item.bookId)}> {/* <- Corrigido: item.bookId */}
                            {item.bookTitle} {/* <- Corrigido: item.bookTitle */}
                          </h5>
                          <p className="text-xs text-muted-foreground mb-2">
                            {item.bookAuthor} {/* <- Corrigido: item.bookAuthor */}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                Qtd: {item.quantity}
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold">
                                R$ {(item.bookPrice * item.quantity).toFixed(2)} {/* <- Corrigido: item.bookPrice */}
                              </p>
                              {item.quantity > 1 && (
                                <p className="text-xs text-muted-foreground">
                                  R$ {item.bookPrice.toFixed(2)} cada
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 cursor-pointer"
                          onClick={() => handleRemoveItem(item.id)} // <- Corrigido: usar item.id (cartItemId)
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>Total:</span>
                    <span>R$ {totalPrice.toFixed(2)}</span>
                  </div>
                  <Button 
                    className="w-full cursor-pointer" 
                    size="sm" 
                    onClick={() => {
                      setIsOpen(false) // Fecha o dropdown
                      router.push('/cart')
                    }}
                  >
                    Finalizar Compra
                  </Button>
                </div>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        action="add-to-cart"
      />
    </>
  )
}
