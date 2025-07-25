/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { LoadMoreCommentsProps, Comment } from '@/types/book/comments.types'

export default function LoadMoreComments({
  bookId,
  nextPageToken,
  onLoadMore
}: LoadMoreCommentsProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleLoadMore = async () => {
    setIsLoading(true)
    try {
      // Fazer chamada real à API
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/books/${bookId}/reviews?page=${nextPageToken}&limit=10`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Erro ao carregar comentários')
      }

      const data = await response.json()
      
      // Mapear os dados da API para o formato esperado
      const newComments: Comment[] = (data.reviews || []).map((review: any) => ({
        id: review.id.toString(),
        userId: review.userId,
        userName: review.userName,
        userAvatar: review.userAvatar || '/default-avatar.png',
        rating: review.rating,
        comment: review.comment,
        createdAt: new Date(review.createdAt),
        helpfulCount: review.helpfulCount ?? 0,
        verifiedPurchase: true, // Todos os reviews são de compra verificada
        isEdited: review.isEdited ?? false
      }))

      // Determinar se há mais páginas baseado na resposta da API
      const hasMore = data.totalPages > data.page
      const nextToken = hasMore ? (data.page + 1).toString() : undefined

      onLoadMore(newComments, nextToken)

    } catch (error) {
      console.error('Erro ao carregar mais comentários:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex justify-center pt-4">
      <Button
        variant="outline"
        onClick={handleLoadMore}
        disabled={isLoading}
        className="cursor-pointer"
      >
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
            <span>Carregando...</span>
          </div>
        ) : (
          'Carregar mais comentários'
        )}
      </Button>
    </div>
  )
}
