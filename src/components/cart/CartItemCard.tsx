import { Star,X, Check } from 'lucide-react'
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
  const categoryStyle = getCategoryStyle(item.book.category)

  return (
    <Card className={`transition-all duration-200 ${item.selected ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">

          <div className="pt-2">
            <RadioGroup value={item.selected ? item.book.id.toString() : ''}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value={item.book.id.toString()} 
                  id={`item-${item.book.id}`}
                  checked={item.selected}
                  onClick={() => onSelect(item.book.id)}
                  className='cursor-pointer'
                />
                <Label 
                  htmlFor={`item-${item.book.id}`}
                  className="cursor-pointer sr-only"
                >
                  Selecionar item
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="relative">
            <img
              src={item.book.cover}
              alt={item.book.title}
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
                  {item.book.category}
                </div>
                <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                  {item.book.title}
                </h3>
                <p className="text-muted-foreground mb-2">
                  {item.book.author}
                </p>
                
                <div className="flex items-center gap-1 mb-3">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{item.book.rating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({item.book.reviews.toLocaleString()})
                  </span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(item.book.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  {item.book.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      R$ {(item.book.originalPrice * item.quantity).toFixed(2)}
                    </span>
                  )}
                  <span className="text-xl font-bold">
                    R$ {(item.book.price * item.quantity).toFixed(2)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  R$ {item.book.price.toFixed(2)} cada
                </p>
              </div>
            </div>

            {item.book.originalPrice && (
              <div className="mt-2">
                <Badge variant="destructive" className="text-xs">
                  {Math.round(((item.book.originalPrice - item.book.price) / item.book.originalPrice) * 100)}% OFF
                </Badge>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
