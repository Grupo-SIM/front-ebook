export interface Comment {
  id: string
  userId: string
  userAvatar: string
  userName: string
  rating: number
  comment: string
  createdAt: Date
  helpfulCount: number
  verifiedPurchase: boolean
  isEdited?: boolean 
}

export interface CommentsResponse {
  comments: Comment[]
  nextPageToken?: string
  totalCount: number
}

export interface BookCommentsProps {
  bookId: number
  initialComments: Comment[]
  totalCount: number
  nextPageToken?: string
  currentUserId?: string
  onEditComment?: (commentId: string, newText: string, newRating: number) => Promise<void>
  onDeleteComment?: (commentId: string) => Promise<void>
}

export interface LoadMoreCommentsProps {
  bookId: number
  nextPageToken: string
  onLoadMore: (newComments: Comment[], nextToken?: string) => void
}

export interface CommentItemProps {
  comment: Comment
  currentUserId?: string
  onEdit?: (commentId: string, newText: string, newRating: number) => Promise<void>
  onDelete?: (commentId: string) => Promise<void>
}
