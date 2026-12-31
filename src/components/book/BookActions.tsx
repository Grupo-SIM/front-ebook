'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, ShoppingCart, CreditCard, Check, X, Download, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/app/contexts/AuthContext' // <- CORRIGIR: remover '/app'
import BookVideo from '@/components/book/BookVideo'
import AuthRequiredModal from '@/components/auth/AuthRequiredModal'
import type { BookActionsProps } from '@/types/book/book-detail.types'
import { addToFavorites } from '@/api/favorites/add-favorite'
import { removeFromFavorites } from '@/api/favorites/remove-favorite'
import { createBookOrder } from '@/api/orders/create-order'
import { getOrderById } from '@/api/orders/get-order-by-id'
import { downloadAllBookFiles } from '@/api/books/books-details'
import { checkUserPurchase } from '@/api/books/check-purchase'
import { useSimpleToast } from '@/components/ui/SimpleToast'
import { getProductAffiliateRef } from '@/lib/affiliate-product-ref'
import OrderBumps from '@/components/book/OrderBumps'
import { track, trackInitiateCheckout } from '@/lib/tracking/client'

interface ExtendedBookActionsProps extends BookActionsProps {
  bookTitle?: string
  videoUrl?: string | null
}

export default function BookActions({
  bookId,
  price,
  originalPrice,
  isFavorite,
  isInCart = false,
  isFreeBook = false,
  onToggleFavorite,
  onAddToCart,
  onRemoveFromCart,
  onPurchase,
  bookTitle,
  videoUrl
}: ExtendedBookActionsProps) {
  const { isAuthenticated } = useAuth()
  const { toast } = useSimpleToast()
  const [cartLoading, setCartLoading] = useState(false)
  const [cartSuccess, setCartSuccess] = useState(false)
  const [cartAction, setCartAction] = useState<'added' | 'removed'>('added')
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authAction, setAuthAction] = useState<'purchase' | 'add-to-cart' | 'favorite' | 'download'>('purchase')
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [bumpIds, setBumpIds] = useState<number[]>([])

  // Dupla verificação: se price é 0/null/undefined, é gratuito
  const isActuallyFree = isFreeBook || price === 0 || price === null || price === undefined

  // Quem já comprou um ebook pago baixa/lê direto daqui, em vez de ver "Comprar" de novo.
  const router = useRouter()
  const [hasPurchased, setHasPurchased] = useState(false)
  useEffect(() => {
    if (!isAuthenticated || isActuallyFree) {
      setHasPurchased(false)
      return
    }
    let active = true
    checkUserPurchase(bookId)
      .then(status => { if (active) setHasPurchased(status.hasPurchased) })
      .catch(() => { /* sem status, mantém o fluxo de compra */ })
    return () => { active = false }
  }, [bookId, isAuthenticated, isActuallyFree])
  const canDownload = isActuallyFree || hasPurchased

  // API é inconsistente sobre qual campo é o maior; usar min/max em vez de confiar no nome do campo
  const currentPrice = typeof originalPrice === 'number' ? Math.min(price, originalPrice) : price
  const strikePrice = typeof originalPrice === 'number' ? Math.max(price, originalPrice) : null
  const hasDiscount = !!strikePrice && strikePrice > currentPrice

  const discount = hasDiscount
    ? Math.round(((strikePrice! - currentPrice) / strikePrice!) * 100)
    : 0

  const handleToggleCart = () => {
    // Para livros gratuitos, não adicionar ao carrinho
    if (isActuallyFree) return

    // Verificar autenticação apenas para livros pagos
    if (!isAuthenticated) {
      setAuthAction('add-to-cart')
      setShowAuthModal(true)
      return
    }

    setCartLoading(true)

    setTimeout(() => {
      if (isInCart) {
        onRemoveFromCart?.(bookId)
        setCartAction('removed')
        toast({
          title: "Removido do carrinho! 🗑️",
          description: `"${bookTitle || 'Livro'}" foi removido do seu carrinho.`,
          variant: "default",
        })
      } else {
        onAddToCart(bookId)
        setCartAction('added')
        toast({
          title: "Adicionado ao carrinho! 🛒",
          description: `"${bookTitle || 'Livro'}" foi adicionado ao seu carrinho.`,
          variant: "default",
        })
      }

      setCartLoading(false)
      setCartSuccess(true)

      setTimeout(() => {
        setCartSuccess(false)
      }, 2000)
    }, 500)
  }

  const handleToggleFavorite = async () => {
    // Verificar autenticação para favoritos
    if (!isAuthenticated) {
      setAuthAction('favorite')
      setShowAuthModal(true)
      return
    }

    setFavoriteLoading(true)
    try {
      if (isFavorite) {
        await removeFromFavorites({ bookId })
        toast({
          title: "Removido dos favoritos! 💔",
          description: `"${bookTitle || 'Livro'}" foi removido dos seus favoritos.`,
          variant: "default",
        })
      } else {
        await addToFavorites({ bookId })
        toast({
          title: "Adicionado aos favoritos! ❤️",
          description: `"${bookTitle || 'Livro'}" foi salvo nos seus favoritos.`,
          variant: "default",
        })
      }
      onToggleFavorite(bookId)
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error)
      toast({
        title: "Erro! ⚠️",
        description: "Não foi possível atualizar os favoritos. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handlePurchase = async () => {
    console.log('🔥 handlePurchase chamado - iPhone compatibility mode')
    if (isActuallyFree) {
      onPurchase(bookId)
      return
    }

    track('EbookBuyClick', { bookId })

    if (!isAuthenticated) {
      setAuthAction('purchase')
      setShowAuthModal(true)
      return
    }

    try {
      // Cria o pedido direto do livro
      const order = await createBookOrder({
        bookId,
        quantity: 1,
        affiliateCode: getProductAffiliateRef(bookId),
        bumpBookIds: bumpIds.length ? bumpIds : undefined,
      })
      // Livro vendido pela SimIntPay: o checkoutUrl já volta na criação (o pedido local só chega pelo aviso de venda).
      const orderData = order.checkoutUrl ? order : await getOrderById(order.id)
      if (orderData.checkoutUrl) {
        toast({
          title: "Redirecionando para pagamento! 💳",
          description: `Você será direcionado para finalizar a compra de "${bookTitle || 'Livro'}".`,
          variant: "default",
        })
        // Checkout hospedado: dispara InitiateCheckout só aqui (pedido criado, URL prestes a abrir).
        trackInitiateCheckout(orderData.orderNumber ?? order.orderNumber, bookId)
        // Para iPhone, usar location.href em vez de window.open
        if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
          window.location.href = orderData.checkoutUrl
        } else {
          window.open(orderData.checkoutUrl, '_blank')
        }
      } else {
        console.warn('checkoutUrl não encontrada no pedido')
        toast({
          title: "Erro! ⚠️",
          description: "Não foi possível processar a compra. Tente novamente.",
          variant: "destructive",
        })
      }
    } catch (err) {
      console.error('Erro ao finalizar compra direta do livro:', err)
      toast({
        title: "Erro na compra! ⚠️",
        description: "Não foi possível processar a compra. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  // Handler específico para eventos de toque (iPhone)
  const handleTouchStart = () => {
    // Previne problemas de touch no iPhone
    console.log('🔥 Touch event detected - iPhone')
  }

  const handleDownload = async () => {
    if (isDownloading) return
    if (!isAuthenticated) {
      toast({
        title: "Faça login para baixar ⚠️",
        description: "Entre na sua conta para baixar este ebook gratuito.",
        variant: "warning",
      })
      setAuthAction('download')
      setShowAuthModal(true)
      return
    }
    setIsDownloading(true)
    setDownloadProgress(0)
    try {
      toast({
        title: "Iniciando download! 📥",
        description: `O download de "${bookTitle || 'Ebook'}" começará em instantes.`,
        variant: "default",
      })
      await downloadAllBookFiles(bookId, bookTitle || 'ebook', setDownloadProgress)
      toast({
        title: "Download concluído! ✅",
        description: `"${bookTitle || 'Ebook'}" foi baixado com sucesso.`,
        variant: "default",
      })
    } catch (err) {
      console.error('Erro ao baixar o PDF:', err)
      toast({
        title: "Erro no download! ⚠️",
        description: "Não foi possível baixar o arquivo. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsDownloading(false)
      setDownloadProgress(0)
    }
  }

  // ... resto do código igual
  const getCartButtonContent = () => {
    if (cartLoading) {
      return (
        <>
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-2" />
          {isInCart ? 'Removendo...' : 'Adicionando...'}
        </>
      )
    }

    if (cartSuccess) {
      return (
        <>
          {cartAction === 'removed' ? (
            <X className="h-5 w-5 mr-2" />
          ) : (
            <Check className="h-5 w-5 mr-2" />
          )}
          {cartAction === 'removed' ? 'Removido!' : 'Adicionado!'}
        </>
      )
    }

    return (
      <>
        <ShoppingCart className="h-5 w-5 mr-2" />
        {isInCart ? 'Remover do Carrinho' : 'Adicionar ao Carrinho'}
      </>
    )
  }

  const getCartButtonStyle = () => {
    if (cartSuccess) {
      return cartAction === 'removed'
        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
        : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
    }

    if (isInCart) {
      return 'bg-primary/10 border-primary text-primary hover:bg-primary/20'
    }

    return ''
  }

  return (
    <>
      <div className="sticky top-24 space-y-3">
      {/* Card de cashback */}
      {!isActuallyFree && (
        <div className="rounded-xl border border-green-500/40 bg-green-950/30 dark:bg-green-900/20 p-4 flex items-center gap-3">
          <span className="text-2xl">💸</span>
          <div>
            <p className="text-green-400 font-bold text-sm leading-tight">100% de Cashback</p>
            <p className="text-green-300/80 text-xs leading-tight">Ganhe o valor total de volta na sua compra através do <a href="https://www.valebonus.com.br/" className="underline " target="_blank" rel="noopener noreferrer">Vale Bônus</a></p>
            <p className="text-green-300/50 text-[10px] leading-tight mt-1">* até R$ 250 por transação</p>
          </div>
        </div>
      )}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Seção de preço */}
          {!isActuallyFree && (
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-3xl font-bold whitespace-nowrap">R$ {currentPrice.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-lg text-muted-foreground line-through whitespace-nowrap">
                    R$ {strikePrice!.toFixed(2)}
                  </span>
                )}
                {hasDiscount && (
                  <Badge className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-900/40">
                    {discount}% OFF
                  </Badge>
                )}
              </div>
              {hasDiscount && (
                <p className="text-sm text-green-600 font-medium">
                  Você economiza R${(strikePrice! - currentPrice).toFixed(2)}
                </p>
              )}
            </div>
          )}

          {/* Badge para livro gratuito */}
          {isActuallyFree && (
            <div className="text-center space-y-2">
              <div className="inline-flex items-center px-4 py-2 rounded-full text-lg font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                📚 Ebook Gratuito
              </div>
              <p className="text-sm text-muted-foreground">
                Download disponível imediatamente
              </p>
            </div>
          )}

          {!isActuallyFree && (
            <OrderBumps
              bookId={bookId}
              basePrice={currentPrice}
              onChange={(ids) => setBumpIds(ids)}
            />
          )}

          <div className="space-y-3">
            {hasPurchased && (
              <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-green-600 dark:text-green-400">
                <Check className="h-4 w-4" /> Você já comprou este ebook
              </p>
            )}
            {/* Botão principal - Comprar/Baixar */}
            <Button
              onClick={canDownload ? handleDownload : handlePurchase}
              onTouchStart={handleTouchStart}
              className="w-full h-12 text-lg font-semibold cursor-pointer touch-manipulation active:scale-95"
              style={{ 
                WebkitTouchCallout: 'none', 
                WebkitUserSelect: 'none',
                WebkitTapHighlightColor: 'transparent'
              }}
              size="lg"
              type="button"
              role="button"
              tabIndex={0}
              disabled={canDownload && isDownloading}
            >
              {canDownload ? (
                <>
                  {isDownloading ? <span className="text-sm">Baixando {downloadProgress}%</span> : <><Download className="h-5 w-5 mr-2" />Baixar Agora</>}
                </>
              ) : (
                <>
                  <CreditCard className="h-5 w-5 mr-2" />
                  Comprar Agora
                </>
              )}
            </Button>
            {canDownload && isDownloading && (
              <div className="space-y-1" aria-live="polite">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Baixando e-book...</span>
                  <span>{downloadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${Math.max(downloadProgress, 3)}%` }} />
                </div>
              </div>
            )}

            {hasPurchased && (
              <Button
                variant="outline"
                onClick={() => router.push(`/reader/${bookId}`)}
                className="w-full h-12 cursor-pointer"
                size="lg"
              >
                <BookOpen className="h-5 w-5 mr-2" />
                Ler online
              </Button>
            )}

            {/* Botão do carrinho - só para livros pagos ainda não comprados */}
            {!isActuallyFree && !hasPurchased && (
              <Button
                variant={isInCart && !cartLoading && !cartSuccess ? "default" : "outline"}
                onClick={handleToggleCart}
                disabled={cartLoading}
                className={`w-full h-12 cursor-pointer transition-colors duration-200 ${getCartButtonStyle()}`}
                size="lg"
              >
                {getCartButtonContent()}
              </Button>
            )}

            {/* Botão de favoritar - sempre presente */}
            <Button
              variant="ghost"
              onClick={handleToggleFavorite}
              disabled={favoriteLoading}
              className={`w-full h-12 cursor-pointer ${isFavorite
                ? 'text-red-500 hover:text-red-600'
                : 'text-muted-foreground hover:text-red-500'
                }`}
              size="lg"
            >
              {favoriteLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-2" />
              ) : (
                <Heart className={`h-5 w-5 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
              )}
              {favoriteLoading
                ? 'Processando...'
                : isFavorite
                  ? 'Remover dos Favoritos'
                  : 'Adicionar aos Favoritos'
              }
            </Button>
          </div>

          {/* Informações do produto */}
          <div className="pt-4 border-t border-border">
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <span className="font-medium text-foreground">Formato:</span>
                <span>Ebook Digital</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-medium text-foreground">Entrega:</span>
                <span>Instantânea</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-medium text-foreground">Compatibilidade:</span>
                <span>Todos os dispositivos</span>
              </div>
              {isActuallyFree && (
                <div className="flex items-center gap-1">
                  <span className="font-medium text-foreground">Custo:</span>
                  <span className="text-green-600 font-medium">Gratuito</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {videoUrl && <BookVideo videoUrl={videoUrl} bookTitle={bookTitle ?? ''} />}
      </div>

      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        action={authAction}
        bookTitle={bookTitle}
      />
    </>
  )
}
