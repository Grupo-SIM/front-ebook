import { useState } from 'react'
import { Star, Heart, ShoppingCart, Flame, Layers } from 'lucide-react'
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
  isTopSeller,
  onBookClick,
  onToggleFavorite,
  onAddToCart
}: ExtendedBookCardProps) {
  const categoryStyle = getCategoryStyle(book.category)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  // Verificar se é livro gratuito
  const isFreeBook = book.price === 0 || book.price === null || book.price === undefined

  // API é inconsistente sobre qual campo é o maior; usar min/max em vez de confiar no nome do campo
  const currentPrice = book.originalPrice ? Math.min(book.price, book.originalPrice) : book.price
  const strikePrice = book.originalPrice ? Math.max(book.price, book.originalPrice) : null
  const hasDiscount = !!strikePrice && strikePrice > currentPrice

  // Combo: destaque visual (pilha, selo e economia)
  const isCombo = book.type === 'COMBO'
  const members = book.comboBooks ?? []
  const savings = hasDiscount ? strikePrice! - currentPrice : 0

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setFavoriteLoading(true)

    try {
      // Usar a função do pai que já tem toda a lógica de auth
      await onToggleFavorite(book.id, e)
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isFreeBook) {
      onAddToCart(book.id) // Função do pai já tem verificação de auth
    }
  }

  return (
    <div className="relative pt-3 w-full h-full">
      {isCombo && (
        <>
          <div className="absolute top-0 left-5 right-5 h-6 rounded-t-xl border border-b-0 border-[oklch(0.83_0.11_80/0.14)] bg-muted/60" />
          <div className="absolute top-1.5 left-2.5 right-2.5 h-6 rounded-t-xl border border-b-0 border-[oklch(0.83_0.11_80/0.2)] bg-muted/80" />
        </>
      )}
    <Card className={`group hover:shadow-lg transition-all duration-300 overflow-hidden p-0 border-0 w-full h-full relative ${isCombo ? 'shadow-[inset_0_0_0_1px_oklch(0.83_0.11_80/0.32)]' : ''}`}>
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

          {isCombo && (
            <div className="absolute left-2.5 right-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2 rounded-[10px] bg-black/70 backdrop-blur-md py-1.5 pl-2.5 pr-1.5 ring-1 ring-inset ring-white/10">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200 whitespace-nowrap">
                <Layers className="h-3.5 w-3.5" />
                Combo{members.length > 0 && ` · ${members.length} ${members.length === 1 ? 'ebook' : 'ebooks'}`}
              </div>
              <div className="flex">
                {members.slice(0, 3).map((m, i) => (
                  <img key={m.id} src={m.cover} alt="" className={`h-[27px] w-5 rounded-[3px] object-cover ring-[1.5px] ring-neutral-900 ${i > 0 ? '-ml-1.5' : ''}`} />
                ))}
              </div>
            </div>
          )}

          {isTopSeller && (
            <Badge className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-black/70 hover:bg-black/70 text-white border-0 z-10 text-xs px-2 py-1 gap-1">
              <Flame className="h-4 w-4 fill-orange-500 text-orange-500" />
              Mais vendido
            </Badge>
          )}

          {/* Badge de desconto ou gratuito */}
          {isFreeBook ? (
            <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-green-500 hover:bg-green-600 text-white border-0 z-10 text-xs">
              GRÁTIS
            </Badge>
          ) : (
            hasDiscount && (() => {
              const discount = Math.round(((strikePrice! - currentPrice) / strikePrice!) * 100);
              return (
                <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-500 hover:bg-red-600 text-white border-0 z-10 text-xs">
                  -{discount}% OFF
                </Badge>
              );
            })()
          )}

          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <Button
              variant="ghost"
              size="icon"
              className={`h-6 w-6 sm:h-8 sm:w-8 cursor-pointer bg-white/90 hover:bg-white ${isFavorite
                  ? 'text-red-500 hover:text-red-600'
                  : 'text-gray-600 hover:text-red-500'
                }`}
              onClick={handleToggleFavorite}
              disabled={favoriteLoading}
              title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              {favoriteLoading ? (
                <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-current" />
              ) : (
                <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isFavorite ? 'fill-current' : ''}`} />
              )}
            </Button>

            {/* Botão do carrinho - só para livros pagos */}
            {!isFreeBook && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 sm:h-8 sm:w-8 cursor-pointer bg-white/90 hover:bg-white text-gray-600 hover:text-primary"
                onClick={handleAddToCart}
                title="Adicionar ao carrinho"
              >
                <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="p-2 sm:p-4 space-y-2 sm:space-y-3">
          <div className="flex items-center justify-between">
            <div
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} border-0`}
            >
              {book.category}
            </div>
          </div>

          <div
            className="cursor-pointer"
            onClick={() => onBookClick(book.id)}
          >
            <h3 className="font-semibold text-xs sm:text-sm line-clamp-1 group-hover:text-primary transition-colors leading-tight mb-1">
              {book.title}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">
              {isCombo && members.length > 0 ? members.map(m => m.title).join(' + ') : (book.publisher || book.author)}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium">{book.rating}</span>
              <span className="text-xs text-muted-foreground">
                ({book.reviews.toLocaleString()})
              </span>
            </div>
            {isCombo && savings > 0 && (
              <span className="text-xs font-medium text-green-500 truncate">Economize R$ {savings.toFixed(2)}</span>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 sm:pt-2">
            {/* Preço - só mostrar se não for gratuito */}
            {!isFreeBook ? (
              <div className="flex flex-col gap-0.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5 sm:flex-nowrap">
                <span className="text-sm sm:text-base xl:text-lg font-bold whitespace-nowrap">
                  R$ {currentPrice.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-muted-foreground line-through whitespace-nowrap">
                    R$ {strikePrice!.toFixed(2)}
                  </span>
                )}
              </div>
              </div>
            ) : (
              <div className="flex items-center">
                <Badge className="bg-green-100 text-green-800 text-xs">
                  Gratuito
                </Badge>
              </div>
            )}

            <div className="flex items-center gap-1 sm:hidden">
              <Button
                variant="ghost"
                size="icon"
                className={`h-6 w-6 ${isFavorite
                    ? 'text-red-500 hover:text-red-600'
                    : 'text-gray-600 hover:text-red-500'
                  }`}
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
              >
                {favoriteLoading ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" />
                ) : (
                  <Heart className={`h-3 w-3 ${isFavorite ? 'fill-current' : ''}`} />
                )}
              </Button>

              {/* Botão do carrinho mobile - só para livros pagos */}
              {!isFreeBook && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-gray-600 hover:text-primary"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
    </div>
  )
}
