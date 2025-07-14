'use client'
import { useState } from 'react'
import { Heart, ShoppingCart, CreditCard, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { BookActionsProps } from '@/types/book/book-detail.types'

export default function BookActions({
  bookId,
  price,
  originalPrice,
  isFavorite,
  isInCart = false,
  onToggleFavorite,
  onAddToCart,
  onRemoveFromCart,
  onPurchase
}: BookActionsProps) {
  const [cartLoading, setCartLoading] = useState(false)
  const [cartSuccess, setCartSuccess] = useState(false)
  const [cartAction, setCartAction] = useState<'added' | 'removed'>('added')
  
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0

  const handleToggleCart = () => {
    setCartLoading(true)
    
    setTimeout(() => {
      if (isInCart) {
        onRemoveFromCart?.(bookId)
        setCartAction('removed')
      } else {
        onAddToCart(bookId)
        setCartAction('added')
      }
      
      setCartLoading(false)
      setCartSuccess(true)
      
      setTimeout(() => {
        setCartSuccess(false)
      }, 2000)
    }, 500)
  }

  const getCartButtonContent = () => {
    if (cartLoading) {
      return (
        <>
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-2" />
          {isInCart ? 'Removendo...' : 'Adicionando...'}
        </>
      )
    }
    
    if (cartSuccess) {
      return (
        <>
          {cartAction === 'removed' ? (
            <X className="h-5 w-5 mr-2" />
          ) : (
            <Check className="h-5 w-5 mr-2" />
          )}
          {cartAction === 'removed' ? 'Removido!' : 'Adicionado!'}
        </>
      )
    }
    
    return (
      <>
        <ShoppingCart className="h-5 w-5 mr-2" />
        {isInCart ? 'Remover do Carrinho' : 'Adicionar ao Carrinho'}
      </>
    )
  }

  const getCartButtonStyle = () => {
    if (cartSuccess) {
      return cartAction === 'removed'
        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
        : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
    }
    
    if (isInCart) {
      return 'bg-primary/10 border-primary text-primary hover:bg-primary/20'
    }
    
    return ''
  }

  return (
    <Card className="sticky top-8">
      <CardContent className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-3">
            <span className="text-3xl font-bold">R$ {price.toFixed(2)}</span>
            {originalPrice && (
              <div className="text-center">
                <span className="text-lg text-muted-foreground line-through block">
                  R$ {originalPrice.toFixed(2)}
                </span>
                <Badge variant="destructive" className="text-xs">
                  {discount}% OFF
                </Badge>
              </div>
            )}
          </div>
          {originalPrice && (
            <p className="text-sm text-green-600 font-medium">
              Você economiza R$ {(originalPrice - price).toFixed(2)}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => onPurchase(bookId)}
            className="w-full h-12 text-lg font-semibold cursor-pointer"
            size="lg"
          >
            <CreditCard className="h-5 w-5 mr-2" />
            Comprar Agora
          </Button>

          <Button
            variant={isInCart && !cartLoading && !cartSuccess ? "default" : "outline"}
            onClick={handleToggleCart}
            disabled={cartLoading}
            className={`w-full h-12 cursor-pointer transition-colors duration-200 ${getCartButtonStyle()}`}
            size="lg"
          >
            {getCartButtonContent()}
          </Button>

          <Button
            variant="ghost"
            onClick={() => onToggleFavorite(bookId)}
            className={`w-full h-12 cursor-pointer ${
              isFavorite
                ? 'text-red-500 hover:text-red-600'
                : 'text-muted-foreground hover:text-red-500'
            }`}
            size="lg"
          >
            <Heart className={`h-5 w-5 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
          </Button>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>📱 Formato:</span>
              <span>eBook Digital</span>
            </div>
            <div className="flex justify-between">
              <span>⚡ Entrega:</span>
              <span>Instantânea</span>
            </div>
            <div className="flex justify-between">
              <span>📖 Compatibilidade:</span>
              <span>Todos os dispositivos</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
