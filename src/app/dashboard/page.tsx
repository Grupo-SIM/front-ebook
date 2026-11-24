/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState, useEffect, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import BooksGrid from '@/components/dashboard/BooksGrid'
import BooksPagination, { DEFAULT_PAGE_SIZE } from '@/components/dashboard/BooksPagination'
import EmptyState from '@/components/dashboard/EmptyState'
import FiltersPopover from '@/components/dashboard/FiltersPopover'
import ImageSlider from '@/components/dashboard/ImageSlider'
import { sliderImages } from '@/lib/carousel-images'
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
import { useCart } from '@/app/contexts/CartContext'
import { useSimpleToast } from '@/components/ui/SimpleToast'

function DashboardContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { toast } = useSimpleToast()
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
  const searchParams = useSearchParams()
  const { cartState, addToCart, updateCartQuantity, removeFromCart, clearCart } = useCart()

  // Ler parâmetro de busca da URL
  useEffect(() => {
    const searchQuery = searchParams.get('search')
    if (searchQuery) {
      setSearchTerm(searchQuery)
    } else {
      setSearchTerm('')
    }
  }, [searchParams])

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

  useEffect(() => {
    async function fetchBooks() {
      try {
        setIsLoading(true)
        const [paidBooksResponse, freeBooksResponse] = await Promise.all([
          getPaidBooks({
            page: 1,
            limit: 100,
            categoryId: selectedCategory !== 'all' ? undefined : undefined,
            sortOption: sortBy === 'default' || sortBy === 'free' || sortBy === 'promo' ? undefined : sortBy as any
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
          publisher: book.publisher,
          price: book.price,
          originalPrice: book.originalPrice,
          rating: book.rating,
          reviews: book.reviewCount,
          category: book.categoryName,
          cover: book.cover,
          description: book.description,
          sales: book.sales,
          type: book.type,
          comboBooks: book.comboBooks
        })))

        setFreeBooks(freeBooksResponse.data.map(book => ({
          id: book.id,
          title: book.title,
          author: book.author,
          publisher: book.publisher,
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
  }, [selectedCategory, sortBy, authLoading])

  const handleBookClick = (bookId: number) => {
    router.push(`/book/${bookId}`)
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
      const book = [...books, ...freeBooks].find(b => b.id === bookId)

      if (isFavorite) {
        await removeFromFavorites({ bookId })
        setFavoriteBooks(prev => prev.filter(id => id !== bookId))

        if (book) {
          toast({
            title: "Removido dos favoritos! 💔",
            description: `"${book.title}" foi removido dos seus favoritos.`,
            variant: "default",
          })
        }
      } else {
        await addToFavorites({ bookId })
        setFavoriteBooks(prev => [...prev, bookId])

        if (book) {
          toast({
            title: "Adicionado aos favoritos! ❤️",
            description: `"${book.title}" foi salvo nos seus favoritos.`,
            variant: "default",
          })
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)

      toast({
        title: "Erro! ⚠️",
        description: "Não foi possível atualizar os favoritos. Tente novamente.",
        variant: "destructive",
      })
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
        toast({
          title: "Adicionado ao carrinho! 🛒",
          description: `"${book.title}" foi adicionado ao seu carrinho.`,
          variant: "default",
        })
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

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // Mudou o recorte da lista: volta para a primeira página
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategory, sortBy, searchTerm, pageSize])

  // Sem filtro, a vitrine aparece em ordem aleatória (fixa durante a visita, para não embaralhar a cada render)
  const [shuffleSeed] = useState(() => Math.floor(Math.random() * 2 ** 32))
  const allBooks: Book[] = useMemo(() => {
    const list = [...books, ...freeBooks]
    if (selectedCategory !== 'all' || sortBy !== 'default' || searchTerm) return list

    let state = shuffleSeed
    const random = () => {
      state = (state + 0x6d2b79f5) | 0
      let t = Math.imul(state ^ (state >>> 15), 1 | state)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }, [books, freeBooks, selectedCategory, sortBy, searchTerm, shuffleSeed])

  const categories = ['all', ...Array.from(new Set(allBooks.map(book => book.category)))]

  const topSellerIds = new Set(
    [...books]
      .filter(book => (book.sales ?? 0) > 0)
      .sort((a, b) => (b.sales ?? 0) - (a.sales ?? 0))
      .slice(0, 3)
      .map(book => book.id)
  )

  const filteredAndSortedBooks = allBooks
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory

      const matchesFree = sortBy !== 'free' || book.isFree

      const isPromo = book.originalPrice != null && book.originalPrice > book.price
      const matchesPromo = sortBy !== 'promo' || isPromo

      return matchesSearch && matchesCategory && matchesFree && matchesPromo
    })

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedBooks.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedBooks = filteredAndSortedBooks.slice((safePage - 1) * pageSize, safePage * pageSize)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    document.getElementById('books-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const clearFilters = () => {
    setSelectedCategory('all')
    setSortBy('default')
    setSearchTerm('')
    router.push('/dashboard')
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
      <main className="container mx-auto px-6 py-8 space-y-12">

        {/* Slider de imagens */}
        <ImageSlider
          images={sliderImages}
          autoPlay={true}
          interval={6000}
        />

        <section id="books-section" className="space-y-6 scroll-mt-24">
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

          {filteredAndSortedBooks.length === 0 && hasActiveFilters ? (
            <EmptyState onClearFilters={clearFilters} />
          ) : filteredAndSortedBooks.length === 0 ? (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <h3 className="text-xl font-semibold mb-3">Nenhum livro disponível</h3>
                <p className="text-muted-foreground mb-6">
                  No momento não há livros cadastrados no sistema.
                </p>
              </div>
            </div>
          ) : (
            <>
              <BooksGrid
                books={paginatedBooks}
                favoriteBooks={favoriteBooks}
                topSellerIds={topSellerIds}
                onBookClick={handleBookClick}
                onToggleFavorite={toggleFavorite}
                onAddToCart={handleAddToCart}
              />
              <BooksPagination
                page={safePage}
                pageSize={pageSize}
                totalItems={filteredAndSortedBooks.length}
                onPageChange={handlePageChange}
                onPageSizeChange={setPageSize}
              />
            </>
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

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Carregando...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
