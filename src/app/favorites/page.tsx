"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Heart, ShoppingBag, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import FavoritesHeader from '@/components/favorites/FavoritesHeader'
import FavoritesGrid from '@/components/favorites/FavoritesGrid'
import type { FavoritePageItem } from '@/types/favorites'
import { getFavorites, type FavoriteQueryDTO } from '@/api/favorites/get-favorites'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { addToCart } from '@/api/books/cart-books'

export default function FavoritesPage() {
  const router = useRouter()
  const [favorites, setFavorites] = useState<FavoritePageItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<string>('recent')
  const [filterCategory, setFilterCategory] = useState<string>('all')

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      setLoading(true)
      setError(null)
      const query: FavoriteQueryDTO = { page: 1, limit: 100 }
      const response = await getFavorites(query)

      const mappedFavorites: FavoritePageItem[] = response.items.map(item => ({
        book: {
          id: item.bookId,
          title: item.bookTitle,
          author: item.bookAuthor,
          price: item.bookPrice,
          originalPrice: item.bookOriginalPrice,
          rating: item.bookRating,
          reviews: item.bookReviewCount,
          category: item.bookCategoryName,
          cover: item.bookCover,
          description: item.bookDescription,
          sales: item.bookSales
        },
        addedAt: new Date(item.addedAt)
      }))

      setFavorites(mappedFavorites)
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar favoritos')
      console.error('Erro ao carregar favoritos:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFromFavorites = async (bookId: number) => {
    try {
      await removeFromFavorites({ bookId })
      setFavorites(prev => prev.filter(fav => fav.book.id !== bookId))
    } catch (err: any) {
      console.error('Erro ao remover dos favoritos:', err)
      setError('Erro ao remover dos favoritos')
    }
  }

  const handleAddToCart = async (bookId: number) => {
    try {
      // Verificar se é livro gratuito
      const book = favorites.find(fav => fav.book.id === bookId)?.book
      if (book && (book.price === 0 || book.price === null)) {
        console.log('Livro gratuito - não adicionar ao carrinho')
        return
      }
      
      await addToCart({ bookId, quantity: 1 })
    } catch (err: any) {
      console.error('Erro ao adicionar ao carrinho:', err)
      setError('Erro ao adicionar ao carrinho')
    }
  }

  const handleClearAll = async () => {
    try {
      setLoading(true)
      // Remover todos os favoritos
      await Promise.all(
        favorites.map(fav => removeFromFavorites({ bookId: fav.book.id }))
      )
      setFavorites([])
    } catch (err: any) {
      console.error('Erro ao limpar favoritos:', err)
      setError('Erro ao limpar favoritos')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={loadFavorites} className="mt-4">
                Tentar Novamente
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const categories = Array.from(
    new Set(favorites.map(item => item.book.category))
  )

  const sortedItems = [...favorites].sort((a, b) => {
    switch (sortBy) {
      case 'alphabetical':
        return a.book.title.localeCompare(b.book.title)
      case 'price-low':
        return a.book.price - b.book.price
      case 'price-high':
        return b.book.price - a.book.price
      case 'rating':
        return b.book.rating - a.book.rating
      case 'recent':
      default:
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    }
  })

  const filteredItems = sortedItems.filter(item =>
    filterCategory === 'all' || item.book.category === filterCategory
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Meus Favoritos</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Heart className="w-4 h-4" />
            <span>{filteredItems.length} {filteredItems.length === 1 ? 'livro' : 'livros'}</span>
          </div>
        </div>

        <FavoritesHeader
          totalItems={filteredItems.length}
          sortBy={sortBy}
          filterCategory={filterCategory}
          categories={['all', ...categories]}
          onSortChange={setSortBy}
          onFilterChange={setFilterCategory}
          onClearAll={handleClearAll}
        />

        <FavoritesGrid
          items={filteredItems}
          onBookClick={(bookId) => router.push(`/book/${bookId}`)}
          onRemoveFavorite={handleRemoveFromFavorites}
          onAddToCart={handleAddToCart}
        />

        {filteredItems.length === 0 && (
          <Card className="p-12 text-center">
            <CardContent>
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhum favorito encontrado
              </h3>
              <p className="text-gray-600 mb-6">
                {filterCategory !== 'all'
                  ? 'Não há livros favoritos nesta categoria.'
                  : 'Você ainda não adicionou nenhum livro aos favoritos.'}
              </p>
              <Button
                onClick={() => router.push('/dashboard')}
                className="gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                Explorar Livros
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
