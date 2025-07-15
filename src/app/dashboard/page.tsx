"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/dashboard/Header'
import BooksGrid from '@/components/dashboard/BooksGrid'
import EmptyState from '@/components/dashboard/EmptyState'
import FreeBooksSection from '@/components/dashboard/FreeBooksSection'
import type { CartItem } from '@/types/cart'
import type { Notification } from '@/types/notifications'
import FiltersPopover from '@/components/dashboard/FiltersPopover'
import type { FreeBook } from '@/types/free-books/free-books.types'

const ebooks = [
  {
    id: 1,
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    price: 29.99,
    originalPrice: 39.99,
    rating: 4.8,
    reviews: 1234,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=450&fit=crop",
    description: "Guia completo para escrever código limpo e manutenível.",
    sales: 2500
  },
  {
    id: 2,
    title: "Design Patterns: Elements of Reusable Object-Oriented Software",
    author: "Gang of Four",
    price: 34.99,
    originalPrice: null,
    rating: 4.7,
    reviews: 892,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&h=450&fit=crop",
    description: "Padrões de design essenciais para desenvolvimento de software.",
    sales: 1800
  },
  {
    id: 3,
    title: "The Psychology of Money",
    author: "Morgan Housel",
    price: 19.99,
    originalPrice: 24.99,
    rating: 4.9,
    reviews: 2156,
    category: "Finanças",
    cover: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=450&fit=crop",
    description: "Lições atemporais sobre riqueza, ganância e felicidade.",
    sales: 3200
  },
  {
    id: 4,
    title: "Atomic Habits",
    author: "James Clear",
    price: 22.99,
    originalPrice: 27.99,
    rating: 4.8,
    reviews: 3421,
    category: "Autoajuda",
    cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop",
    description: "Uma maneira fácil e comprovada de criar bons hábitos e quebrar os maus.",
    sales: 4100
  },
  {
    id: 5,
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    price: 26.99,
    originalPrice: null,
    rating: 4.6,
    reviews: 1876,
    category: "História",
    cover: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop",
    description: "Uma exploração fascinante da história da humanidade.",
    sales: 2800
  },
  {
    id: 6,
    title: "The Lean Startup",
    author: "Eric Ries",
    price: 24.99,
    originalPrice: 29.99,
    rating: 4.5,
    reviews: 1543,
    category: "Negócios",
    cover: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=300&h=450&fit=crop",
    description: "Como os empreendedores de hoje usam a inovação contínua.",
    sales: 1950
  },
  {
    id: 7,
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    price: 18.99,
    originalPrice: 23.99,
    rating: 4.4,
    reviews: 987,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1516382799247-87df95d790b7?w=300&h=450&fit=crop",
    description: "Uma introdução moderna à programação JavaScript.",
    sales: 1200
  },
  {
    id: 8,
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    price: 28.99,
    originalPrice: 32.99,
    rating: 4.7,
    reviews: 2234,
    category: "Psicologia",
    cover: "https://images.unsplash.com/photo-1516382799247-87df95d790b7?w=300&h=450&fit=crop",
    description: "Uma exploração dos dois sistemas que dirigem a maneira como pensamos.",
    sales: 2700
  }
]

