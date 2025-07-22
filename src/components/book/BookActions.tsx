'use client'
import { useState } from 'react'
import { Heart, ShoppingCart, CreditCard, Check, X, Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { BookActionsProps } from '@/types/book/book-detail.types'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'

export default function BookActions({
  bookId,
  price,
  originalPrice,
  isFavorite,
  isInCart = false,
  isFreeBook = false,
  onToggleFavorite,
  onAddToCart,
  onRemoveFromCart,
  onPurchase
}: BookActionsProps) {
  const [cartLoading, setCartLoading] = useState(false)
  const [cartSuccess, setCartSuccess] = useState(false)
  const [cartAction, setCartAction] = useState<'added' | 'removed'>('added')
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  
  // Dupla verificação: se price é 0/null/undefined, é gratuito
  const isActuallyFree = isFreeBook || price === 0 || price === null || price === undefined
  
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0

  const handleToggleCart = () => {
    // Não permitir adicionar livros gratuitos ao carrinho
    if (isActuallyFree) return
    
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

  const handleToggleFavorite = async () => {
    setFavoriteLoading(true)
    try {
      if (isFavorite) {
        await removeFromFavorites({ bookId })
      } else {
        await addToFavorites({ bookId })
      }
      onToggleFavorite(bookId) // Chamar callback para atualizar estado do pai
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
    } finally {
      setFavoriteLoading(false)
    }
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
        {/* IMPORTANTE: Só mostrar seção de preço se NÃO for gratuito */}
        {!isActuallyFree && (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center space-x-3">
              <span className="text-3xl font-bold">R$ {price.toFixed(2)}</span>
              {originalPrice && originalPrice > price && (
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
            {originalPrice && originalPrice > price && (
              <p className="text-sm text-green-600 font-medium">
                Você economiza R$ {(originalPrice - price).toFixed(2)}
              </p>
            )}
          </div>
        )}

        {/* Badge para livro gratuito - só mostrar se for gratuito */}
        {isActuallyFree && (
          <div className="text-center space-y-2">
            <div className="inline-flex items-center px-4 py-2 rounded-full text-lg font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
              📚 Livro Gratuito
            </div>
            <p className="text-sm text-muted-foreground">
              Download disponível imediatamente
            </p>
          </div>
        )}

        <div className="space-y-3">
          {/* Botão principal - Comprar/Baixar */}
          <Button
            onClick={() => onPurchase(bookId)}
            className="w-full h-12 text-lg font-semibold cursor-pointer"
            size="lg"
          >
            {isActuallyFree ? (
              <>
                <Download className="h-5 w-5 mr-2" />
                Baixar Agora
              </>
            ) : (
              <>
                <CreditCard className="h-5 w-5 mr-2" />
                Comprar Agora
              </>
            )}
          </Button>

          {/* Botão do carrinho - só para livros pagos */}
          {!isActuallyFree && (
            <Button
              variant={isInCart && !cartLoading && !cartSuccess ? "default" : "outline"}
              onClick={handleToggleCart}
              disabled={cartLoading}
              className={`w-full h-12 cursor-pointer transition-colors duration-200 ${getCartButtonStyle()}`}
              size="lg"
            >
              {getCartButtonContent()}
            </Button>
          )}

          {/* Botão de favoritar - sempre presente */}
          <Button
            variant="ghost"
            onClick={handleToggleFavorite}
            disabled={favoriteLoading}
            className={`w-full h-12 cursor-pointer ${
              isFavorite
                ? 'text-red-500 hover:text-red-600'
                : 'text-muted-foreground hover:text-red-500'
            }`}
            size="lg"
          >
            {favoriteLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-2" />
            ) : (
              <Heart className={`h-5 w-5 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
            )}
            {favoriteLoading 
              ? 'Processando...' 
              : isFavorite 
                ? 'Remover dos Favoritos' 
                : 'Adicionar aos Favoritos'
            }
          </Button>
        </div>

        {/* Informações do produto */}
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
            {isActuallyFree && (
              <div className="flex justify-between">
                <span>💰 Custo:</span>
                <span className="text-green-600 font-medium">Gratuito</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
