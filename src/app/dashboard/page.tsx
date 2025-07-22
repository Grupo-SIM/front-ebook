/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/dashboard/Header'
import BooksGrid from '@/components/dashboard/BooksGrid'
import EmptyState from '@/components/dashboard/EmptyState'
import FreeBooksSection from '@/components/dashboard/FreeBooksSection'
import FiltersPopover from '@/components/dashboard/FiltersPopover'
import AuthRequiredModal from '@/components/auth/AuthRequiredModal'
import { Book } from '@/types/dashboard/book.types'
import { FreeBook } from '@/types/free-books/free-books.types'
import type { Notification } from '@/types/notifications'
import { getFreeBooks } from '@/api/books/free-books'
import { getPaidBooks } from '@/api/books/paid-books'
import { getFavorites } from '@/api/favorites/get-favorites'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { useAuth } from '@/app/contexts/AuthContext'
import { useCart } from '../hooks/useCart'

export default function Dashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [favoriteBooks, setFavoriteBooks] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('default')
  const [books, setBooks] = useState<Book[]>([])
  const [freeBooks, setFreeBooks] = useState<FreeBook[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [notifications, setNotifications] = useState<Notification[]>([])
  
  // Estados para o modal de autenticação
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authAction, setAuthAction] = useState<'favorite' | 'add-to-cart' | 'purchase'>('favorite')
  const [selectedBookTitle, setSelectedBookTitle] = useState<string>('')
  
  const router = useRouter()
  const { cartState, addToCart, updateCartQuantity, removeFromCart, clearCart } = useCart()

  // Carregar favoritos APENAS SE LOGADO
  useEffect(() => {
    async function loadFavorites() {
      if (!isAuthenticated) {
        setFavoriteBooks([])
        return
      }

      try {
        const favoritesResponse = await getFavorites({ page: 1, limit: 100 })
        const favoriteIds = favoritesResponse.items.map(fav => fav.bookId)
        setFavoriteBooks(favoriteIds)
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error)
        setFavoriteBooks([])
      }
    }
    
    if (!authLoading) {
      loadFavorites()
    }
  }, [isAuthenticated, authLoading])

  // ✅ Carregar livros apenas uma vez, sem dependência dos filtros
  useEffect(() => {
    async function fetchBooks() {
      try {
        setIsLoading(true)
        const [paidBooksResponse, freeBooksResponse] = await Promise.all([
          getPaidBooks({
            page: 1,
            limit: 200, // ✅ Aumentar limite para buscar mais livros de uma vez
            // ✅ Remover filtros da API - fazer tudo localmente
          }),
          getFreeBooks({
            page: 1,
            limit: 50 // ✅ Aumentar limite para livros gratuitos
          })
        ])
        
        setBooks(paidBooksResponse.data.map(book => ({
          id: book.id,
          title: book.title,
          author: book.author,
          price: book.price,
          originalPrice: book.originalPrice,
          rating: book.rating,
          reviews: book.reviewCount,
          category: book.categoryName,
          cover: book.cover,
          description: book.description,
          sales: book.sales
        })))
        
        setFreeBooks(freeBooksResponse.data.map(book => ({
          id: book.id,
          title: book.title,
          author: book.author,
          price: 0,
          originalPrice: null,
          rating: book.rating,
          reviews: book.reviewCount,
          category: book.categoryName,
          cover: book.cover,
          description: book.description,
          sales: book.sales,
          isFree: true,
        })))
      } catch (error) {
        console.error('Erro ao buscar livros:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    if (!authLoading) {
      fetchBooks()
    }
  }, [authLoading]) // ✅ Apenas authLoading como dependência

  const handleBookClick = (bookId: number) => {
    router.push(`/book/${bookId}`)
  }

  const handleFreeBookDownload = (bookId: number) => {
    const book = freeBooks.find(b => b.id === bookId)
    if (book) {
      console.log('Baixando livro gratuito:', book.title)
    }
  }

  const handleViewAllFreeBooks = () => {
    router.push('/free-books')
  }

  // Função para favoritos com verificação de auth
  const toggleFavorite = async (bookId: number, event: React.MouseEvent) => {
    event.stopPropagation()
    
    if (!isAuthenticated) {
      const book = [...books, ...freeBooks].find(b => b.id === bookId)
      setSelectedBookTitle(book?.title || '')
      setAuthAction('favorite')
      setShowAuthModal(true)
      return
    }
    
    try {
      const isFavorite = favoriteBooks.includes(bookId)
      
      if (isFavorite) {
        await removeFromFavorites({ bookId })
        setFavoriteBooks(prev => prev.filter(id => id !== bookId))
      } else {
        await addToFavorites({ bookId })
        setFavoriteBooks(prev => [...prev, bookId])
      }
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
    }
  }

  const handleAddToCart = async (bookId: number) => {
    if (!isAuthenticated) {
      const book = books.find(b => b.id === bookId)
      setSelectedBookTitle(book?.title || '')
      setAuthAction('add-to-cart')
      setShowAuthModal(true)
      return
    }

    const success = await addToCart({ bookId, quantity: 1 })
    if (success) {
      const book = books.find(b => b.id === bookId)
      if (book) {
        const newNotification: Notification = {
          id: Date.now().toString(),
          title: 'Item adicionado ao carrinho',
          message: `"${book.title}" foi adicionado ao seu carrinho.`,
          type: 'success',
          read: false,
          createdAt: new Date()
        }
        setNotifications(prev => [newNotification, ...prev])
      }
    }
  }

  const removeFavorite = async (bookId: number) => {
    if (!isAuthenticated) return

    try {
      await removeFromFavorites({ bookId })
      setFavoriteBooks(prev => prev.filter(id => id !== bookId))
    } catch (error) {
      console.error('Erro ao remover favorito:', error)
    }
  }

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    )
  }

  const markAllNotificationsAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    )
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  const handleFavoritesUpdate = (favoriteIds: number[]) => {
    setFavoriteBooks(favoriteIds)
  }

  // Função para quando usuário tentar acessar favoritos sem estar logado
  const handleFavoritesAuthRequired = () => {
    setAuthAction('favorite')
    setSelectedBookTitle('')
    setShowAuthModal(true)
  }

  const categories = ['all', ...Array.from(new Set(books.map(book => book.category)))]

  // ✅ Filtragem e ordenação completamente local
  const filteredAndSortedBooks = books
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory
      
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'bestsellers':
          return (b.sales || 0) - (a.sales || 0)
        case 'toprated':
          return b.rating - a.rating
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        case 'title':
          return a.title.localeCompare(b.title)
        default:
          return 0 // Manter ordem original
      }
    })

  const filteredFreeBooks = freeBooks
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesSearch
    })

  const clearFilters = () => {
    setSelectedCategory('all')
    setSortBy('default')
    setSearchTerm('')
  }

  const hasActiveFilters = selectedCategory !== 'all' || sortBy !== 'default'

  if (authLoading || isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        <p className="mt-4 text-muted-foreground">Carregando livros...</p>
      </div>
    </div>
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        favoriteBooks={favoriteBooks}
        cartItems={cartState.items}
        notifications={notifications}
        books={books}
        onBookClick={handleBookClick}
        onRemoveFavorite={removeFavorite}
        onRemoveFromCart={(bookId) => {
          const cartItem = cartState.items.find(item => item.bookId === bookId)
          if (cartItem) {
            removeFromCart(cartItem.id) 
          }
        }}
        onUpdateCartQuantity={(bookId, quantity) => {
          const cartItem = cartState.items.find(item => item.bookId === bookId)
          if (cartItem) {
            updateCartQuantity(cartItem.id, quantity)
          }
        }}
        onClearCart={clearCart}
        onMarkNotificationAsRead={markNotificationAsRead}
        onMarkAllNotificationsAsRead={markAllNotificationsAsRead}
        onClearAllNotifications={clearAllNotifications}
        onFavoritesUpdate={handleFavoritesUpdate}
        onFavoritesAuthRequired={handleFavoritesAuthRequired}
      />

      <main className="container mx-auto px-6 py-8 space-y-12">
        <FreeBooksSection
          books={filteredFreeBooks}
          favoriteBooks={favoriteBooks}
          onBookClick={handleBookClick}
          onToggleFavorite={toggleFavorite}
          onDownload={handleFreeBookDownload}
          onViewAll={handleViewAllFreeBooks}
        />

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Descubra novos livros</h2>
              <p className="text-muted-foreground text-lg">
                {filteredAndSortedBooks.length} livros disponíveis
              </p>
            </div>
            
            <FiltersPopover
              selectedCategory={selectedCategory}
              sortBy={sortBy}
              categories={categories}
              hasActiveFilters={hasActiveFilters}
              onCategoryChange={setSelectedCategory}
              onSortChange={setSortBy}
              onClearFilters={clearFilters}
            />
          </div>

          {filteredAndSortedBooks.length === 0 ? (
            <EmptyState onClearFilters={clearFilters} />
          ) : (
            <BooksGrid
              books={filteredAndSortedBooks}
              favoriteBooks={favoriteBooks}
              onBookClick={handleBookClick}
              onToggleFavorite={toggleFavorite}
              onAddToCart={handleAddToCart}
            />
          )}
        </section>
      </main>

      {/* Modal de autenticação */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        action={authAction}
        bookTitle={selectedBookTitle}
      />
    </div>
  )
}
