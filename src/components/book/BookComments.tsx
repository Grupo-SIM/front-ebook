'use client'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import LoadMoreComments from './LoadMoreComments'
import CommentItem from './CommentItem'
import type { BookCommentsProps, Comment } from '@/types/book/comments.types'

export default function BookComments({ 
  bookId, 
  initialComments, 
  nextPageToken,
  currentUserId,
  onEditComment,
  onDeleteComment
}: BookCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [currentNextPageToken, setCurrentNextPageToken] = useState<string | undefined>(nextPageToken)

  const handleLoadMore = (newComments: Comment[], nextToken?: string) => {
    setComments(prev => [...prev, ...newComments])
    setCurrentNextPageToken(nextToken)
  }

  const handleEditComment = async (commentId: string, newText: string, newRating: number) => {
    if (!onEditComment) return

    await onEditComment(commentId, newText, newRating)
    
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
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!onDeleteComment) return

    await onDeleteComment(commentId)
    
    setComments(prev => prev.filter(comment => comment.id !== commentId))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          Comentários ({comments.length.toLocaleString()})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {comments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Ainda não há comentários para este livro.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-6">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={currentUserId}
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
  )
}
