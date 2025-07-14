import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Separator } from '@/components/ui/Separator'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { BookDetailsProps } from '@/types/book/book-detail.types'

export default function BookDetails({ book }: Pick<BookDetailsProps, 'book'>) {
  const categoryStyle = getCategoryStyle(book.category)
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="flex justify-center lg:justify-start">
        <div className="relative">
          <img
            src={book.cover}
            alt={book.title}
            className="w-80 h-auto object-cover rounded-lg shadow-lg"
          />
          {book.originalPrice && (
            <Badge className="absolute top-4 left-4 bg-red-500 hover:bg-red-600 text-white">
              -{Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)}% OFF
            </Badge>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <div className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium mb-3 ${categoryStyle.bgColor} ${categoryStyle.textColor}`}>
            {book.category}
          </div>
          
          <h1 className="text-3xl font-bold mb-2">{book.title}</h1>
          <p className="text-xl text-muted-foreground mb-4">por {book.author}</p>
          
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold">R$ {book.price.toFixed(2)}</span>
              {book.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  R$ {book.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <p className="text-muted-foreground leading-relaxed mb-6">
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
                <span className="font-medium">Idade de Leitura:</span>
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
                <p className="text-muted-foreground">{formatDate(book.publicationDate)}</p>
              </div>
              <div>
                <span className="font-medium">ISBN:</span>
                <p className="text-muted-foreground">{book.isbn}</p>
              </div>
              <div>
                <span className="font-medium">Vendas:</span>
                <p className="text-muted-foreground">{book.sales.toLocaleString()} cópias</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
