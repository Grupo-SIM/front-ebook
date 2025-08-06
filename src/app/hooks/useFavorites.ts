import { useState, useEffect } from 'react'
import { getFavorites, type FavoriteQueryDTO } from '@/api/favorites/get-favorites'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { useAuth } from '@/app/contexts/AuthContext'

interface FavoriteBook {
  id: number
  title: string
  author: string
  price: number
  originalPrice: number | null
  category: string
  cover: string
}

export function useFavorites() {
  const { isAuthenticated } = useAuth()
  const [favorites, setFavorites] = useState<FavoriteBook[]>([])
  const [favoriteIds, setFavoriteIds] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadFavorites = async () => {
    if (!isAuthenticated) return

    try {
      setLoading(true)
      setError(null)
      
      const query: FavoriteQueryDTO = { page: 1, limit: 100 }
      const response = await getFavorites(query)

      const mappedFavorites: FavoriteBook[] = response.items.map((item) => ({
        id: item.bookId,
        title: item.bookTitle,
        author: item.bookAuthor,
        price: item.bookPrice,
        originalPrice: item.bookOriginalPrice,
        category: item.bookCategoryName,
        cover: item.bookCover
      }))

      setFavorites(mappedFavorites)
      setFavoriteIds(mappedFavorites.map(fav => fav.id))
      
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar favoritos')
      console.error('Erro ao carregar favoritos:', err)
    } finally {
      setLoading(false)
    }
  }

  const addFavorite = async (bookId: number) => {
    if (!isAuthenticated) return false

    try {
      await addToFavorites({ bookId })
      await loadFavorites() // Recarregar para sincronizar
      return true
    } catch (err: any) {
      console.error('Erro ao adicionar aos favoritos:', err)
      return false
    }
  }

  const removeFavorite = async (bookId: number) => {
    if (!isAuthenticated) return false

    try {
      await removeFromFavorites({ bookId })
      
      // Atualizar estado local
      setFavorites(prev => prev.filter(fav => fav.id !== bookId))
      setFavoriteIds(prev => prev.filter(id => id !== bookId))
      
      return true
    } catch (err: any) {
      console.error('Erro ao remover dos favoritos:', err)
      return false
    }
  }

  const isFavorite = (bookId: number) => {
    return favoriteIds.includes(bookId)
  }

  // Carregar favoritos quando o usuário estiver autenticado
  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites()
    } else {
      setFavorites([])
      setFavoriteIds([])
    }
  }, [isAuthenticated])

  return {
    favorites,
    favoriteIds,
    loading,
    error,
    loadFavorites,
    addFavorite,
    removeFavorite,
    isFavorite
  }
} 
