import { ShoppingCart, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Separator } from '@/components/ui/Separator'
import { Badge } from '@/components/ui/Badge'
import type { CartSummaryProps } from '@/types/checkout'

export default function CartSummary({
  selectedItem,
  onProceed,
  onCancel
}: CartSummaryProps) {
  if (!selectedItem) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Resumo da Compra
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">
              Selecione um item para continuar
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const subtotal = selectedItem.bookPrice * selectedItem.quantity
  const originalTotal = selectedItem.bookOriginalPrice
    ? selectedItem.bookOriginalPrice * selectedItem.quantity
    : subtotal
  const discount = originalTotal - subtotal
  const total = subtotal

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Resumo da Compra
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">

        <div>
          <h4 className="font-medium mb-2">Item Selecionado:</h4>
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <img
              src={selectedItem.bookCover}
              alt={selectedItem.bookTitle}
              className="w-12 h-16 object-cover rounded"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm line-clamp-1">
                {selectedItem.bookTitle}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedItem.bookAuthor}
              </p>
              <p className="text-xs text-muted-foreground">
                Quantidade: {selectedItem.quantity}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal ({selectedItem.quantity} item{selectedItem.quantity > 1 ? 's' : ''})</span>
            <span>R$ {subtotal.toFixed(2)}</span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Desconto</span>
              <span>-R$ {discount.toFixed(2)}</span>
            </div>
          )}

          <Separator />

          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-lg">R$ {total.toFixed(2)}</span>
          </div>
        </div>

        {discount > 0 && (
          <div className="text-center">
            <Badge variant="destructive">
              Economia de R$ {discount.toFixed(2)}
            </Badge>
          </div>
        )}

        <Separator />

        <div className="space-y-2">
          <Button
            className="w-full cursor-pointer touch-manipulation active:scale-95"
            style={{ 
              WebkitTouchCallout: 'none', 
              WebkitUserSelect: 'none',
              WebkitTapHighlightColor: 'transparent'
            }}
            size="lg"
            onClick={onProceed}
            onTouchStart={() => console.log('🔥 Finalizar Compra touched - iPhone')}
            type="button"
            role="button"
            tabIndex={0}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Finalizar Compra
          </Button>
          <Button
            variant="outline"
            className="w-full cursor-pointer"
            onClick={onCancel}
          >
            Continuar Comprando
          </Button>
        </div>

        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            🔒 Compra 100% segura e protegida
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
