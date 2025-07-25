/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { addBookReview } from '@/api/books/add-review'

interface AddReviewFormProps {
  bookId: number // Mudança: number em vez de string
  onReviewAdded: (review: any) => void
  onCancel?: () => void
}

export default function AddReviewForm({ bookId, onReviewAdded, onCancel }: AddReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (rating === 0) {
      alert('Por favor, selecione uma classificação')
      return
    }

    if (comment.trim().length < 10) {
      alert('Por favor, escreva um comentário com pelo menos 10 caracteres')
      return
    }

    setIsSubmitting(true)

    try {
      const review = await addBookReview({
        bookId,
        rating,
        comment: comment.trim(),
      })

      onReviewAdded(review)
      
      // Reset form
      setRating(0)
      setComment('')
      
    } catch (error: any) {
      console.error('Erro ao adicionar avaliação:', error)
      alert(error.message || 'Erro ao adicionar avaliação')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">Avaliar este livro</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rating Stars */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Sua classificação *
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 transition-colors"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300 hover:text-yellow-400'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                {rating > 0 && (
                  <>({rating} de 5 estrelas)</>
                )}
              </span>
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Seu comentário *
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Conte aos outros leitores o que você achou deste livro..."
              className="w-full p-3 border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              rows={4}
              maxLength={500}
              required
            />
            <div className="text-right text-xs text-muted-foreground mt-1">
              {comment.length}/500 caracteres
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button 
              type="submit" 
              disabled={isSubmitting || rating === 0 || comment.trim().length < 10}
              className="cursor-pointer"
            >
              {isSubmitting ? 'Publicando...' : 'Publicar Avaliação'}
            </Button>
            {onCancel && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
                className="cursor-pointer"
              >
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
