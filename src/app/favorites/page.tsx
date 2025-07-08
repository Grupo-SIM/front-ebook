"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import FavoritesHeader from '@/components/favorites/FavoritesHeader'
import FavoritesGrid from '@/components/favorites/FavoritesGrid'
import type { FavoritePageItem } from '@/types/favorites'
import type { Book } from '@/types/dashboard/book.types'

const mockFavoriteBooks: Book[] = [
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

export default function FavoritesPage() {
  const [items, setItems] = useState<FavoritePageItem[]>([])
  const [sortBy, setSortBy] = useState<string>('recent')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const router = useRouter()

  useEffect(() => {
    const favoriteItems = mockFavoriteBooks.map((book, index) => ({
      book,
      addedAt: new Date(Date.now() - (index * 24 * 60 * 60 * 1000))
    }))
    setItems(favoriteItems)
  }, [])

  const handleBookClick = (bookId: number) => {
    router.push(`/book/${bookId}`)
  }

  const handleRemoveFavorite = (bookId: number) => {
    setItems(prev => prev.filter(item => item.book.id !== bookId))
  }

  const handleAddToCart = (bookId: number) => {
    console.log('Adicionado ao carrinho:', bookId)
  }

  const handleClearAll = () => {
    setItems([])
  }

  const categories = Array.from(new Set(items.map(item => item.book.category)))

  const filteredAndSortedItems = items
    .filter(item => {
      if (filterCategory === 'all') return true
      return item.book.category === filterCategory
    })
    .sort((a, b) => {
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
          return b.addedAt.getTime() - a.addedAt.getTime()
      }
    })

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">

        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>

        <FavoritesHeader
          totalItems={items.length}
          sortBy={sortBy}
          filterCategory={filterCategory}
          categories={categories}
          onSortChange={setSortBy}
          onFilterChange={setFilterCategory}
          onClearAll={handleClearAll}
        />

        <div className="mt-8">
          {filteredAndSortedItems.length === 0 ? (
            <Card>
              <CardContent className="py-16">
                <div className="text-center max-w-md mx-auto">
                  <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-xl font-semibold mb-2">
                    {items.length === 0 
                      ? "Nenhum favorito ainda" 
                      : "Nenhum resultado encontrado"
                    }
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    {items.length === 0 
                      ? "Comece a favoritar livros para vê-los aqui"
                      : "Tente ajustar os filtros para encontrar seus favoritos"
                    }
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={() => router.push('/dashboard')}>
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Explorar Livros
                    </Button>
                    {items.length > 0 && (
                      <Button 
                        variant="outline"
                        onClick={() => {
                          setFilterCategory('all')
                          setSortBy('recent')
                        }}
                      >
                        Limpar Filtros
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <FavoritesGrid
              items={filteredAndSortedItems}
              onBookClick={handleBookClick}
              onRemoveFavorite={handleRemoveFavorite}
              onAddToCart={handleAddToCart}
            />
          )}
        </div>
      </div>
    </div>
  )
}
