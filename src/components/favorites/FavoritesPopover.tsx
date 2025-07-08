import { Heart, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/Popover'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { Separator } from '@/components/ui/Separator'
import type { FavoritesPopoverProps } from '@/types/favorites'
import { getCategoryStyle } from '@/types/dashboard/categories.types'

export default function FavoritesPopover({
  favoriteBooks,
  books,
  onBookClick,
  onRemoveFavorite
}: FavoritesPopoverProps) {
  const router = useRouter()
  const favoriteItems = books.filter(book => favoriteBooks.includes(book.id))

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="cursor-pointer relative">
          <Heart className="h-5 w-5" />
          {favoriteBooks.length > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
            >
              {favoriteBooks.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">Meus Favoritos</h4>
            <Badge variant="secondary">{favoriteBooks.length}</Badge>
          </div>
          
          {favoriteItems.length === 0 ? (
            <div className="text-center py-6">
              <Heart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Nenhum livro favoritado ainda
              </p>
            </div>
          ) : (
            <>
              <ScrollArea className="h-80">
                <div className="space-y-3">
                  {favoriteItems.map((book) => {
                    const categoryStyle = getCategoryStyle(book.category)
                    return (
                      <div 
                        key={book.id}
                        className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded-lg cursor-pointer group"
                        onClick={() => onBookClick(book.id)}
                      >
                        <img
                          src={book.cover}
                          alt={book.title}
                          className="w-12 h-16 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <div className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} mb-1`}>
                            {book.category}
                          </div>
                          <h5 className="font-medium text-sm line-clamp-1 mb-1">
                            {book.title}
                          </h5>
                          <p className="text-xs text-muted-foreground mb-1">
                            {book.author}
                          </p>
                          <p className="text-sm font-semibold">
                            R$ {book.price.toFixed(2)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemoveFavorite(book.id)
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
              
              <Separator />
              
              <Button 
                variant="outline" 
                className="w-full cursor-pointer" 
                size="sm"
                onClick={() => router.push('/favorites')}
              >
                Ver Todos os Favoritos
              </Button>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
