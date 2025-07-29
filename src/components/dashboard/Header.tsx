/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Search } from 'lucide-react'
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
import type { HeaderProps } from '@/types/dashboard'
import type { Book } from '@/types/dashboard/book.types'
import type { CartItem } from '@/types/cart'
import type { Notification } from '@/types/notifications'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { useEffect, useState } from 'react'
import { getUserProfile } from '@/api/settings/get-profile'

interface ExtendedHeaderProps extends HeaderProps {
    favoriteBooks: number[]
    cartItems: CartItem[]
    notifications: Notification[]
    books: Book[]
    onBookClick: (bookId: number) => void
    onRemoveFavorite: (bookId: number) => void
    onRemoveFromCart: (bookId: number) => void
    onUpdateCartQuantity: (bookId: number, quantity: number) => void
    onClearCart: () => void
    onMarkNotificationAsRead: (notificationId: string) => void
    onMarkAllNotificationsAsRead: () => void
    onClearAllNotifications: () => void
    onFavoritesUpdate?: (favoriteIds: number[]) => void
    onFavoritesAuthRequired?: () => void
}

export default function Header({
    searchTerm,
    onSearchChange,
    favoriteBooks,
    cartItems,
    notifications,
    onBookClick,
    onRemoveFavorite,
    onRemoveFromCart,
    onClearCart,
    onMarkNotificationAsRead,
    onMarkAllNotificationsAsRead,
    onClearAllNotifications,
    onFavoritesUpdate,
    onFavoritesAuthRequired
}: ExtendedHeaderProps) {
    const router = useRouter()

    const { isAuthenticated, user: authUser, logout } = useAuth()
    const [user, setUser] = useState<any>(authUser)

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

    return (
        <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
            <div className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">

                    <div className="flex items-center space-x-4">
                        <img
                            src="/logonewwhite.svg"
                            alt="BookStore"
                            className="h-8 w-auto cursor-pointer"
                            onClick={() => router.push('/dashboard')}
                        />
                    </div>

                    <div className="flex-1 max-w-md mx-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Buscar livros, autores..."
                                className="pl-10 border-0 bg-muted/50"
                                value={searchTerm}
                                onChange={(e) => onSearchChange(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        {isAuthenticated && (
                            <NotificationsPopover
                                notifications={notifications}
                                onMarkAsRead={onMarkNotificationAsRead}
                                onMarkAllAsRead={onMarkAllNotificationsAsRead}
                                onClearAll={onClearAllNotifications}
                            />
                        )}

                        {isAuthenticated ? (
                            <FavoritesPopover
                                favoriteBooks={favoriteBooks}
                                onBookClick={onBookClick}
                                onRemoveFavorite={onRemoveFavorite}
                                onFavoritesUpdate={onFavoritesUpdate}
                                onAuthRequired={onFavoritesAuthRequired}
                            />
                        ) : (
                            <CartPopover
                                cartItems={cartItems}
                                onBookClick={onBookClick}
                                onRemoveItem={onRemoveFromCart}
                                onClearCart={onClearCart}
                                onAuthRequired={() => router.push('/auth/login')}
                            />
                        )}

                        {isAuthenticated && (
                            <CartPopover
                                cartItems={cartItems}
                                onBookClick={onBookClick}
                                onRemoveItem={onRemoveFromCart}
                                onClearCart={onClearCart}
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
                            <Button onClick={() => router.push('/auth/login')} className="cursor-pointer">
                                Entrar
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}
