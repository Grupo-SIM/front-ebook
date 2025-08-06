'use client'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { Button } from '@/components/ui/Button'
import FavoritesPopover from '@/components/favorites/FavoritesPopover'
import CartPopover from '@/components/cart/CartPopover'
import NotificationsPopover from '@/components/notifications/NotificationsPopover'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { useEffect, useState } from 'react'
import { getUserProfile } from '@/api/settings/get-profile'
import { useCart } from '@/app/hooks/useCart'

export default function GlobalHeader() {
    const { isAuthenticated, user: authUser, logout } = useAuth()
    const [user, setUser] = useState<any>(authUser)
    const [searchTerm, setSearchTerm] = useState('')
    const [isSearchExpanded, setIsSearchExpanded] = useState(false)
    const router = useRouter()
    const pathname = usePathname()
    const { cartState, removeFromCart, clearCart } = useCart()

    useEffect(() => {
        async function fetchProfile() {
            if (isAuthenticated) {
                try {
                    const profile = await getUserProfile()
                    setUser({
                        ...profile,
                        avatarUrl: profile.avatarUrl || profile.avatarUrl || '/avatar.png',
                    })
                } catch (err) {
                    setUser(authUser)
                }
            } else {
                setUser(authUser)
            }
        }
        fetchProfile()
    }, [isAuthenticated, authUser])

    const handleLogout = () => {
        logout()
        router.push('/dashboard')
    }

    const handleSearch = (value: string) => {
        setSearchTerm(value)
        // Implementar busca se necessário
    }

    const toggleSearch = () => {
        setIsSearchExpanded(!isSearchExpanded)
        if (isSearchExpanded) {
            setSearchTerm('')
        }
    }

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        // Implementar busca
        console.log('Buscar:', searchTerm)
    }

    // Se estiver em uma página de auth, não mostrar o header
    const isAuthPage = pathname.startsWith('/auth')

    if (isAuthPage) {
        return null
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 sm:px-6 py-4">
                {/* Primeira linha - Desktop e Mobile */}
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center space-x-4">
                        <img
                            src="/logonewwhite.svg"
                            alt="BookStore"
                            className="h-8 w-auto cursor-pointer"
                            onClick={() => router.push('/dashboard')}
                        />
                    </div>

                    {/* Campo de busca - Desktop */}
                    <div className="hidden md:flex flex-1 max-w-md mx-4">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Buscar livros, autores..."
                                className="pl-10 border-0 bg-muted/50"
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Ícones da direita */}
                    <div className="flex items-center space-x-1 sm:space-x-2">
                        {isAuthenticated && (
                            <NotificationsPopover
                                notifications={[]}
                                onMarkAsRead={() => {}}
                                onMarkAllAsRead={() => {}}
                                onClearAll={() => {}}
                            />
                        )}

                        {isAuthenticated ? (
                            <FavoritesPopover
                                favoriteBooks={[]}
                                onBookClick={(bookId) => router.push(`/book/${bookId}`)}
                                onRemoveFavorite={() => {}}
                                onFavoritesUpdate={() => {}}
                                onAuthRequired={() => router.push('/auth/login')}
                            />
                        ) : (
                            <CartPopover
                                cartItems={cartState.items}
                                onBookClick={(bookId) => router.push(`/book/${bookId}`)}
                                onRemoveItem={(cartItemId) => {
                                    console.log('🔥 Removendo item do carrinho:', cartItemId)
                                    removeFromCart(cartItemId)
                                }}
                                onClearCart={() => {
                                    console.log('🔥 Limpando carrinho...')
                                    clearCart()
                                }}
                                onAuthRequired={() => router.push('/auth/login')}
                            />
                        )}

                        {isAuthenticated && (
                            <CartPopover
                                cartItems={cartState.items}
                                onBookClick={(bookId) => router.push(`/book/${bookId}`)}
                                onRemoveItem={(cartItemId) => {
                                    console.log('🔥 Removendo item do carrinho (autenticado):', cartItemId)
                                    removeFromCart(cartItemId)
                                }}
                                onClearCart={() => {
                                    console.log('🔥 Limpando carrinho (autenticado)...')
                                    clearCart()
                                }}
                            />
                        )}

                        {isAuthenticated ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-8 w-8 rounded-full cursor-pointer">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage
                                                src={user?.avatarUrl}
                                                alt={user?.name || 'User Avatar'}
                                            />
                                            <AvatarFallback>{user?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56" align="end" forceMount>
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">{user?.name || 'Usuário'}</p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                {user?.email || 'usuario@email.com'}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className='cursor-pointer' onClick={() => router.push('/library')}>
                                        Minha Biblioteca
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className='cursor-pointer' onClick={() => window.open('https://admin.ebooksim.com/financeiro', '_blank')}>
                                        Minhas vendas
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className='cursor-pointer' onClick={() => router.push('/settings')}>
                                        Configurações
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        className='cursor-pointer'
                                        onClick={() => router.push('/favorites')}
                                    >
                                        Meus Favoritos
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className='cursor-pointer' onClick={handleLogout}>
                                        Sair
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <div className="flex items-center space-x-1 sm:space-x-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => router.push('/auth/login')}
                                >
                                    Entrar
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => router.push('/auth/register')}
                                >
                                    Cadastrar
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Segunda linha - Campo de busca Mobile */}
                <div className="md:hidden mt-3">
                    {isSearchExpanded ? (
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Buscar livros, autores..."
                                className="pl-10 pr-10 border-0 bg-muted/50 text-sm"
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                autoFocus
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-1 top-1 h-6 w-6"
                                onClick={toggleSearch}
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </form>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-muted-foreground bg-muted/50"
                            onClick={toggleSearch}
                        >
                            <Search className="h-4 w-4 mr-2" />
                            Buscar livros, autores...
                        </Button>
                    )}
                </div>
            </div>
        </header>
    )
} 
