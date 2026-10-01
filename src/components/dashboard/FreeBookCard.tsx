import { useState } from 'react'
import { Star, Heart, Download, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { FreeBook } from '@/types/free-books/free-books.types'
import { downloadBookFile } from '@/api/books/books-details'

interface FreeBookCardProps {
  book: FreeBook
  isFavorite: boolean
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
  onDownload: (bookId: number) => void
}

export default function FreeBookCard({
  book,
  isFavorite,
  onBookClick,
  onToggleFavorite,
}: FreeBookCardProps) {
  const categoryStyle = getCategoryStyle(book.category)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setFavoriteLoading(true)

    try {
      await onToggleFavorite(book.id, e)
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isDownloading) return
    setIsDownloading(true)
    setDownloadProgress(0)
    try {
      const { blob, fileName } = await downloadBookFile(book.id, setDownloadProgress)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${fileName || book.title || 'ebook'}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Erro ao baixar o PDF:', err)
    } finally {
      setIsDownloading(false)
      setDownloadProgress(0)
    }
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden p-0 border-0 w-full">
      <div className="relative">
        <div
          className="relative overflow-hidden cursor-pointer aspect-[3/4]"
          onClick={() => onBookClick(book.id)}
        >
          <img
            src={book.cover}
            alt={book.title}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

          <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-green-500 hover:bg-green-600 text-white border-0 z-10 text-xs">
            GRÁTIS
          </Badge>

          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <Button
              variant="ghost"
              size="icon"
              className={`h-6 w-6 sm:h-8 sm:w-8 cursor-pointer bg-white/90 hover:bg-white ${isFavorite
                ? 'text-red-500 hover:text-red-600'
                : 'text-gray-600 hover:text-red-500'
                }`}
              onClick={handleToggleFavorite}
              disabled={favoriteLoading}
              title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              {favoriteLoading ? (
                <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-current" />
              ) : (
                <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isFavorite ? 'fill-current' : ''}`} />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 sm:h-8 sm:w-8 cursor-pointer bg-white/90 hover:bg-white text-gray-600 hover:text-green-600"
              onClick={handleDownload}
              disabled={isDownloading}
              title={isDownloading ? `Baixando ${downloadProgress}%` : 'Download grátis'}
            >
              {isDownloading ? <span className="text-[10px] font-semibold">{downloadProgress}%</span> : <Download className="h-3 w-3 sm:h-4 sm:w-4" />}
            </Button>
          </div>
        </div>

        <div className="p-2 sm:p-4 space-y-2 sm:space-y-3">
          <div className="flex items-center justify-between">
            <div
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} border-0`}
            >
              {book.category}
            </div>
          </div>

          <div
            className="cursor-pointer"
            onClick={() => onBookClick(book.id)}
          >
            <h3 className="font-semibold text-xs sm:text-sm line-clamp-2 group-hover:text-primary transition-colors leading-tight mb-1">
              {book.title}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">
              {book.author}
            </p>
          </div>

          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{book.rating}</span>
            <span className="text-xs text-muted-foreground">
              ({book.reviews.toLocaleString()})
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onBookClick(book.id)}
              className="flex-1 mr-2 cursor-pointer h-8"
            >
              <FileText className="h-3 w-3 mr-1" />
              <span className="text-xs">Detalhes</span>
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={handleDownload}
              disabled={isDownloading}
              className="cursor-pointer h-8 px-3 bg-green-600 hover:bg-green-700"
            >
              {isDownloading ? <span className="text-xs font-semibold">{downloadProgress}%</span> : <Download className="h-3 w-3" />}
            </Button>

            {/* Botão de favorito para mobile */}
            <div className="sm:hidden ml-1">
              <Button
                variant="ghost"
                size="icon"
                className={`h-8 w-8 ${isFavorite
                  ? 'text-red-500 hover:text-red-600'
                  : 'text-gray-600 hover:text-red-500'
                  }`}
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
              >
                {favoriteLoading ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current" />
                ) : (
                  <Heart className={`h-3 w-3 ${isFavorite ? 'fill-current' : ''}`} />
                )}
              </Button>
            </div>
          </div>
          {isDownloading && (
            <div className="space-y-1" aria-live="polite">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Baixando e-book...</span>
                <span>{downloadProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-green-600 transition-[width] duration-200" style={{ width: `${Math.max(downloadProgress, 3)}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
