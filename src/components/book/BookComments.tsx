/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import LoadMoreComments from './LoadMoreComments'
import CommentItem from './CommentItem'
import { checkUserPurchase } from '@/api/books/check-purchase'
import { useAuth } from '@/app/contexts/AuthContext'
import type { BookCommentsProps, Comment } from '@/types/book/comments.types'
import AddReviewForm from './addReviwForm'

export default function BookComments({
  bookId,
  nextPageToken,
  currentUserId,
  onEditComment,
  onDeleteComment
}: Omit<BookCommentsProps, 'initialComments'>) {
  const { isAuthenticated, user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [currentNextPageToken, setCurrentNextPageToken] = useState<string | undefined>(nextPageToken)
  const [canReview, setCanReview] = useState(false)
  const [hasReviewed, setHasReviewed] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [isCheckingPurchase, setIsCheckingPurchase] = useState(false)
  const [isLoadingReviews, setIsLoadingReviews] = useState(true)

  // ✅ Usar o ID real do usuário logado
  const realUserId = user?.id || currentUserId

  // Buscar avaliações reais do livro
  useEffect(() => {
    const fetchReviews = async () => {
      setIsLoadingReviews(true)
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/books/${bookId}/reviews?page=1&limit=10`)
        if (!res.ok) throw new Error('Erro ao buscar avaliações')

        const data = await res.json()

        // Mapear os dados da API corretamente
        const reviews = Array.isArray(data.reviews) ? data.reviews : []
        const mappedComments = reviews.map((review: any) => ({
          id: review.id.toString(),
          userId: review.userId,
          userName: review.userName,
          userAvatar: review.userAvatar || '/default-avatar.png',
          rating: review.rating,
          comment: review.comment,
          createdAt: new Date(review.createdAt),
          helpfulCount: review.helpfulCount ?? 0,
          verifiedPurchase: true,
          isEdited: review.isEdited ?? false
        }))

        setComments(mappedComments)

        if (realUserId) {
          const userReview = mappedComments.find((comment: Comment) => comment.userId === realUserId)
          setHasReviewed(!!userReview)
        }

        const hasMore = data.totalPages > data.page
        setCurrentNextPageToken(hasMore ? (data.page + 1).toString() : undefined)

      } catch (error) {
        console.error('Erro ao buscar avaliações:', error)
        setComments([])
      } finally {
        setIsLoadingReviews(false)
      }
    }

    fetchReviews()
  }, [bookId, realUserId])

  useEffect(() => {
    const checkPurchaseStatus = async () => {
      if (!isAuthenticated) {
        setCanReview(false)
        setHasReviewed(false)
        return
      }

      setIsCheckingPurchase(true)
      try {
        const { hasPurchased, hasReviewed } = await checkUserPurchase(bookId)
        setCanReview(hasPurchased)
      } catch (error) {
        console.error('Erro ao verificar status de compra:', error)
        setCanReview(false)
        setHasReviewed(false)
      } finally {
        setIsCheckingPurchase(false)
      }
    }

    checkPurchaseStatus()
  }, [bookId, isAuthenticated])

  const handleLoadMore = (newComments: Comment[], nextToken?: string) => {
    setComments(prev => [...prev, ...newComments])
    setCurrentNextPageToken(nextToken)
  }

  const handleEditComment = async (commentId: string, newText: string, newRating: number) => {
    setComments(prev => prev.map(comment =>
      comment.id === commentId
        ? {
          ...comment,
          comment: newText,
          rating: newRating,
          isEdited: true
        }
        : comment
    ))

    if (onEditComment) {
      try {
        await onEditComment(commentId, newText, newRating)
      } catch (error) {
        console.error('Erro no callback de edição:', error)
      }
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    const commentToDelete = comments.find(c => c.id === commentId)
    const isUserComment = commentToDelete?.userId === realUserId

    setComments(prev => prev.filter(comment => comment.id !== commentId))

    if (isUserComment) {
      setHasReviewed(false)
    }

    if (onDeleteComment) {
      try {
        await onDeleteComment(commentId)
      } catch (error) {
        console.error('Erro no callback de exclusão:', error)
      }
    }
  }

  const handleReviewAdded = (newReview: any) => {
    if (!realUserId) {
      console.error('realUserId não está disponível')
      return
    }

    const formattedComment: Comment = {
      id: newReview.id.toString(),
      userId: realUserId,
      userName: newReview.userName || 'Você',
      userAvatar: newReview.userAvatar || '/default-avatar.png',
      rating: newReview.rating,
      comment: newReview.comment,
      createdAt: new Date(newReview.createdAt),
      helpfulCount: 0,
      verifiedPurchase: true,
      isEdited: false
    }

    setComments(prev => [formattedComment, ...prev])
    setHasReviewed(true)
    setShowReviewForm(false)
  }

  return (
    <div className="space-y-6">
      {isAuthenticated && canReview && !hasReviewed && !isCheckingPurchase && realUserId && (
        <div>
          {!showReviewForm ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Você comprou este livro. Que tal compartilhar sua opinião?
                  </p>
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 cursor-pointer"
                  >
                    Escrever Avaliação
                  </button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <AddReviewForm
              bookId={bookId}
              onReviewAdded={handleReviewAdded}
              onCancel={() => setShowReviewForm(false)}
            />
          )}
        </div>
      )}


      {isCheckingPurchase && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground text-sm">
                Verificando permissões...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de comentários */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-lg">
              Comentários ({comments.length.toLocaleString()})
            </CardTitle>
            {!isAuthenticated && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 text-xs font-medium">
                Faça login para avaliar
              </span>
            )}
            {isAuthenticated && !canReview && !isCheckingPurchase && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 text-xs font-medium">
                Apenas compradores podem avaliar
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoadingReviews ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground text-sm">
                Carregando comentários...
              </p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                Ainda não há comentários para este Ebook.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    bookId={bookId}
                    currentUserId={realUserId}
                    onEdit={handleEditComment}
                    onDelete={handleDeleteComment}
                  />
                ))}
              </div>
              {currentNextPageToken && (
                <LoadMoreComments
                  bookId={bookId}
                  nextPageToken={currentNextPageToken}
                  onLoadMore={handleLoadMore}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
