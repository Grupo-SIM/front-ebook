import { useState } from 'react'
import { Gift, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import FreeBooksGrid from './FreeBooksGrid'
import FreeBooksFiltersPopover from './FreeBooksFiltersPopover'
import type { FreeBook } from '@/types/free-books/free-books.types'

interface FreeBooksSectionProps {
  books: FreeBook[]
  favoriteBooks: number[]
  onBookClick: (bookId: number) => void
  onToggleFavorite: (bookId: number, event: React.MouseEvent) => void
  onDownload: (bookId: number) => void
  onViewAll: () => void
}

export default function FreeBooksSection({
  books,
  favoriteBooks,
  onBookClick,
  onToggleFavorite,
  onDownload,
}: FreeBooksSectionProps) {
  const [visibleCount, setVisibleCount] = useState(6)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('default')
  const [filterFormat, setFilterFormat] = useState<string>('all')

  if (books.length === 0) {
    return null
  }

  const categories = ['all', ...Array.from(new Set(books.map(book => book.category)))]

  const filteredAndSortedBooks = books
    .filter(book => {
      const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory

      return matchesCategory
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'rating':
          return b.rating - a.rating
        case 'downloads':
          return b.downloadCount - a.downloadCount
        case 'recent':
          return b.id - a.id
        default:
          return 0
      }
    })

  const displayBooks = filteredAndSortedBooks.slice(0, visibleCount)
  const hasActiveFilters = selectedCategory !== 'all' || sortBy !== 'default' || filterFormat !== 'all'
  
  const isExpanded = visibleCount > 6
  const hasMoreToShow = visibleCount < filteredAndSortedBooks.length
  const showButton = (hasMoreToShow || isExpanded) && filteredAndSortedBooks.length > 6

  const handleClearFilters = () => {
    setSelectedCategory('all')
    setSortBy('default')
    setFilterFormat('all')
    setVisibleCount(6)
  }

  const handleShowMore = () => {
    setVisibleCount(prev => Math.min(prev + 6, filteredAndSortedBooks.length))
  }

  const handleShowLess = () => {
    setVisibleCount(6)
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Gift className="h-8 w-8 text-green-600" />
          <div>
            <h2 className="text-2xl font-bold mb-1">Livros Gratuitos</h2>
            <p className="text-sm text-muted-foreground">
              {filteredAndSortedBooks.length} livro{filteredAndSortedBooks.length !== 1 ? 's' : ''} gratuito{filteredAndSortedBooks.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <FreeBooksFiltersPopover
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          filterFormat={filterFormat}
          categories={categories}
          hasActiveFilters={hasActiveFilters}
          onCategoryChange={setSelectedCategory}
          onSortChange={setSortBy}
          onFormatChange={setFilterFormat}
          onClearFilters={handleClearFilters}
        />
      </div>

      <div className="space-y-4">
        {displayBooks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Nenhum livro gratuito encontrado com os filtros aplicados
            </p>
            <Button
              variant="outline"
              onClick={handleClearFilters}
              className="cursor-pointer"
            >
              Limpar Filtros
            </Button>
          </div>
        ) : (
          <>
            <FreeBooksGrid
              books={displayBooks}
              favoriteBooks={favoriteBooks}
              onBookClick={onBookClick}
              onToggleFavorite={onToggleFavorite}
              onDownload={onDownload}
            />

            <div className="flex items-center justify-center gap-4 pt-4">
              {showButton && (
                <Button
                  variant="outline"
                  onClick={hasMoreToShow ? handleShowMore : handleShowLess}
                  className="cursor-pointer"
                >
                  {hasMoreToShow ? (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Mostrar mais
                    </>
                  ) : (
                    <>
                      <Minus className="h-4 w-4 mr-2" />
                      Mostrar menos
                    </>
                  )}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
