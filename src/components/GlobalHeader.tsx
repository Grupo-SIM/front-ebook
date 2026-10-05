'use client'
import { Search, X, Menu } from 'lucide-react'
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
import { useCallback, useEffect, useRef, useState } from 'react'
import { getUserProfile } from '@/api/settings/get-profile'
import { useCart } from '@/app/contexts/CartContext'
import { useFavorites } from '@/app/hooks/useFavorites'
import PurchaseEmailModal from '@/components/PurchaseEmailModal'
import { useSimpleToast } from '@/components/ui/SimpleToast'
import type { Notification } from '@/types/notifications/notifications.types'
import {
    clearNotifications,
    getNotificationsState,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from '@/api/notifications/notifications'

export default function GlobalHeader() {
    const { isAuthenticated, user: authUser, logout } = useAuth()
    const [user, setUser] = useState<any>(authUser)
    const [searchTerm, setSearchTerm] = useState('')
    const [isSearchExpanded, setIsSearchExpanded] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const router = useRouter()
    const pathname = usePathname()
    const { cartState, removeFromCart, clearCart } = useCart()
    const { favorites, favoriteIds, removeFavorite, loadFavorites } = useFavorites()
    const { toast } = useSimpleToast()
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [purchaseModal, setPurchaseModal] = useState<{ open: boolean; notificationId: string | null }>({
        open: false,
        notificationId: null,
    })
    const seenNotificationIds = useRef(new Set<string>())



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

    const handleNotificationAction = useCallback((action?: string) => {
        if (action === 'view_library' || action === 'view_order') {
            router.push('/library')
        }
    }, [router])

    const loadNotifications = useCallback(async () => {
        if (!isAuthenticated) {
            setNotifications([])
            seenNotificationIds.current.clear()
            return
        }

        try {
            const state = await getNotificationsState()
            const mappedNotifications: Notification[] = state.items.map((item) => ({
                ...item,
                createdAt: new Date(item.createdAt),
                action: item.action
                    ? {
                        label: item.action.label,
                        onClick: () => handleNotificationAction(item.action?.onClick),
                    }
                    : undefined,
            }))

            const purchaseNotification = state.items.find((item) =>
                !item.read && (item.title === 'Compra confirmada' || item.action?.onClick === 'view_library')
            )
            const isNewPurchase = purchaseNotification && !seenNotificationIds.current.has(purchaseNotification.id)

            state.items.forEach((item) => seenNotificationIds.current.add(item.id))
            setNotifications(mappedNotifications)

            if (isNewPurchase && purchaseNotification) {
                const email = user?.email || authUser?.email
                toast({
                    title: 'Ebook enviado por e-mail',
                    description: `O arquivo foi enviado para ${email || 'seu e-mail cadastrado'}.`,
                })
                setPurchaseModal({ open: true, notificationId: purchaseNotification.id })
            }
        } catch (error) {
            console.error('Erro ao carregar notificações:', error)
        }
    }, [authUser?.email, handleNotificationAction, isAuthenticated, toast, user?.email])

    useEffect(() => {
        loadNotifications()
        if (!isAuthenticated) return

        const intervalId = window.setInterval(loadNotifications, 15000)
        const handleFocus = () => loadNotifications()
        window.addEventListener('focus', handleFocus)

        return () => {
            window.clearInterval(intervalId)
            window.removeEventListener('focus', handleFocus)
        }
    }, [isAuthenticated, loadNotifications])

    const handleMarkAsRead = async (notificationId: string) => {
        setNotifications((current) => current.map((item) => item.id === notificationId ? { ...item, read: true } : item))
        try {
            await markNotificationAsRead(notificationId)
        } catch (error) {
            console.error('Erro ao marcar notificação como lida:', error)
            loadNotifications()
        }
    }

    const handleMarkAllAsRead = async () => {
        setNotifications((current) => current.map((item) => ({ ...item, read: true })))
        try {
            await markAllNotificationsAsRead()
        } catch (error) {
            console.error('Erro ao marcar notificações como lidas:', error)
            loadNotifications()
        }
    }

    const handleClearNotifications = async () => {
        setNotifications([])
        try {
            await clearNotifications()
        } catch (error) {
            console.error('Erro ao limpar notificações:', error)
            loadNotifications()
        }
    }

    const closePurchaseModal = () => {
        const notificationId = purchaseModal.notificationId
        setPurchaseModal({ open: false, notificationId: null })
        if (notificationId) handleMarkAsRead(notificationId)
    }

    const handleSearch = (value: string) => {
        setSearchTerm(value)
    }

    // Na biblioteca, a busca filtra os livros do próprio cliente
    const isLibraryPage = pathname.startsWith('/library')

    // Ao entrar/sair da biblioteca, sincroniza o campo com o ?search da URL
    useEffect(() => {
        if (isLibraryPage) {
            setSearchTerm(new URLSearchParams(window.location.search).get('search') ?? '')
        }
    }, [isLibraryPage])

    // Debounce para busca em tempo real
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const term = searchTerm.trim()
            if (isLibraryPage) {
                const current = new URLSearchParams(window.location.search).get('search') ?? ''
                if (term !== current) {
                    router.replace(term ? `/library?search=${encodeURIComponent(term)}` : '/library')
                }
                return
            }
            if (term) {
                router.push(`/dashboard?search=${encodeURIComponent(term)}`)
            }
            // Removido o redirecionamento automático para dashboard quando searchTerm está vazio
        }, 500) // Aguarda 500ms após parar de digitar

        return () => clearTimeout(timeoutId)
    }, [searchTerm, router, isLibraryPage])

    // Função para limpar busca imediatamente
    const clearSearch = () => {
        setSearchTerm('')
        router.push(isLibraryPage ? '/library' : '/dashboard')
    }

    const toggleSearch = () => {
        setIsSearchExpanded(!isSearchExpanded)
        if (isSearchExpanded) {
            setSearchTerm('')
        }
    }

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const term = searchTerm.trim()
        if (isLibraryPage) {
            router.replace(term ? `/library?search=${encodeURIComponent(term)}` : '/library')
            return
        }
        if (term) {
            router.push(`/dashboard?search=${encodeURIComponent(term)}`)
        }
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
                        <form onSubmit={handleSearchSubmit} className="relative w-full">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder={isLibraryPage ? "Buscar na sua biblioteca..." : "Buscar livros, autores..."}
                                className="pl-10 pr-10 border-0 bg-muted/50"
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                            {searchTerm && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-1 top-1 h-6 w-6"
                                    onClick={clearSearch}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            )}
                        </form>
                    </div>

                    {/* Ícones da direita */}
                    <div className="flex items-center space-x-1 sm:space-x-2">
                        {isAuthenticated && (
                            <NotificationsPopover
                                notifications={notifications}
                                onMarkAsRead={handleMarkAsRead}
                                onMarkAllAsRead={handleMarkAllAsRead}
                                onClearAll={handleClearNotifications}
                            />
                        )}

                        {isAuthenticated && (
                            <FavoritesPopover
                                favoriteBooks={favoriteIds}
                                onBookClick={(bookId) => router.push(`/book/${bookId}`)}
                                onRemoveFavorite={removeFavorite}
                                onFavoritesUpdate={(ids) => {
                                    // O hook já gerencia o estado, não precisamos fazer nada aqui
                                }}
                                onAuthRequired={() => router.push('/auth/login')}
                            />
                        )}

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
                                    <DropdownMenuItem className='cursor-pointer' onClick={() => window.location.href = 'https://admin.ebooksim.com/financeiro'}>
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
                            <>
                                {/* Desktop - Botões normais */}
                                <div className="hidden sm:flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
                                    <div className="relative group">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="cursor-pointer"
                                        >
                                            Entrar
                                        </Button>
                                        <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                                            <div className="inline-flex flex-col rounded-md border bg-popover text-popover-foreground p-1 shadow-md">
                                                <button
                                                    type="button"
                                                    className="whitespace-nowrap text-left cursor-pointer rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                                                    onClick={() => router.push('/auth/login')}
                                                >
                                                    Acessar minhas compras
                                                </button>
                                                <button
                                                    type="button"
                                                    className="whitespace-nowrap text-left cursor-pointer rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                                                    onClick={() => window.location.href = 'https://admin.ebooksim.com/auth/login'}
                                                >
                                                    Gerenciar meus negócios
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="cursor-pointer"
                                        onClick={() => window.location.href = 'https://admin.ebooksim.com/auth/register'}
                                    >
                                        Cadastre-se
                                    </Button>
                                </div>

                                {/* Mobile - Menu hambúrguer */}
                                <div className="sm:hidden">
                                    <DropdownMenu open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm">
                                                <Menu className="h-5 w-5" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-56" align="end">
                                            <DropdownMenuItem
                                                className="cursor-pointer"
                                                onClick={() => {
                                                    router.push('/auth/login')
                                                    setIsMobileMenuOpen(false)
                                                }}
                                            >
                                                Acessar minhas compras
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                className="cursor-pointer"
                                                onClick={() => {
                                                    window.location.href = 'https://admin.ebooksim.com/auth/login'
                                                    setIsMobileMenuOpen(false)
                                                }}
                                            >
                                                Gerenciar meus negócios
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                className="cursor-pointer"
                                                onClick={() => {
                                                    window.location.href = 'https://admin.ebooksim.com/auth/register'
                                                    setIsMobileMenuOpen(false)
                                                }}
                                            >
                                                Cadastre-se
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </>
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
                                placeholder={isLibraryPage ? "Buscar na sua biblioteca..." : "Buscar livros, autores..."}
                                className="pl-10 pr-16 border-0 bg-muted/50 text-sm"
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                autoFocus
                            />
                            <div className="absolute right-1 top-1 flex space-x-1">
                                {searchTerm && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={clearSearch}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={toggleSearch}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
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
            <PurchaseEmailModal
                isOpen={purchaseModal.open}
                onClose={closePurchaseModal}
                onGoToLibrary={() => {
                    closePurchaseModal()
                    router.push('/library')
                }}
                email={user?.email || authUser?.email}
            />
        </header>
    )
} 
