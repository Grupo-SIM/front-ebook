import { Star, Heart, ShoppingCart, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { FavoriteCardProps } from '@/types/favorites'

const formatDate = (date: Date) => {
  const now = new Date()
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffInDays === 0) return 'Hoje'
  if (diffInDays === 1) return 'Ontem'
  if (diffInDays < 7) return `${diffInDays} dias atrás`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} semana${Math.floor(diffInDays / 7) > 1 ? 's' : ''} atrás`
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function FavoriteCard({
  item,
  onBookClick,
  onRemoveFavorite,
  onAddToCart
}: FavoriteCardProps) {
  const categoryStyle = getCategoryStyle(item.book.category)

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden p-0 border-0">
      <div className="relative">
        <div 
          className="relative overflow-hidden cursor-pointer aspect-[3/4]"
          onClick={() => onBookClick(item.book.id)}
        >
          <img
            src={item.book.cover}
            alt={item.book.title}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
          
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
          
          {item.book.originalPrice && (
            <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600 text-white border-0 z-10">
              -{Math.round(((item.book.originalPrice - item.book.price) / item.book.originalPrice) * 100)}% OFF
            </Badge>
          )}

          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 bg-white/90 hover:bg-white text-red-500 hover:text-red-600"
              onClick={(e) => {
                e.stopPropagation()
                onRemoveFavorite(item.book.id)
              }}
              title="Remover dos favoritos"
            >
              <Heart className="h-4 w-4 fill-current" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 bg-white/90 hover:bg-white text-gray-600 hover:text-primary"
              onClick={(e) => {
                e.stopPropagation()
                onAddToCart(item.book.id)
              }}
              title="Adicionar ao carrinho"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="p-4 space-y-3">

          <div className="flex items-center justify-between">
            <div 
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} border-0`}
            >
              {item.book.category}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDate(item.addedAt)}
            </span>
          </div>
          
          <div 
            className="cursor-pointer"
            onClick={() => onBookClick(item.book.id)}
          >
            <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors leading-tight mb-1">
              {item.book.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {item.book.author}
            </p>
          </div>
          
          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{item.book.rating}</span>
            <span className="text-xs text-muted-foreground">
              ({item.book.reviews.toLocaleString()})
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold">
                R$ {item.book.price.toFixed(2)}
              </span>
              {item.book.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  R$ {item.book.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1 sm:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-500 hover:text-red-600"
                onClick={() => onRemoveFavorite(item.book.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-600 hover:text-primary"
                onClick={() => onAddToCart(item.book.id)}
              >
                <ShoppingCart className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
