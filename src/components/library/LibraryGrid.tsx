import LibraryCard from './LibraryCard'
import type { LibraryGridProps } from '@/types/library/library.types'

export default function LibraryGrid({
  books,
  onBookClick,
  onDownload
}: LibraryGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {books.map((item) => (
        <LibraryCard
          key={item.book.id}
          item={item}
          onBookClick={onBookClick}
          onDownload={onDownload}
        />
      ))}
    </div>
  )
}
