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
import { createOrder } from '@/api/orders/create-order'
import { getOrderById } from '@/api/orders/get-order-by-id'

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
        id: item.id,
        bookId: item.bookId,
        bookTitle: item.bookTitle,
        bookAuthor: item.bookAuthor,
        bookPrice: item.bookPrice,
        bookOriginalPrice: item.bookOriginalPrice,
        bookCover: item.bookCover,
        quantity: item.quantity,
        totalPrice: item.totalPrice,
        addedAt: new Date(),
        selected: false,
        checkoutUrl: item.checkoutUrl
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
    const isAlreadySelected = selectedItemId === itemId;

    if (isAlreadySelected) {
      setItems(prev => prev.map(item => ({ ...item, selected: false })));
      setSelectedItemId(null);
    } else {
      setItems(prev =>
        prev.map(item => ({
          ...item,
          selected: item.bookId === itemId
        }))
      );
      setSelectedItemId(itemId);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      const itemToRemove = items.find(item => item.bookId === itemId);
      if (!itemToRemove) return;

      await removeFromCart(itemToRemove.id)
      setItems(prev => prev.filter(item => item.bookId !== itemId))
      if (selectedItemId === itemId) {
        setSelectedItemId(null)
      }
    } catch (err) {
      console.error('Erro ao remover do carrinho:', err)
    }
  }

  const handleProceedToPayment = async () => {
    const selectedItem = items.find(item => item.selected)
    if (!selectedItem) {
      console.warn('Nenhum item selecionado')
      return
    }

    try {
      // Endereço temporário para desenvolvimento - em produção isso deve vir de um formulário
      const defaultAddress = {
        name: "Cliente Padrão",
        street: "Rua Principal, 123",
        city: "João Pessoa",
        state: "PB",
        zipCode: "58000-000",
        country: "BR",
        phone: "(83) 99999-9999"
      }
    
      const order = await createOrder({
        cartItemIds: [selectedItem.id],
        paymentMethod: 'credit_card', // Método padrão - deve ser selecionado pelo usuário
        shippingAddress: defaultAddress,
        billingAddress: defaultAddress
      })

      // Busca o pedido pelo ID para garantir persistência
      const orderData = await getOrderById(order.id)

      // Abre a URL de checkout do pedido
      if (orderData.checkoutUrl) {
        window.open(orderData.checkoutUrl, '_blank')
      } else {
        console.warn('checkoutUrl não encontrada no pedido')
      }
    } catch (err) {
      console.error('Erro ao finalizar compra:', err)
      setError('Erro ao finalizar compra')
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
                key={item.bookId}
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
