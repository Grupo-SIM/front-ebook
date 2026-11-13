/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useState, useEffect, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, BookX, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import LibraryHeader from '@/components/library/LibraryHeader'
import LibraryGrid from '@/components/library/LibraryGrid'
import type { LibraryItem } from '@/types/library/library.types'
import { getPurchasedBooks } from '@/api/library/get-purchased-books'
import { downloadBookFile } from '@/api/books/books-details'

const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function LibraryPage() {
  return (
    <Suspense fallback={null}>
      <LibraryContent />
    </Suspense>
  )
}

function LibraryContent() {
  const [books, setBooks] = useState<LibraryItem[]>([])
  // Filtros removidos
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalBooks, setTotalBooks] = useState(0)
  const router = useRouter()
  const search = useSearchParams().get('search')?.trim() ?? ''

  useEffect(() => {
    loadLibrary()
  }, [])

  const loadLibrary = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getPurchasedBooks({
        page: 1,
        limit: 50
      })
      const mappedBooks: LibraryItem[] = response.data.map(bookData => ({
        book: {
          id: bookData.id,
          title: bookData.title,
          author: bookData.author,
          price: bookData.price,
          originalPrice: bookData.originalPrice,
          rating: bookData.rating,
          reviews: bookData.reviewCount,
          category: bookData.categoryName,
          cover: bookData.cover,
          description: bookData.description,
          sales: bookData.sales,
          purchaseDate: new Date(bookData.createdAt),
          downloadUrl: `/api/books/${bookData.id}/download`,
          type: bookData.type,
        },
        purchasedAt: new Date(bookData.createdAt)
      }))
      setBooks(mappedBooks)
      setTotalBooks(response.total)
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar biblioteca')
      console.error('Erro ao carregar biblioteca:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBookClick = (bookId: number) => {
    const item = books.find(({ book }) => book.id === bookId)
    router.push(item?.book.type === 'COMBO' ? `/book/${bookId}` : `/reader/${bookId}`)
  }

  const handleDownload = async (bookId: number) => {
    try {
      const { blob, fileName } = await downloadBookFile(bookId)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${fileName || `ebook-${bookId}`}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError('Erro ao baixar o livro')
      console.error('Erro ao baixar o livro:', err)
    }
  }

  const filteredAndSortedBooks = useMemo(() => {
    if (!search) return books
    const term = normalize(search)
    return books.filter(({ book }) =>
      [book.title, book.author, book.category]
        .some(field => field && normalize(String(field)).includes(term))
    )
  }, [books, search])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando sua biblioteca...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Erro ao carregar biblioteca</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-x-2">
            <Button onClick={loadLibrary}>
              Tentar Novamente
            </Button>
            <Button variant="outline" onClick={() => router.back()}>
              Voltar
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">

        <div className="mt-6 sm:mt-8">
          {filteredAndSortedBooks.length === 0 ? (
            <Card>
              <CardContent className="py-12 sm:py-16">
                <div className="text-center max-w-md mx-auto px-4">
                  <BookX className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-lg sm:text-xl font-semibold mb-2">
                    {totalBooks === 0
                      ? "Sua biblioteca está vazia"
                      : "Nenhum livro encontrado"
                    }
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground mb-6">
                    {totalBooks === 0
                      ? "Comece a comprar livros para vê-los aqui"
                      : `Nenhum livro da sua biblioteca corresponde a "${search}"`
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
