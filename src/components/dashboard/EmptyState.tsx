import { Button } from '@/components/ui/Button'
import type { EmptyStateProps } from '@/types/dashboard'

export default function EmptyState({ onClearFilters }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <div className="max-w-md mx-auto">
        <h3 className="text-xl font-semibold mb-3">Nenhum livro encontrado</h3>
        <p className="text-muted-foreground mb-6">
          Tente ajustar sua busca ou explorar outras categorias
        </p>
        <Button onClick={onClearFilters} size="lg">
          Limpar filtros
        </Button>
      </div>
    </div>
  )
}
