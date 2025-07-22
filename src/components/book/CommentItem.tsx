'use client'
import { useState } from 'react'
import { Star, ShieldCheck, Edit3, Check, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { editBookReview } from '@/api/books/edit-review'
import { deleteBookReview } from '@/api/books/delete-review'
import type { CommentItemProps } from '@/types/book/comments.types'

export default function CommentItem({ 
  comment, 
  currentUserId, 
  bookId,
  onEdit, 
  onDelete 
}: CommentItemProps & { bookId: number }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.comment)
  const [editRating, setEditRating] = useState(comment.rating)
  const [isLoading, setIsLoading] = useState(false)

  const isOwner = currentUserId && currentUserId === comment.userId

  const renderStars = (rating: number, isEditable = false, onRatingChange?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 transition-colors ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        } ${isEditable ? 'cursor-pointer hover:text-yellow-300' : ''}`}
        onClick={isEditable && onRatingChange ? () => onRatingChange(i + 1) : undefined}
      />
    ))
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(date)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

 const handleSaveEdit = async () => {
    if (!onEdit || editText.trim().length < 10) return

    setIsLoading(true)
    try {
      // ✅ Usar bookId em vez de reviewId
      await editBookReview({
        bookId: bookId, // ✅ Passar bookId do livro
        rating: editRating,
        comment: editText.trim(),
      })

      await onEdit(comment.id, editText.trim(), editRating)
      setIsEditing(false)
    } catch (error: any) {
      console.error('Erro ao editar comentário:', error)
      alert(error.message || 'Erro ao editar avaliação')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setEditText(comment.comment)
    setEditRating(comment.rating)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    if (!onDelete) return

    setIsLoading(true)
    try {
      await deleteBookReview(comment.id)
      await onDelete(comment.id)
    } catch (error: any) {
      console.error('Erro ao excluir comentário:', error)
      alert(error.message || 'Erro ao excluir avaliação')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="group border-b border-border last:border-0 pb-6 last:pb-0 hover:bg-muted/20 transition-colors duration-200 rounded-lg p-2 -m-2">
      <div className="flex items-start space-x-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={comment.userAvatar} alt={comment.userName} />
          <AvatarFallback>{getInitials(comment.userName)}</AvatarFallback>
        </Avatar>
        
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-medium">{comment.userName}</span>
              {comment.verifiedPurchase && (
                <Badge variant="secondary" className="text-xs">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  Compra verificada
                </Badge>
              )}
              {comment.isEdited && (
                <Badge variant="outline" className="text-xs">
                  Editado
                </Badge>
              )}
            </div>

            {/* ✅ Botões que aparecem no hover - apenas para o dono */}
            {isOwner && !isEditing && (
              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Button
                  variant="ghost"
                  size="icon"
                  className="cursor-pointer h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => setIsEditing(true)}
                  disabled={isLoading}
                  title="Editar comentário"
                >
                  <Edit3 className="h-3 w-3" />
                </Button>

                {/* <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="cursor-pointer h-8 w-8 text-muted-foreground hover:text-destructive"
                      disabled={isLoading}
                      title="Excluir comentário"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir comentário</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir este comentário? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className='cursor-pointer '>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="cursor-pointer bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog> */}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  {renderStars(editRating, true, setEditRating)}
                  <span className="text-xs text-muted-foreground ml-2">
                    Clique para avaliar
                  </span>
                </div>
              ) : (
                renderStars(comment.rating)
              )}
            </div>
            {!isEditing && (
              <span className="text-sm text-muted-foreground">
                {formatDate(comment.createdAt)}
              </span>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-3">
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="Escreva seu comentário..."
                className="min-h-[100px] resize-none"
                disabled={isLoading}
              />
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Mínimo de 10 caracteres ({editText.length}/10)
                </span>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className='cursor-pointer'
                    onClick={handleCancelEdit}
                    disabled={isLoading}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancelar
                  </Button>
                  
                  <Button
                    size="sm"
                    className='cursor-pointer'
                    onClick={handleSaveEdit}
                    disabled={isLoading || editText.trim().length < 10}
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-1" />
                    ) : (
                      <Check className="h-4 w-4 mr-1" />
                    )}
                    Salvar
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm leading-relaxed">{comment.comment}</p>
          )}
        </div>
      </div>
    </div>
  )
}
