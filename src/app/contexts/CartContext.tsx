'use client'
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { getCartItems } from '@/api/cart/get-cart'
import { addToCart as addToCartAPI } from '@/api/books/cart-books'
import { updateCartItem } from '@/api/cart/update-cart'
import { removeFromCart as removeFromCartAPI } from '@/api/cart/remove-from-cart'
import { clearCart as clearCartAPI } from '@/api/cart/clear-cart'
import { selectCartItems as selectCartItemsAPI } from '@/api/cart/select-cart-items'
import type { CartState, AddToCartAction } from '@/types/cart'
import type { CheckoutItem } from '@/types/checkout/checkout.types'
import { useAuth } from './AuthContext'

interface CartContextType {
    cartState: CartState
    isLoading: boolean
    error: string | null
    addToCart: (action: AddToCartAction) => Promise<boolean>
    updateCartQuantity: (cartItemId: number, quantity: number) => Promise<boolean>
    removeFromCart: (cartItemId: number) => Promise<boolean>
    clearCart: () => Promise<boolean>
    selectCartItems: (selectedIds: number[]) => Promise<boolean>
    refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
    const { isAuthenticated } = useAuth()
    const [cartState, setCartState] = useState<CartState>({
        items: [],
        totalItems: 0,
        totalPrice: 0
    })
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const calculateTotals = useCallback((items: CheckoutItem[]) => {
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
        const totalPrice = items.reduce((sum, item) => sum + (item.bookPrice * item.quantity), 0)
        return { totalItems, totalPrice }
    }, [])

    const fetchCart = useCallback(async () => {
        const token = localStorage.getItem('token')
        if (!token) {
            setCartState({
                items: [],
                totalItems: 0,
                totalPrice: 0
            })
            setIsLoading(false)
            return
        }

        try {
            setIsLoading(true)
            setError(null)
            const cartItemsDTO = await getCartItems()

            const items: CheckoutItem[] = cartItemsDTO.map(item => ({
                ...item,
                addedAt: new Date()
            }))

            const { totalItems, totalPrice } = calculateTotals(items)

            setCartState({
                items,
                totalItems,
                totalPrice
            })
        } catch (err: any) {
            setError(err.message || 'Erro ao carregar carrinho')
            console.error('Erro ao buscar carrinho:', err)
        } finally {
            setIsLoading(false)
        }
    }, [calculateTotals])

    const addToCart = useCallback(async (action: AddToCartAction) => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('É necessário estar logado para adicionar ao carrinho')
            return false
        }

        try {
            setError(null)
            await addToCartAPI({
                bookId: action.bookId,
                quantity: action.quantity || 1
            })

            // Forçar atualização imediata do carrinho
            const cartItemsDTO = await getCartItems()
            const items: CheckoutItem[] = cartItemsDTO.map(item => ({
                ...item,
                addedAt: new Date()
            }))
            const { totalItems, totalPrice } = calculateTotals(items)

            setCartState({
                items,
                totalItems,
                totalPrice
            })

            return true
        } catch (err: any) {
            setError(err.message || 'Erro ao adicionar ao carrinho')
            console.error('Erro ao adicionar ao carrinho:', err)
            return false
        }
    }, [calculateTotals])

    const updateCartQuantity = useCallback(async (cartItemId: number, quantity: number) => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('É necessário estar logado para atualizar carrinho')
            return false
        }

        try {
            setError(null)
            const currentItem = cartState.items.find(item => item.id === cartItemId)
            const selected = currentItem?.selected ?? true

            await updateCartItem(cartItemId, { quantity, selected })

            // Forçar atualização imediata do carrinho
            const cartItemsDTO = await getCartItems()
            const items: CheckoutItem[] = cartItemsDTO.map(item => ({
                ...item,
                addedAt: new Date()
            }))
            const { totalItems, totalPrice } = calculateTotals(items)

            setCartState({
                items,
                totalItems,
                totalPrice
            })

            return true
        } catch (err: any) {
            setError(err.message || 'Erro ao atualizar quantidade')
            console.error('Erro ao atualizar quantidade:', err)
            return false
        }
    }, [cartState.items, calculateTotals])

    const removeFromCart = useCallback(async (cartItemId: number) => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('É necessário estar logado para remover do carrinho')
            return false
        }

        try {
            setError(null)
            await removeFromCartAPI(cartItemId)

            // Forçar atualização imediata do carrinho
            const cartItemsDTO = await getCartItems()
            const items: CheckoutItem[] = cartItemsDTO.map(item => ({
                ...item,
                addedAt: new Date()
            }))
            const { totalItems, totalPrice } = calculateTotals(items)

            setCartState({
                items,
                totalItems,
                totalPrice
            })

            return true
        } catch (err: any) {
            setError(err.message || 'Erro ao remover do carrinho')
            console.error('Erro ao remover do carrinho:', err)
            return false
        }
    }, [calculateTotals])

    const clearCart = useCallback(async () => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('É necessário estar logado para limpar carrinho')
            return false
        }

        try {
            setError(null)
            await clearCartAPI()
            setCartState({
                items: [],
                totalItems: 0,
                totalPrice: 0
            })
            return true
        } catch (err: any) {
            setError(err.message || 'Erro ao limpar carrinho')
            console.error('Erro ao limpar carrinho:', err)
            return false
        }
    }, [])

    const selectCartItems = useCallback(async (selectedIds: number[]) => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('É necessário estar logado para selecionar itens')
            return false
        }

        try {
            setError(null)
            const cartItemsDTO = await selectCartItemsAPI({ selectedIds })
            const items: CheckoutItem[] = cartItemsDTO.map(item => ({
                ...item,
                addedAt: new Date()
            }))
            const { totalItems, totalPrice } = calculateTotals(items)

            setCartState({
                items,
                totalItems,
                totalPrice
            })
            return true
        } catch (err: any) {
            setError(err.message || 'Erro ao selecionar itens')
            console.error('Erro ao selecionar itens:', err)
            return false
        }
    }, [calculateTotals])

    useEffect(() => {
        if (isAuthenticated) {
            fetchCart()
        } else {
            setCartState({
                items: [],
                totalItems: 0,
                totalPrice: 0
            })
            setIsLoading(false)
        }
    }, [isAuthenticated, fetchCart])

    return (
        <CartContext.Provider value={{
            cartState,
            isLoading,
            error,
            addToCart,
            updateCartQuantity,
            removeFromCart,
            clearCart,
            selectCartItems,
            refreshCart: fetchCart
        }}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    const context = useContext(CartContext)
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
} 
