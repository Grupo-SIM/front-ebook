'use client'
import { AuthProvider } from '@/app/contexts/AuthContext'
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
      <GlobalHeader />
      {children}
      <Footer />
      <SimpleToaster />
      <PageViewTracker />
      <ConsentBanner />
    </AuthProvider>
  )
}
