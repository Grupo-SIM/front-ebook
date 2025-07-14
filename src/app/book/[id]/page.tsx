/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import BookDetails from '@/components/book/BookDetails'
import BookRating from '@/components/book/BookRating'
import BookComments from '@/components/book/BookComments'
import BookActions from '@/components/book/BookActions'
import type { BookDetail, RatingDistribution } from '@/types/book/book-detail.types'
import type { Comment } from '@/types/book/comments.types'

interface BookPageProps {
  params: {
    id: string
  }
}

export default function BookPage({ params }: BookPageProps) {
  const [book, setBook] = useState<BookDetail | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isInCart, setIsInCart] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string>('user-1')
  const router = useRouter()

  useEffect(() => {
    const loadBookData = async () => {
      setIsLoading(true)
      
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockBook: BookDetail = {
          id: parseInt(params.id),
          title: "Clean Code: A Handbook of Agile Software Craftsmanship",
          author: "Robert C. Martin",
          price: 29.99,
          originalPrice: 39.99,
          rating: 4.8,
          reviews: 1234,
          category: "Programação",
          cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&h=900&fit=crop",
          description: "Este livro é um guia completo para escrever código limpo, manutenível e eficiente. Robert C. Martin compartilha anos de experiência em desenvolvimento de software, apresentando princípios fundamentais e técnicas práticas que todo programador deveria conhecer. Aprenda a transformar código confuso em código claro, a criar funções e classes bem estruturadas, e a aplicar as melhores práticas de desenvolvimento ágil.",
          sales: 2500,
          readingAge: "18+ anos",
          printLength: 464,
          language: "Português",
          publisher: "Pearson Education",
          publicationDate: "2008-08-01",
          isbn: "978-0132350884"
        }

        const mockComments: Comment[] = [
          {
            id: 'comment-1',
            userId: 'user-1',
            userAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
            userName: 'Ana Carolina',
            rating: 5,
            comment: 'Livro excepcional! Mudou completamente minha forma de programar. As técnicas apresentadas são práticas e aplicáveis no dia a dia.',
            createdAt: new Date(Date.now() - 86400000),
            helpfulCount: 15,
            verifiedPurchase: true
          },
          {
            id: 'comment-2',
            userId: 'user-2',
            userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
            userName: 'Carlos Eduardo',
            rating: 4,
            comment: 'Muito bom para quem está começando a se preocupar com qualidade de código. Alguns conceitos são um pouco avançados.',
            createdAt: new Date(Date.now() - 172800000),
            helpfulCount: 8,
            verifiedPurchase: true
          },
          {
            id: 'comment-3',
            userId: 'user-3',
            userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
            userName: 'Beatriz Santos',
            rating: 5,
            comment: 'Um clássico da programação! Deveria ser leitura obrigatória para todos os desenvolvedores.',
            createdAt: new Date(Date.now() - 259200000),
            helpfulCount: 22,
            verifiedPurchase: true
          }
        ]

        const mockRatingDistribution: RatingDistribution = {
          5: 789,
          4: 312,
          3: 98,
          2: 25,
          1: 10
        }

        setBook(mockBook)
        setComments(mockComments)
        setRatingDistribution(mockRatingDistribution)
        setIsFavorite(false)
        setIsInCart(false)
      } catch (error) {
        console.error('Erro ao carregar dados do livro:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadBookData()
  }, [params.id])

  const handleToggleFavorite = (bookId: number) => {
    setIsFavorite(prev => !prev)
    console.log('Toggle favorite:', bookId)
  }

  const handleAddToCart = (bookId: number) => {
    setIsInCart(true)
    console.log('Add to cart:', bookId)
  }

  const handleRemoveFromCart = (bookId: number) => {
    setIsInCart(false)
    console.log('Remove from cart:', bookId)
  }

  const handlePurchase = (bookId: number) => {
    console.log('Purchase:', bookId)
    router.push(`/checkout/payment?item=${bookId}&quantity=1`)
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
            <BookDetails book={book} />
            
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
