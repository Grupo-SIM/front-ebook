'use client'
import { AuthProvider } from '@/app/contexts/AuthContext'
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
      <GlobalHeader />
      {children}
      <Footer />
      <SimpleToaster />
    </AuthProvider>
  )
}
