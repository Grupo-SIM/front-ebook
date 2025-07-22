"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ShoppingCart, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import CartItemCard from '@/components/cart/CartItemCard'
import CartSummary from '@/components/cart/CartSummary'
import type { CheckoutItem } from '@/types/checkout'
import { getCartItems } from '@/api/cart/get-cart'
import { removeFromCart } from '@/api/cart/remove-from-cart'


export default function CartPage() {
  const [items, setItems] = useState<CheckoutItem[]>([])
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadCartItems()
  }, [])

  const loadCartItems = async () => {
    try {
      setLoading(true)
      const response = await getCartItems()
      const mappedItems: CheckoutItem[] = response.map(item => ({
        book: {
          id: item.bookId,
          title: item.bookTitle,
          author: item.bookAuthor,
          price: item.bookPrice,
          originalPrice: item.bookOriginalPrice,
          category: '',
          cover: item.bookCover,
          description: '',
          rating: 0,
          reviews: 0,
          sales: 0
        },
        quantity: item.quantity,
        addedAt: new Date(),
        selected: item.selected ?? false
      }))
      setItems(mappedItems)
    } catch (err: unknown) {
      setError('Erro ao carregar carrinho')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectItem = (itemId: number) => {
    setItems(prev =>
      prev.map(item => ({
        ...item,
        selected: item.book.id === itemId
      }))
    )
    setSelectedItemId(itemId)
  }

  const handleRemoveItem = async (itemId: number) => {
    try {
      await removeFromCart(itemId)
      setItems(prev => prev.filter(item => item.book.id !== itemId))
      if (selectedItemId === itemId) {
        setSelectedItemId(null)
      }
    } catch (err) {
      console.error('Erro ao remover do carrinho:', err)
    }
  }

  const handleProceedToPayment = () => {
    const selectedItem = items.find(item => item.selected)
    if (selectedItem) {
      router.push(`/checkout/payment?item=${selectedItem.book.id}&quantity=${selectedItem.quantity}`)
    }
  }

  const handleContinueShopping = () => {
    router.push('/dashboard')
  }

  const selectedItem = items.find(item => item.selected) || null
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error}</p>
          <Button onClick={loadCartItems} className="mt-4">
            Tentar Novamente
          </Button>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-3xl font-bold">Meu Carrinho</h1>
          </div>

          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Seu carrinho está vazio</h2>
                <p className="text-muted-foreground mb-6">
                  Adicione alguns livros incríveis ao seu carrinho para começar
                </p>
                <Button onClick={handleContinueShopping}>
                  Explorar Livros
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Meu Carrinho</h1>
            <p className="text-muted-foreground">
              {totalItems} item{totalItems !== 1 ? 's' : ''} no carrinho • Selecione um para comprar
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                💡 <strong>Importante:</strong> Você pode comprar apenas um item por vez.
                Selecione o item que deseja comprar agora.
              </p>
            </div>

            {items.map((item) => (
              <CartItemCard
                key={item.book.id}
                item={item}
                onSelect={handleSelectItem}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <CartSummary
                selectedItem={selectedItem}
                onProceed={handleProceedToPayment}
                onCancel={handleContinueShopping}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
