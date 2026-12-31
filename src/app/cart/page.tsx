'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/** O carrinho local foi removido: a compra de cada livro abre o checkout da SimIntPay. */
export default function CartPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/')
  }, [router])
  return null
}