const freeBooks: FreeBook[] = [
  {
    id: 101,
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    price: 0,
    originalPrice: null,
    rating: 4.5,
    reviews: 892,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1516382799247-87df95d790b7?w=300&h=450&fit=crop",
    description: "Um guia prático sobre JavaScript focando nas melhores práticas.",
    sales: 0,
    isFree: true,
    downloadCount: 15420,
    fileSize: "2.5 MB",
  },
  {
    id: 102,
    title: "Git Pro",
    author: "Scott Chacon",
    price: 0,
    originalPrice: null,
    rating: 4.7,
    reviews: 1234,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=300&h=450&fit=crop",
    description: "Tudo sobre Git, desde conceitos básicos até técnicas avançadas.",
    sales: 0,
    isFree: true,
    downloadCount: 23560,
    fileSize: "4.1 MB",
  },
  {
    id: 103,
    title: "Filosofia para Iniciantes",
    author: "Richard Osborne",
    price: 0,
    originalPrice: null,
    rating: 4.3,
    reviews: 567,
    category: "Filosofia",
    cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop",
    description: "Uma introdução acessível aos grandes pensadores e conceitos filosóficos.",
    sales: 0,
    isFree: true,
    downloadCount: 8930,
    fileSize: "1.8 MB",
  },
  {
    id: 104,
    title: "História do Brasil",
    author: "Boris Fausto",
    price: 0,
    originalPrice: null,
    rating: 4.6,
    reviews: 1876,
    category: "História",
    cover: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop",
    description: "Uma análise completa da história brasileira desde a colonização.",
    sales: 0,
    isFree: true,
    downloadCount: 31250,
    fileSize: "6.2 MB",
  },
  {
    id: 105,
    title: "Matemática Básica",
    author: "Gelson Iezzi",
    price: 0,
    originalPrice: null,
    rating: 4.2,
    reviews: 743,
    category: "Educação",
    cover: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300&h=450&fit=crop",
    description: "Fundamentos da matemática explicados de forma clara e didática.",
    sales: 0,
    isFree: true,
    downloadCount: 12780,
    fileSize: "3.4 MB",
  },
  {
    id: 106,
    title: "Python para Todos",
    author: "Charles Severance",
    price: 0,
    originalPrice: null,
    rating: 4.8,
    reviews: 2156,
    category: "Programação",
    cover: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=300&h=450&fit=crop",
    description: "Aprenda Python do zero com exemplos práticos e exercícios.",
    sales: 0,
    isFree: true,
    downloadCount: 45320,
    fileSize: "5.7 MB",
  },
  {
    id: 107,
    title: "Design Thinking",
    author: "Tim Brown",
    price: 0,
    originalPrice: null,
    rating: 4.4,
    reviews: 892,
    category: "Design",
    cover: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=300&h=450&fit=crop",
    description: "Metodologia para resolver problemas complexos de forma criativa.",
    sales: 0,
    isFree: true,
    downloadCount: 18760,
    fileSize: "2.9 MB",
  },
  {
    id: 108,
    title: "Economia Básica",
    author: "Thomas Sowell",
    price: 0,
    originalPrice: null,
    rating: 4.5,
    reviews: 1234,
    category: "Economia",
    cover: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=450&fit=crop",
    description: "Princípios fundamentais da economia explicados de forma simples.",
    sales: 0,
    isFree: true,
    downloadCount: 22140,
    fileSize: "4.3 MB",
  }
]

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState('')
  const [favoriteBooks, setFavoriteBooks] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('default')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Bem-vindo ao BookStore!',
      message: 'Descubra milhares de ebooks incríveis em nossa plataforma.',
      type: 'info',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30)
    },
    {
      id: '2',
      title: 'Livro favoritado disponível',
      message: 'O livro "Clean Code" que você favoritou está com desconto!',
      type: 'success',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2)
    },
    {
      id: '3',
      title: 'Carrinho salvo',
      message: 'Seus itens no carrinho foram salvos automaticamente.',
      type: 'info',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24)
    }
  ])
  const router = useRouter()

  const handleBookClick = (bookId: number) => {
    router.push(`/book/${bookId}`)
  }

  const handleFreeBookDownload = (bookId: number) => {
    const book = freeBooks.find(b => b.id === bookId)
    if (book) {
      console.log('Baixando livro gratuito:', book.title)

      const link = document.createElement('a')
      link.href = '#'
      link.click()

      const newNotification: Notification = {
        id: Date.now().toString(),
        title: 'Download iniciado!',
        message: `O download de "${book.title}" foi iniciado.`,
        type: 'success',
        read: false,
        createdAt: new Date()
      }
      setNotifications(prev => [newNotification, ...prev])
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

  const addToCart = (bookId: number) => {
    const book = ebooks.find(b => b.id === bookId)
    if (!book) return

    setCartItems(prev => {
      const existingItem = prev.find(item => item.book.id === bookId)
      if (existingItem) {
        return prev.map(item =>
          item.book.id === bookId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        return [...prev, { book, quantity: 1, addedAt: new Date() }]
      }
    })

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

  const removeFromCart = (bookId: number) => {
    setCartItems(prev => prev.filter(item => item.book.id !== bookId))
  }

  const updateCartQuantity = (bookId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId)
      return
    }
    
    setCartItems(prev =>
      prev.map(item =>
        item.book.id === bookId
          ? { ...item, quantity }
          : item
      )
    )
  }

  const clearCart = () => {
    setCartItems([])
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

  const categories = ['all', ...Array.from(new Set(ebooks.map(book => book.category)))]

  const filteredAndSortedBooks = ebooks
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
          return b.sales - a.sales
        case 'toprated':
          return b.rating - a.rating
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        default:
          return 0
      }
    })

  const filteredFreeBooks = freeBooks
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesSearch
    })
    .sort((a, b) => b.downloadCount - a.downloadCount)

  const clearFilters = () => {
    setSelectedCategory('all')
    setSortBy('default')
    setSearchTerm('')
  }

  const hasActiveFilters = selectedCategory !== 'all' || sortBy !== 'default'

  return (
    <div className="min-h-screen bg-background">
      <Header 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        favoriteBooks={favoriteBooks}
        cartItems={cartItems}
        notifications={notifications}
        books={ebooks}
        onBookClick={handleBookClick}
        onRemoveFavorite={removeFavorite}
        onRemoveFromCart={removeFromCart}
        onUpdateCartQuantity={updateCartQuantity}
        onClearCart={clearCart}
        onMarkNotificationAsRead={markNotificationAsRead}
        onMarkAllNotificationsAsRead={markAllNotificationsAsRead}
        onClearAllNotifications={clearAllNotifications}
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
              onAddToCart={addToCart}
            />
          )}
        </section>
      </main>
    </div>
  )
}
