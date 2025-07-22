"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/dashboard/Header'
import BooksGrid from '@/components/dashboard/BooksGrid'
import EmptyState from '@/components/dashboard/EmptyState'
import FreeBooksSection from '@/components/dashboard/FreeBooksSection'
import FiltersPopover from '@/components/dashboard/FiltersPopover'
import { Book } from '@/types/dashboard/book.types'
import { FreeBook } from '@/types/free-books/free-books.types'
import type { Notification } from '@/types/notifications'
import { getFreeBooks } from '@/api/books/free-books'
import { getPaidBooks } from '@/api/books/paid-books'
import { useCart } from '../hooks/useCart'

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState('')
  const [favoriteBooks, setFavoriteBooks] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('default')
  const [books, setBooks] = useState<Book[]>([])
  const [freeBooks, setFreeBooks] = useState<FreeBook[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [notifications, setNotifications] = useState<Notification[]>([])
  
  const router = useRouter()
  const { cartState, addToCart, updateCartQuantity, removeFromCart, clearCart } = useCart()

  useEffect(() => {
    async function fetchBooks() {
      try {
        setIsLoading(true)
        const [paidBooksResponse, freeBooksResponse] = await Promise.all([
          getPaidBooks({
            page: 1,
            limit: 50,
            categoryId: selectedCategory !== 'all' ? undefined : undefined,
            sortOption: sortBy === 'default' ? undefined : sortBy as any
          }),
          getFreeBooks({
            page: 1,
            limit: 8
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
    
    fetchBooks()
  }, [selectedCategory, sortBy])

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

  const toggleFavorite = (bookId: number, event: React.MouseEvent) => {
    event.stopPropagation()
    setFavoriteBooks(prev => 
      prev.includes(bookId) 
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    )
  }

  const handleAddToCart = async (bookId: number) => {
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

  const removeFavorite = (bookId: number) => {
    setFavoriteBooks(prev => prev.filter(id => id !== bookId))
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

  const categories = ['all', ...Array.from(new Set(books.map(book => book.category)))]

  const filteredAndSortedBooks = books
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory
      
      return matchesSearch && matchesCategory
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

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        <p className="mt-4 text-muted-foreground">Carregando livros...</p>
      </div>
    </div>
  }
const handleFavoritesUpdate = (favoriteIds: number[]) => {
    setFavoriteBooks(favoriteIds)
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
    </div>
  )
}
