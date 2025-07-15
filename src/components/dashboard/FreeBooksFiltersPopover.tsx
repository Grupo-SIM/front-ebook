import { Filter, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/Popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup'

interface FreeBooksFiltersPopoverProps {
  selectedCategory: string
  sortBy: string
  filterFormat: string
  categories: string[]
  hasActiveFilters: boolean
  onCategoryChange: (category: string) => void
  onSortChange: (sort: string) => void
  onFormatChange: (format: string) => void
  onClearFilters: () => void
}

export default function FreeBooksFiltersPopover({
  selectedCategory,
  sortBy,
  filterFormat,
  categories,
  hasActiveFilters,
  onCategoryChange,
  onSortChange,
  onFormatChange,
  onClearFilters
}: FreeBooksFiltersPopoverProps) {
  return (
    <div className="flex items-center gap-3">
      {hasActiveFilters && (
        <Button 
          variant="ghost" 
          onClick={onClearFilters}
          className="text-sm cursor-pointer"
        >
          Limpar filtros
        </Button>
      )}
      
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            className={`flex items-center gap-2 cursor-pointer ${hasActiveFilters ? 'border-primary' : ''}`}
          >
            <Filter className="h-4 w-4" />
            Filtros
            {hasActiveFilters && (
              <Badge variant="secondary" className="h-5 w-5 p-0 text-xs">
                !
              </Badge>
            )}
            <ChevronDown className="h-3 w-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Filtros</h4>
              <p className="text-sm text-muted-foreground">
                Refine sua busca usando os filtros abaixo
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Categoria</Label>
              <Select value={selectedCategory} onValueChange={onCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  {categories.slice(1).map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="format">Formato</Label>
              <Select value={filterFormat} onValueChange={onFormatChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um formato" />
                </SelectTrigger>
              </Select>
            </div>

            <div className="grid gap-3">
              <Label>Ordenar por</Label>
              <RadioGroup value={sortBy} onValueChange={onSortChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="default" id="default" />
                  <Label htmlFor="default" className="cursor-pointer">Padrão</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="rating" id="rating" />
                  <Label htmlFor="rating" className="cursor-pointer">Melhores avaliados</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="title" id="title" />
                  <Label htmlFor="title" className="cursor-pointer">Título A-Z</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="recent" id="recent" />
                  <Label htmlFor="recent" className="cursor-pointer">Mais recentes</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
