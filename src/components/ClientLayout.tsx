'use client'
import { AuthProvider } from '@/app/contexts/AuthContext'
import GlobalHeader from './GlobalHeader'
import Footer from './Footer'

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
    </AuthProvider>
  )
}
