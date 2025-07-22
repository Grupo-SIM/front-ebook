/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import BookDetails from '@/components/book/BookDetails'
import BookRating from '@/components/book/BookRating'
import BookComments from '@/components/book/BookComments'
import BookActions from '@/components/book/BookActions'
import type { BookDetail, RatingDistribution } from '@/types/book/book-detail.types'
import type { Comment } from '@/types/book/comments.types'
import { getBookComments } from '@/api/books/book-comments'
import { getFavorites } from '@/api/favorites/get-favorites'
import { getCartItems } from '@/api/cart/get-cart'
import { removeFromCart } from '@/api/cart/remove-from-cart'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { getBookDetail } from '@/api/books/books-details'
import { addToCart } from '@/api/books/cart-books'


interface BookPageProps {
  params: Promise<{ id: string }>
}

export default function BookPage({ params }: BookPageProps) {
  const resolvedParams = use(params)
  const bookId = resolvedParams.id

  const [book, setBook] = useState<BookDetail | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isInCart, setIsInCart] = useState(false)
  const [cartItemId, setCartItemId] = useState<number | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string>('user-1')
  const router = useRouter()

  // Verificar se é livro gratuito
  const isFreeBook = book ? (book.price === 0 || book.price === null) : false

  useEffect(() => {
    const loadBookData = async () => {
      setIsLoading(true)
      try {
        const bookData = await getBookDetail(bookId)
        setBook(bookData)

        const commentsData = await getBookComments(bookId)
        setComments(commentsData.comments)
        setRatingDistribution(commentsData.ratingDistribution)

        const favoritesData = await getFavorites({})
        setIsFavorite(favoritesData.items.some(fav => fav.bookId === bookData.id))

        // Para livros gratuitos, não verificar o carrinho
        if (bookData.price > 0) {
          const cartItems = await getCartItems()
          const cartItem = cartItems.find((item: { bookId: number }) => item.bookId === bookData.id)
          setIsInCart(!!cartItem)
          if (cartItem) {
            setCartItemId(cartItem.id)
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados do livro:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadBookData()
  }, [bookId])

  const handleToggleFavorite = async (bookId: number) => {
    try {
      if (isFavorite) {
        await removeFromFavorites({ bookId })
        setIsFavorite(false)
      } else {
        await addToFavorites({ bookId })
        setIsFavorite(true)
      }
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
    }
  }

  const handleAddToCart = async (bookId: number) => {
    try {
      if (isFreeBook) {
        // Para livros gratuitos, não adicionar ao carrinho
        console.log('Livro gratuito - não adicionar ao carrinho')
        return
      }
      
      const cartItem = await addToCart({ bookId, quantity: 1 })
      setIsInCart(true)
      setCartItemId(cartItem.id)
    } catch (error) {
      console.error('Erro ao adicionar ao carrinho:', error)
    }
  }

  const handleRemoveFromCart = async (bookId: number) => {
    try {
      if (cartItemId) {
        await removeFromCart(cartItemId)
        setIsInCart(false)
        setCartItemId(null)
      }
    } catch (error) {
      console.error('Erro ao remover do carrinho:', error)
    }
  }

  const handlePurchase = (bookId: number) => {
    if (isFreeBook) {
      // Para livros gratuitos, iniciar download
      handleDownload(bookId)
    } else {
      // Para livros pagos, ir para checkout
      console.log('Purchase:', bookId)
      router.push(`/checkout/payment?item=${bookId}&quantity=1`)
    }
  }

  const handleDownload = (bookId: number) => {
    console.log('Baixando livro gratuito:', bookId)
    // Implementar lógica de download
    // Exemplo: window.open(`/api/books/${bookId}/download`)
    
    // Mostrar notificação de sucesso
    alert('Download iniciado!')
  }

  const handleEditComment = async (commentId: string, newText: string, newRating: number) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('Editando comentário:', commentId, newText, newRating)
    } catch (error) {
      console.error('Erro ao editar comentário:', error)
      throw error
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('Excluindo comentário:', commentId)
    } catch (error) {
      console.error('Erro ao excluir comentário:', error)
      throw error
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Livro não encontrado</h1>
          <p className="text-muted-foreground mb-4">O livro que você está procurando não existe.</p>
          <Button onClick={() => router.back()}>
            Voltar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <div className="xl:col-span-3 space-y-8">
            <BookDetails book={book} isFreeBook={isFreeBook} />

            <BookRating
              rating={book.rating}
              reviews={book.reviews}
              ratingDistribution={ratingDistribution}
            />

            <BookComments
              bookId={book.id}
              initialComments={comments}
              totalCount={book.reviews}
              nextPageToken="mock-next-token"
              currentUserId={currentUserId}
              onEditComment={handleEditComment}
              onDeleteComment={handleDeleteComment}
            />
          </div>

          <div className="xl:col-span-1">
            <BookActions
              bookId={book.id}
              price={book.price}
              originalPrice={book.originalPrice}
              isFavorite={isFavorite}
              isInCart={isInCart}
              isFreeBook={isFreeBook}
              onToggleFavorite={handleToggleFavorite}
              onAddToCart={handleAddToCart}
              onRemoveFromCart={handleRemoveFromCart}
              onPurchase={handlePurchase}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
