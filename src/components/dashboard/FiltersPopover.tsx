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
import type { FiltersPopoverProps } from '@/types/dashboard'

export default function FiltersPopover({
  selectedCategory,
  sortBy,
  categories,
  hasActiveFilters,
  onCategoryChange,
  onSortChange,
  onClearFilters
}: FiltersPopoverProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={onClearFilters}
          className="text-sm cursor-pointer order-2 sm:order-1"
        >
          Limpar filtros
        </Button>
      )}

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`flex items-center gap-2 cursor-pointer order-1 sm:order-2 ${hasActiveFilters ? 'border-primary' : ''}`}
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

            <div className="grid gap-3">
              <Label>Ordenar por</Label>
              <RadioGroup value={sortBy} onValueChange={onSortChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="promo" id="promo" />
                  <Label htmlFor="promo" className="cursor-pointer">Em promoção</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="default" id="default" />
                  <Label htmlFor="default" className="cursor-pointer">Padrão</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bestsellers" id="bestsellers" />
                  <Label htmlFor="bestsellers" className="cursor-pointer">Mais vendidos</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="toprated" id="toprated" />
                  <Label htmlFor="toprated" className="cursor-pointer">Melhores avaliados</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="price-low" id="price-low" />
                  <Label htmlFor="price-low" className="cursor-pointer">Menor preço</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="price-high" id="price-high" />
                  <Label htmlFor="price-high" className="cursor-pointer">Maior preço</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="free" id="free" />
                  <Label htmlFor="free" className="cursor-pointer">Gratuitos</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
