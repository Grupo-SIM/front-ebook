'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, BookX } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import LibraryHeader from '@/components/library/LibraryHeader'
import LibraryGrid from '@/components/library/LibraryGrid'
import type { LibraryItem } from '@/types/library/library.types'

export default function LibraryPage() {
  const [books, setBooks] = useState<LibraryItem[]>([])
  const [sortBy, setSortBy] = useState('recent')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadLibrary = async () => {
      setIsLoading(true)
      
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockPurchasedBooks: LibraryItem[] = [
          {
            book: {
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
              sales: 2500,
              purchaseDate: new Date(Date.now() - 86400000 * 7),
              downloadUrl: "#",
            },
            purchasedAt: new Date(Date.now() - 86400000 * 7)
          },
          {
            book: {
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
              sales: 3200,
              purchaseDate: new Date(Date.now() - 86400000 * 14),
              downloadUrl: "#",
            },
            purchasedAt: new Date(Date.now() - 86400000 * 14)
          }
        ]

        setBooks(mockPurchasedBooks)
      } catch (error) {
        console.error('Erro ao carregar biblioteca:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadLibrary()
  }, [])

  const handleBookClick = (bookId: number) => {
    router.push(`/reader/${bookId}`)
  }

  const handleDownload = (bookId: number) => {
    const book = books.find(item => item.book.id === bookId)
    if (book) {
      console.log('Baixando livro:', book.book.title)
      window.open(book.book.downloadUrl, '_blank')
    }
  }

  const filteredAndSortedBooks = books
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.book.title.localeCompare(b.book.title)
        case 'author':
          return a.book.author.localeCompare(b.book.author)
        case 'recent':
        default:
          return b.purchasedAt.getTime() - a.purchasedAt.getTime()
      }
    })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="mb-4 sm:mb-8">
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

        <LibraryHeader
          totalBooks={books.length}
          sortBy={sortBy}
          filterStatus={filterStatus}
          onSortChange={setSortBy}
          onFilterChange={setFilterStatus}
        />

        <div className="mt-6 sm:mt-8">
          {filteredAndSortedBooks.length === 0 ? (
            <Card>
              <CardContent className="py-12 sm:py-16">
                <div className="text-center max-w-md mx-auto px-4">
                  <BookX className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-lg sm:text-xl font-semibold mb-2">
                    {books.length === 0 
                      ? "Sua biblioteca está vazia" 
                      : "Nenhum livro encontrado"
                    }
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground mb-6">
                    {books.length === 0 
                      ? "Comece a comprar livros para vê-los aqui"
                      : "Tente ajustar os filtros para encontrar seus livros"
                    }
                  </p>
                  <Button onClick={() => router.push('/dashboard')} className="cursor-pointer">
                    Explorar Livros
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <LibraryGrid
              books={filteredAndSortedBooks}
              onBookClick={handleBookClick}
              onDownload={handleDownload}
            />
          )}
        </div>
      </div>
    </div>
  )
}
