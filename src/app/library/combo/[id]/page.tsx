/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, BookX, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import LibraryGrid from '@/components/library/LibraryGrid'
import type { LibraryItem } from '@/types/library/library.types'
import { getPurchasedCombo, type PurchasedComboDTO } from '@/api/library/get-purchased-combo'
import { downloadAllBookFiles } from '@/api/books/books-details'

interface ComboLibraryPageProps {
  params: Promise<{ id: string }>
}

export default function ComboLibraryPage({ params }: ComboLibraryPageProps) {
  const { id } = use(params)
  const router = useRouter()
  const [data, setData] = useState<PurchasedComboDTO | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setIsLoading(true)
    setError(null)
    try {
      setData(await getPurchasedCombo(id))
    } catch (err: any) {
      setError(err?.message || 'Erro ao carregar o combo')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleBookClick = (bookId: number) => router.push(`/reader/${bookId}`)

  const handleDownload = async (bookId: number) => {
    try {
      await downloadAllBookFiles(bookId, `ebook-${bookId}`)
    } catch (err) {
      setError('Erro ao baixar o livro')
      console.error('Erro ao baixar o livro:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando seu combo...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Erro ao carregar o combo</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-x-2">
            <Button onClick={load}>Tentar Novamente</Button>
            <Button variant="outline" onClick={() => router.push('/library')}>Voltar</Button>
          </div>
        </div>
      </div>
    )
  }

  const purchasedAt = new Date(data.combo.purchasedAt)
  const items: LibraryItem[] = data.items.map(item => ({
    book: {
      id: item.id,
      title: item.title,
      author: item.author,
      publisher: item.publisher,
      price: item.price,
      originalPrice: item.originalPrice ?? null,
      rating: item.rating,
      reviews: item.reviewCount,
      category: item.categoryName,
      cover: item.cover,
      description: item.description,
      sales: 0,
      purchaseDate: purchasedAt,
      downloadUrl: `/api/books/${item.id}/download`,
      type: item.type,
    },
    purchasedAt,
  }))

  // Os arquivos do próprio combo aparecem como um item a mais, com Ler/Baixar.
  const hasOwnFiles = Boolean(data.combo.hasMainFile || data.combo.files?.length)
  const ownFilesItem: LibraryItem | null = hasOwnFiles ? {
    book: {
      id: data.combo.id,
      title: data.combo.title,
      author: data.combo.author ?? '',
      price: 0,
      originalPrice: null,
      rating: 0,
      reviews: 0,
      category: '',
      cover: data.combo.cover,
      description: data.combo.description,
      sales: 0,
      purchaseDate: purchasedAt,
      downloadUrl: `/api/books/${data.combo.id}/download`,
    },
    purchasedAt,
  } : null
  const ownFilesCount = (data.combo.hasMainFile ? 1 : 0) + (data.combo.files?.length ?? 0)

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/library')}
            className="cursor-pointer"
            aria-label="Voltar para a biblioteca"
            title="Voltar para a biblioteca"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold truncate">{data.combo.title}</h1>
            <p className="text-sm text-muted-foreground">
              Combo
              {items.length > 0 && ` · ${items.length} ${items.length === 1 ? 'ebook' : 'ebooks'}`}
              {ownFilesCount > 0 && ` · ${ownFilesCount} ${ownFilesCount === 1 ? 'arquivo' : 'arquivos'}`}
            </p>
          </div>
        </div>

        {ownFilesItem && (
          <div className="mt-6 sm:mt-8 space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Arquivos do combo</h2>
            <LibraryGrid books={[ownFilesItem]} onBookClick={handleBookClick} onDownload={handleDownload} />
          </div>
        )}

        <div className="mt-6 sm:mt-8 space-y-3">
          {ownFilesItem && items.length > 0 && (
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Ebooks do combo</h2>
          )}
          {items.length === 0 && ownFilesItem ? null : items.length === 0 ? (
            <Card>
              <CardContent className="py-12 sm:py-16">
                <div className="text-center max-w-md mx-auto px-4">
                  <BookX className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-lg sm:text-xl font-semibold mb-2">Este combo não tem ebooks</h2>
                </div>
              </CardContent>
            </Card>
          ) : (
            <LibraryGrid books={items} onBookClick={handleBookClick} onDownload={handleDownload} />
          )}
        </div>
      </div>
    </div>
  )
}
