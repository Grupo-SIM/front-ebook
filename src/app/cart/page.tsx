"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import CartItemCard from '@/components/cart/CartItemCard'
import CartSummary from '@/components/cart/CartSummary'
import type { CheckoutItem } from '@/types/checkout'
import type { CartItem } from '@/types/cart'

const mockCartItems: CartItem[] = [
  {
    book: {
      id: 1,
      title: "Clean Code: A Handbook of Agile Software Craftsmanship",
      author: "Robert C. Martin",
      price: 29.99,
      originalPrice: 39.99,
      rating: 4.8,
      reviews: 1234,
      category: "Programação",
      cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=450&fit=crop",
      description: "Guia completo para escrever código limpo e manutenível.",
      sales: 2500
    },
    quantity: 2,
    addedAt: new Date()
  },
  {
    book: {
      id: 3,
      title: "The Psychology of Money",
      author: "Morgan Housel",
      price: 19.99,
      originalPrice: 24.99,
      rating: 4.9,
      reviews: 2156,
      category: "Finanças",
      cover: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=450&fit=crop",
      description: "Lições atemporais sobre riqueza, ganância e felicidade.",
      sales: 3200
    },
    quantity: 1,
    addedAt: new Date()
  }
]

export default function CartPage() {
  const [items, setItems] = useState<CheckoutItem[]>([])
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkoutItems = mockCartItems.map(item => ({
      ...item,
      selected: false
    }))
    setItems(checkoutItems)
  }, [])

  const handleSelectItem = (itemId: number) => {
    setItems(prev =>
      prev.map(item => ({
        ...item,
        selected: item.book.id === itemId
      }))
    )
    setSelectedItemId(itemId)
  }

  const handleRemoveItem = (itemId: number) => {
    setItems(prev => prev.filter(item => item.book.id !== itemId))
    if (selectedItemId === itemId) {
      setSelectedItemId(null)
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
