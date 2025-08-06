'use client'
import { AuthProvider } from '@/app/contexts/AuthContext'
import { CartProvider } from '@/app/contexts/CartContext'
import GlobalHeader from './GlobalHeader'
import Footer from './Footer'
import { SimpleToaster } from '@/components/ui/SimpleToast'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <CartProvider>
        <GlobalHeader />
        {children}
        <Footer />
        <SimpleToaster />
      </CartProvider>
    </AuthProvider>
  )
}
