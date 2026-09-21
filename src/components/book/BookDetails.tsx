import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Separator } from '@/components/ui/Separator'
import type { BookDetailsProps } from '@/types/book/book-detail.types'

export default function BookDetails({ book, isFreeBook = false }: Pick<BookDetailsProps, 'book' | 'isFreeBook'>) {

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === '') {
      return 'Data não disponível'
    }
    
    try {
      // Se a data já está no formato "2025-08-01", converter para Date
      const date = new Date(dateString)
      
      // Verificar se a data é válida
      if (isNaN(date.getTime())) {
        return 'Data inválida'
      }
      
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    } catch (error) {
      console.error('Erro ao formatar data:', error)
      return 'Data inválida'
    }
  }

  const isActuallyFree = isFreeBook || book.price === 0 || book.price === null || book.price === undefined

  // API é inconsistente sobre qual campo é o maior; usar min/max em vez de confiar no nome do campo
  const currentPrice = book.originalPrice ? Math.min(book.price, book.originalPrice) : book.price
  const strikePrice = book.originalPrice ? Math.max(book.price, book.originalPrice) : null
  const hasDiscount = !!strikePrice && strikePrice > currentPrice

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="flex justify-center">
        <div className="relative">
          <img
            src={book.cover}
            alt={book.title}
            className="w-80 h-auto object-cover rounded-lg shadow-lg"
          />
          {!isActuallyFree && hasDiscount && (
            <Badge className="absolute top-4 left-4 bg-red-600 hover:bg-red-700 text-white font-bold shadow-md shadow-red-900/50">
              -{Math.round(((strikePrice! - currentPrice) / strikePrice!) * 100)}% OFF
            </Badge>
          )}
          {isActuallyFree && (
            <Badge className="absolute top-4 left-4 bg-green-500 hover:bg-green-600 text-white">
              GRATUITO
            </Badge>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div>

          <h1 className="text-3xl font-bold mb-2">{book.title}</h1>
          <p className="text-xl text-muted-foreground mb-4">por {book.publisher}</p>

          {!isActuallyFree && (
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">R$ {currentPrice?.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-lg text-muted-foreground line-through">
                    R$ {strikePrice!.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          )}

          {isActuallyFree && (
            <div className="mb-6">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                📚 Disponível Gratuitamente
              </div>
            </div>
          )}

          <p className="text-muted-foreground leading-relaxed mb-6 whitespace-pre-line">
            {book.description}
          </p>
        </div>

        <Separator />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Detalhes do Produto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Faixa Etária:</span>
                <p className="text-muted-foreground">{book.readingAge}</p>
              </div>
              <div>
                <span className="font-medium">Páginas:</span>
                <p className="text-muted-foreground">{book.printLength}</p>
              </div>
              <div>
                <span className="font-medium">Idioma:</span>
                <p className="text-muted-foreground">{book.language}</p>
              </div>
              <div>
                <span className="font-medium">Editora:</span>
                <p className="text-muted-foreground">{book.publisher}</p>
              </div>
              <div>
                <span className="font-medium">Data de Publicação:</span>
                <p className="text-muted-foreground">{formatDate(book.publishedDate ?? '')}</p>
              </div>
              <div>
                <span className="font-medium">Vendas:</span>
                <p className="text-muted-foreground">{book.sales.toLocaleString()} cópias</p>
              </div>
              {isActuallyFree && (
                <div>
                  <span className="font-medium">Custo:</span>
                  <p className="text-green-600 font-medium">Gratuito</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
