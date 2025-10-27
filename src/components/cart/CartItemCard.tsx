import { X, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup'
import { Label } from '@/components/ui/Label'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { CartItemCardProps } from '@/types/checkout'

export default function CartItemCard({
  item,
  onSelect,
  onRemove
}: CartItemCardProps) {
  const categoryStyle = getCategoryStyle(String(item.bookId))

  return (
    <Card className={`transition-all duration-200 ${item.selected ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="pt-2">
            <RadioGroup value={item.selected ? item.bookId.toString() : ''}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  value={item.bookId.toString()}
                  id={`item-${item.bookId}`}
                  checked={item.selected}
                  onClick={() => onSelect(item.bookId)}
                  className='cursor-pointer'
                />
                <Label
                  htmlFor={`item-${item.bookId}`}
                  className="cursor-pointer sr-only"
                >
                  Selecionar item
                </Label>
              </div>
            </RadioGroup>
          </div>
          <div className="relative">
            <img
              src={item.bookCover}
              alt={item.bookTitle}
              className="w-20 h-28 object-cover rounded-lg shadow-sm"
            />
            {item.selected && (
              <div className="absolute -top-2 -right-2 bg-primary rounded-full p-1">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} mb-2`}>
                  {item.bookTitle}
                </div>
                <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                  {item.bookTitle}
                </h3>
                <p className="text-muted-foreground mb-2">
                  {item.bookAuthor}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(item.bookId)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  {item.bookOriginalPrice && item.bookPrice && item.bookPrice > item.bookOriginalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      R$ {(item.bookPrice * item.quantity).toFixed(2)}
                    </span>
                  )}
                  <span className="text-xl font-bold">
                    R$ {((item.bookOriginalPrice ? item.bookOriginalPrice : item.bookPrice) * item.quantity).toFixed(2)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  R$ {(item.bookOriginalPrice ? item.bookOriginalPrice : item.bookPrice).toFixed(2)} cada
                </p>
              </div>
            </div>
            {item.bookOriginalPrice && item.bookPrice && item.bookPrice > item.bookOriginalPrice && (() => {
              const discount = Math.round(((item.bookPrice - item.bookOriginalPrice) / item.bookPrice) * 100);
              console.log('🔍 CartItemCard - Cálculo de desconto:', {
                bookId: item.bookId,
                bookTitle: item.bookTitle,
                bookOriginalPrice: `R$ ${item.bookOriginalPrice} (preço com desconto)`,
                bookPrice: `R$ ${item.bookPrice} (preço original)`,
                discount: `${discount}%`,
                formula: `((${item.bookPrice} - ${item.bookOriginalPrice}) / ${item.bookPrice}) * 100 = ${discount}%`
              });
              return (
                <div className="mt-2">
                  <Badge variant="destructive" className="text-xs">
                    {discount}% OFF
                  </Badge>
                </div>
              );
            })()}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
