import { Star, Heart, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { BookCardProps } from '@/types/dashboard'

interface ExtendedBookCardProps extends BookCardProps {
  onAddToCart: (bookId: number) => void
}

export default function BookCard({
  book,
  isFavorite,
  onBookClick,
  onToggleFavorite,
  onAddToCart
}: ExtendedBookCardProps) {
  const categoryStyle = getCategoryStyle(book.category)

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden p-0 border-0 w-56">
      <div className="relative">
        <div
          className="relative overflow-hidden cursor-pointer aspect-[3/4]"
          onClick={() => onBookClick(book.id)}
        >
          <img
            src={book.cover}
            alt={book.title}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

          {book.originalPrice && (
            <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600 text-white border-0 z-10">
              -{Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)}% OFF
            </Badge>
          )}

          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 cursor-pointer bg-white/90 hover:bg-white ${
                isFavorite
                  ? 'text-red-500 hover:text-red-600'
                  : 'text-gray-600 hover:text-red-500'
              }`}
              onClick={(e) => onToggleFavorite(book.id, e)}
              title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 cursor-pointer bg-white/90 hover:bg-white text-gray-600 hover:text-primary"
              onClick={(e) => {
                e.stopPropagation()
                onAddToCart(book.id)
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
              {book.category}
            </div>
          </div>

          <div
            className="cursor-pointer"
            onClick={() => onBookClick(book.id)}
          >
            <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors leading-tight mb-1">
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {book.author}
            </p>
          </div>

          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{book.rating}</span>
            <span className="text-xs text-muted-foreground">
              ({book.reviews.toLocaleString()})
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold">
                R$ {book.price.toFixed(2)}
              </span>
              {book.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  R$ {book.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 sm:hidden">
              <Button
                variant="ghost"
                size="icon"
                className={`h-8 w-8 ${
                  isFavorite
                    ? 'text-red-500 hover:text-red-600'
                    : 'text-gray-600 hover:text-red-500'
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFavorite(book.id, e)
                }}
              >
                <Heart className={`h-3 w-3 ${isFavorite ? 'fill-current' : ''}`} />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-600 hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation()
                  onAddToCart(book.id)
                }}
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
