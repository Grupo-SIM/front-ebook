import { Book, Filter } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import type { LibraryHeaderProps } from '@/types/library/library.types'

export default function LibraryHeader({
  totalBooks,
  sortBy,
  filterStatus,
  onSortChange,
  onFilterChange
}: LibraryHeaderProps) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <Book className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Minha Biblioteca</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              {totalBooks} livro{totalBooks !== 1 ? 's' : ''} na sua biblioteca
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          <Select value={filterStatus} onValueChange={onFilterChange}>
            <SelectTrigger className="w-full sm:w-40 cursor-pointer">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer">Todos</SelectItem>
              <SelectItem value="reading" className="cursor-pointer">Lendo</SelectItem>
              <SelectItem value="completed" className="cursor-pointer">Concluídos</SelectItem>
              <SelectItem value="not-started" className="cursor-pointer">Não iniciados</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-full sm:w-40 cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent" className="cursor-pointer">Mais recentes</SelectItem>
              <SelectItem value="title" className="cursor-pointer">Título A-Z</SelectItem>
              <SelectItem value="author" className="cursor-pointer">Autor A-Z</SelectItem>
              <SelectItem value="progress" className="cursor-pointer">Progresso</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
