'use client'
import { Heart, ShoppingCart, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { BookActionsProps } from '@/types/book/book-detail.types'

export default function BookActions({
  bookId,
  price,
  originalPrice,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onPurchase
}: BookActionsProps) {
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0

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
            variant="outline"
            onClick={() => onAddToCart(bookId)}
            className="w-full h-12 cursor-pointer"
            size="lg"
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Adicionar ao Carrinho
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
