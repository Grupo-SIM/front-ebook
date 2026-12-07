'use client'
import { AuthProvider } from '@/app/contexts/AuthContext'
import { CartProvider } from '@/app/contexts/CartContext'
import GlobalHeader from './GlobalHeader'
import Footer from './Footer'
import { SimpleToaster } from '@/components/ui/SimpleToast'
import ConsentBanner from '@/components/tracking/ConsentBanner'
import PageViewTracker from '@/components/tracking/PageViewTracker'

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
        <PageViewTracker />
        <ConsentBanner />
      </CartProvider>
    </AuthProvider>
  )
}
