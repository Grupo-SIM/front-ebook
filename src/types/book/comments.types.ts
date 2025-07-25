export interface Comment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  rating: number
  comment: string
  createdAt: Date
  helpfulCount: number
  verifiedPurchase: boolean
  isEdited: boolean
}

export interface BookCommentsProps {
  bookId: number
  initialComments?: Comment[] 
  totalCount?: number 
  nextPageToken?: string
  currentUserId?: string
  onEditComment?: (commentId: string, newText: string, newRating: number) => Promise<void>
  onDeleteComment?: (commentId: string) => Promise<void>
}

export interface CommentItemProps {
  comment: Comment
  currentUserId?: string
  onEdit?: (commentId: string, newText: string, newRating: number) => Promise<void>
  onDelete?: (commentId: string) => Promise<void>
}

export interface LoadMoreCommentsProps {
  bookId: number
  nextPageToken: string
  onLoadMore: (comments: Comment[], nextToken?: string) => void
}
export interface CommentsResponse {
  comments: Comment[]
  totalCount: number
  nextPageToken?: string
}
