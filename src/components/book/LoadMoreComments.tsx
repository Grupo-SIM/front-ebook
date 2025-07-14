'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { LoadMoreCommentsProps, Comment } from '@/types/book/comments.types'

export default function LoadMoreComments({
  onLoadMore
}: LoadMoreCommentsProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleLoadMore = async () => {
    setIsLoading(true)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockNewComments: Comment[] = [
        {
          id: `comment-${Date.now()}`,
          userId: 'user-123',
          userAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          userName: 'Maria Silva',
          rating: 4,
          comment: 'Livro muito interessante! Recomendo para quem quer aprender mais sobre o assunto.',
          createdAt: new Date(Date.now() - 86400000),
          helpfulCount: 2,
          verifiedPurchase: true
        },
        {
          id: `comment-${Date.now() + 1}`,
          userId: 'user-456',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          userName: 'João Santos',
          rating: 5,
          comment: 'Excelente! Superou minhas expectativas.',
          createdAt: new Date(Date.now() - 172800000),
          helpfulCount: 5,
          verifiedPurchase: true
        }
      ]

      const hasMoreComments = Math.random() > 0.5
      const nextToken = hasMoreComments ? `token-${Date.now()}` : undefined

      onLoadMore(mockNewComments, nextToken)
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
