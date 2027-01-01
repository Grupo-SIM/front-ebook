/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import BookDetails from '@/components/book/BookDetails'
import ComboDetail from '@/components/book/ComboDetail'
import BookRating from '@/components/book/BookRating'
import BookComments from '@/components/book/BookComments'
import BookActions from '@/components/book/BookActions'
import AuthRequiredModal from '@/components/auth/AuthRequiredModal'
import type { BookDetail } from '@/types/book/book-detail.types'
import type { Comment } from '@/types/book/comments.types'
import { getBookComments } from '@/api/books/book-comments'
import { getFavorites } from '@/api/favorites/get-favorites'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { getBookDetail } from '@/api/books/books-details'
import { useAuth } from '@/app/contexts/AuthContext'
import { downloadAllBookFiles } from '@/api/books/books-details'
import { setProductAffiliateRef, getProductAffiliateRef } from '@/lib/affiliate-product-ref'
import { createBookOrder } from '@/api/orders/create-order'
import { orderWithCheckout } from '@/lib/order-checkout'
import { useSimpleToast } from '@/components/ui/SimpleToast'
import { useBookTracking } from '@/components/tracking/useBookTracking'

interface BookPageProps {
  params: Promise<{ id: string }>
}

export default function BookPage({ params }: BookPageProps) {
  const resolvedParams = use(params)
  const bookId = resolvedParams.id
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()

  // Captura ?refp=CODE (link de afiliado por-produto) e associa ao livro desta página
  useEffect(() => {
    if (typeof window === 'undefined') return
    const refp = new URLSearchParams(window.location.search).get('refp')
    if (refp && refp.trim().length > 0) {
      setProductAffiliateRef(Number(bookId), refp)
    }
  }, [bookId])

  const [book, setBook] = useState<BookDetail | null>(null)
  // ViewContent: uma vez por livro por sessão, só com o livro carregado
  useBookTracking(book?.id)
  const [isFavorite, setIsFavorite] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Estados para o modal de autenticação
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authAction, setAuthAction] = useState<'favorite' | 'purchase'>('favorite')

  const router = useRouter()
  const { toast } = useSimpleToast()

  // Verificar se é livro gratuito
  const isFreeBook = book ? (book.price === 0 || book.price === null || book.isFree) : false

  useEffect(() => {
    const loadBookData = async () => {
      if (authLoading) return // Aguardar verificação de auth

      setIsLoading(true)
      try {
        // Carregar dados do livro (sempre necessário)
        const bookData = await getBookDetail(bookId)
        setBook(bookData)

        // Carregar comentários (público) - removido porque agora BookComments faz isso
        // const commentsData = await getBookComments(bookId)
        // setComments(commentsData.comments)

        // Carregar favoritos APENAS se logado
        if (isAuthenticated) {
          try {
            const favoritesData = await getFavorites({})
            setIsFavorite(favoritesData.items.some(fav => fav.bookId === bookData.id))
          } catch (error) {
            console.error('Erro ao carregar favoritos:', error)
            setIsFavorite(false)
          }
        } else {
          // Se não logado, resetar estados
          setIsFavorite(false)
        }
      } catch (error) {
        console.error('Erro ao carregar dados do livro:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadBookData()
  }, [bookId, isAuthenticated, authLoading])

  const handleToggleFavorite = async (bookId: number) => {
    if (!isAuthenticated) {
      setAuthAction('favorite')
      setShowAuthModal(true)
      return
    }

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

  const handlePurchase = (bookId: number) => {
    console.log('🎯 BOOK PAGE HANDLE PURCHASE CHAMADO!', bookId)
    console.log('🎯 book object:', book)
    console.log('🎯 book.checkoutUrl:', book?.checkoutUrl)
    console.log('🎯 typeof book.checkoutUrl:', typeof book?.checkoutUrl)
    console.log('🎯 checkoutUrl length:', book?.checkoutUrl?.length)

    if (isFreeBook) {
      console.log('📥 Iniciando download...')
      handleDownload(bookId)
      return
    }

    if (!isAuthenticated) {
      console.log('🔐 Mostrando modal de auth...')
      setAuthAction('purchase')
      setShowAuthModal(true)
      return
    }

    // Teste mais específico
    const checkoutUrl = book?.checkoutUrl
    console.log('🧪 checkoutUrl extraído:', checkoutUrl)
    console.log('🧪 checkoutUrl truthy?:', !!checkoutUrl)
    console.log('🧪 checkoutUrl empty?:', checkoutUrl === '')

    if (checkoutUrl && checkoutUrl.trim() !== '') {
      console.log('🌐 Abrindo checkout externo:', checkoutUrl)
      const opened = window.open(checkoutUrl, '_blank')
      console.log('🌐 Window opened?:', !!opened)
    } else {
      // A compra de livros pagos é feita por BookActions (cria o pedido e abre o checkout hospedado).
      console.warn('checkoutUrl não encontrada para o livro', bookId)
    }
  }

  // Combo: mesmo fluxo do ebook comum (pedido -> checkoutUrl do pedido)
  const handleComboPurchase = async (comboId: number) => {
    if (!isAuthenticated) {
      setAuthAction('purchase')
      setShowAuthModal(true)
      return
    }

    try {
      const order = await createBookOrder({ bookId: comboId, quantity: 1, affiliateCode: getProductAffiliateRef(comboId) })
      const orderData = await orderWithCheckout(order)
      if (!orderData.checkoutUrl) throw new Error('checkoutUrl não encontrada no pedido')
      toast({
        title: 'Redirecionando para pagamento! 💳',
        description: `Você será direcionado para finalizar a compra de "${book?.title || 'Combo'}".`,
        variant: 'default',
      })
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        window.location.href = orderData.checkoutUrl
      } else {
        window.open(orderData.checkoutUrl, '_blank')
      }
    } catch (err) {
      console.error('Erro ao comprar o combo:', err)
      toast({
        title: 'Erro na compra! ⚠️',
        description: 'Não foi possível processar a compra. Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  const handleDownload = async (bookId: number) => {
    try {
      await downloadAllBookFiles(bookId, `ebook-${bookId}`)
    } catch (err) {
      alert('Erro ao baixar o livro!')
      console.error('Erro ao baixar o livro:', err)
    }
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

  if (authLoading || isLoading) {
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

  if (book.type === 'COMBO') {
    return (
      <>
        <ComboDetail
          book={book}
          onBack={() => router.back()}
          onPurchase={handleComboPurchase}
          onOpenBook={id => router.push(`/book/${id}`)}
        >
          <div className="space-y-8">
            <BookRating bookId={book.id} />

            <BookComments
              bookId={book.id}
              nextPageToken={undefined}
              currentUserId={user?.id}
              onEditComment={handleEditComment}
              onDeleteComment={handleDeleteComment}
            />
          </div>
        </ComboDetail>
        <AuthRequiredModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          action={authAction}
          bookTitle={book.title}
        />
      </>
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
          <div className="xl:col-span-3 xl:col-start-1 xl:row-start-1">
            <BookDetails book={book} isFreeBook={isFreeBook} />
          </div>

          <div className="xl:col-span-1 xl:col-start-4 xl:row-start-1 xl:row-span-2">
            <BookActions
              bookId={book.id}
              price={book.price}
              originalPrice={book.originalPrice}
              isFavorite={isFavorite}
              isFreeBook={isFreeBook}
              onToggleFavorite={handleToggleFavorite}
              onPurchase={handlePurchase}
              bookTitle={book.title}
              videoUrl={book.videoUrl}
            />
          </div>

          <div className="xl:col-span-3 xl:col-start-1 xl:row-start-2 space-y-8">
            <BookRating bookId={book.id} />

            <BookComments
              bookId={book.id}
              nextPageToken={undefined}
              currentUserId={user?.id}
              onEditComment={handleEditComment}
              onDeleteComment={handleDeleteComment}
            />
          </div>

        </div>
      </div>

      {/* Modal de autenticação */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        action={authAction}
        bookTitle={book.title}
      />
    </div>
  )
}
