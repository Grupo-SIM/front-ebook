/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react'
import { Heart, X, Loader2, AlertCircle } from 'lucide-react'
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
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import { getFavorites, type FavoriteQueryDTO } from '@/api/favorites/get-favorites'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { useAuth } from '@/app/contexts/AuthContext'
import type { FavoriteItemDTO } from '@/api/favorites/get-favorites'

interface FavoritesPopoverProps {
  favoriteBooks: number[]
  onBookClick: (bookId: number) => void
  onRemoveFavorite: (bookId: number) => void
  onFavoritesUpdate?: (favoriteIds: number[]) => void
  onAuthRequired?: () => void // <- Nova prop
}

interface FavoriteBook {
  id: number
  title: string
  author: string
  price: number
  originalPrice: number | null
  category: string
  cover: string
}

export default function FavoritesPopover({
  favoriteBooks,
  onBookClick,
  onRemoveFavorite,
  onFavoritesUpdate,
  onAuthRequired
}: FavoritesPopoverProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [favorites, setFavorites] = useState<FavoriteBook[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set())

  // Carregar favoritos quando o popover abrir E o usuário estiver logado
  useEffect(() => {
    if (isOpen) {
      if (!isAuthenticated) {
        // Se não logado e tentar abrir, chamar callback para mostrar modal
        if (onAuthRequired) {
          setIsOpen(false)
          onAuthRequired()
        }
        return
      }
      
      if (favorites.length === 0) {
        loadFavorites()
      }
    }
  }, [isOpen, isAuthenticated])

  // Detectar mudanças na lista de favoritos e recarregar se necessário
  useEffect(() => {
    if (isAuthenticated && isOpen && favoriteBooks.length !== favorites.length) {
      loadFavorites()
    }
  }, [favoriteBooks.length, isAuthenticated, isOpen])

  const loadFavorites = async () => {
    if (!isAuthenticated) return

    try {
      setLoading(true)
      setError(null)
      
      const query: FavoriteQueryDTO = { page: 1, limit: 50 }
      const response = await getFavorites(query)

      const mappedFavorites: FavoriteBook[] = response.items.map((item: FavoriteItemDTO) => ({
        id: item.bookId,
        title: item.bookTitle,
        author: item.bookAuthor,
        price: item.bookPrice,
        originalPrice: item.bookOriginalPrice,
        category: item.bookCategoryName,
        cover: item.bookCover
      }))

      setFavorites(mappedFavorites)
      
      // Atualizar IDs dos favoritos no componente pai se necessário
      const favoriteIds = mappedFavorites.map(fav => fav.id)
      if (JSON.stringify(favoriteIds.sort()) !== JSON.stringify(favoriteBooks.sort())) {
        onFavoritesUpdate?.(favoriteIds)
      }
      
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar favoritos')
      console.error('Erro ao carregar favoritos:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (bookId: number) => {
    if (!isAuthenticated) {
      if (onAuthRequired) {
        setIsOpen(false)
        onAuthRequired()
      }
      return
    }

    try {
      setRemovingIds(prev => new Set([...prev, bookId]))
      
      await removeFromFavorites({ bookId })
      
      // Atualizar lista local
      const updatedFavorites = favorites.filter(fav => fav.id !== bookId)
      setFavorites(updatedFavorites)
      
      // Atualizar estado do pai
      onRemoveFavorite(bookId)
      
      // Atualizar lista de IDs no pai
      const updatedIds = updatedFavorites.map(fav => fav.id)
      onFavoritesUpdate?.(updatedIds)
      
    } catch (err: any) {
      console.error('Erro ao remover dos favoritos:', err)
      setError('Erro ao remover dos favoritos')
    } finally {
      setRemovingIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(bookId)
        return newSet
      })
    }
  }

  const handleBookClick = (bookId: number) => {
    setIsOpen(false)
    onBookClick(bookId)
  }

  const handleViewAllFavorites = () => {
    setIsOpen(false)
    if (!isAuthenticated) {
      if (onAuthRequired) {
        onAuthRequired()
      }
      return
    }
    router.push('/favorites')
  }

  const totalFavorites = favoriteBooks.length

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="cursor-pointer relative">
          <Heart className="h-5 w-5" />
          {totalFavorites > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
            >
              {totalFavorites}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">Meus Favoritos</h4>
            <Badge variant="secondary">{totalFavorites}</Badge>
          </div>
          
          {!isAuthenticated ? (
            <div className="text-center py-6">
              <Heart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-4">
                Faça login para ver seus favoritos
              </p>
              <Button 
                onClick={() => {
                  setIsOpen(false)
                  if (onAuthRequired) onAuthRequired()
                }}
                className="cursor-pointer"
              >
                Fazer Login
              </Button>
            </div>
          ) : loading ? (
            <div className="text-center py-6">
              <Loader2 className="h-6 w-6 mx-auto animate-spin text-primary mb-2" />
              <p className="text-sm text-muted-foreground">
                Carregando favoritos...
              </p>
            </div>
          ) : error ? (
            <div className="text-center py-6">
              <AlertCircle className="h-6 w-6 mx-auto text-destructive mb-2" />
              <p className="text-sm text-destructive mb-2">{error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadFavorites}
                className="cursor-pointer"
              >
                Tentar Novamente
              </Button>
            </div>
          ) : favorites.length === 0 ? (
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
                  {favorites.map((book) => {
                    const categoryStyle = getCategoryStyle(book.category)
                    const isRemoving = removingIds.has(book.id)
                    const isFreeBook = book.price === 0 || book.price === null || book.price === undefined
                    
                    return (
                      <div 
                        key={book.id}
                        className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded-lg cursor-pointer group"
                        onClick={() => handleBookClick(book.id)}
                      >
                        <div className="relative">
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                          {isFreeBook && (
                            <Badge className="absolute -top-1 -left-1 bg-green-500 text-white text-xs px-1 py-0">
                              GRÁTIS
                            </Badge>
                          )}
                        </div>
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
                          {!isFreeBook ? (
                            <div className="flex items-center gap-1">
                              <p className="text-sm font-semibold">
                                R$ {book.price.toFixed(2)}
                              </p>
                              {book.originalPrice && book.originalPrice > book.price && (
                                <p className="text-xs text-muted-foreground line-through">
                                  R$ {book.originalPrice.toFixed(2)}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center">
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                Gratuito
                              </Badge>
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveFavorite(book.id)
                          }}
                          disabled={isRemoving}
                        >
                          {isRemoving ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <X className="h-3 w-3" />
                          )}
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
                onClick={handleViewAllFavorites}
              >
                Ver Todos os Favoritos ({totalFavorites})
              </Button>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
