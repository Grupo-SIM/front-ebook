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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Book className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Minha Biblioteca</h1>
            <p className="text-muted-foreground">
              {totalBooks} livro{totalBooks !== 1 ? 's' : ''} na sua biblioteca
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Select value={filterStatus} onValueChange={onFilterChange}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="reading">Lendo</SelectItem>
              <SelectItem value="completed">Concluídos</SelectItem>
              <SelectItem value="not-started">Não iniciados</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Mais recentes</SelectItem>
              <SelectItem value="title">Título A-Z</SelectItem>
              <SelectItem value="author">Autor A-Z</SelectItem>
              <SelectItem value="progress">Progresso</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
