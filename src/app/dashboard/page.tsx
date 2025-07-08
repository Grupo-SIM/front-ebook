"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/dashboard/Header'
import FiltersPopover from '@/components/dashboard/FiltersPopover'
import BooksGrid from '@/components/dashboard/BooksGrid'
import EmptyState from '@/components/dashboard/EmptyState'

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
    cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=450&fit=crop",
    description: "Uma exploração dos dois sistemas que dirigem a maneira como pensamos.",
    sales: 2700
  }
]

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState('')
  const [favoriteBooks, setFavoriteBooks] = useState<number[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('default')
  const router = useRouter()

  const handleBookClick = (bookId: number) => {
    router.push(`/book/${bookId}`)
  }

  const toggleFavorite = (bookId: number, event: React.MouseEvent) => {
    event.stopPropagation()
    setFavoriteBooks(prev => 
      prev.includes(bookId) 
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    )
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
      />

      <main className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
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
          />
        )}
      </main>
    </div>
  )
}
