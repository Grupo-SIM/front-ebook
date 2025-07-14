import { Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import type { BookRatingProps } from '@/types/book/book-detail.types'

export default function BookRating({ rating, reviews, ratingDistribution }: BookRatingProps) {
  const renderStars = (rating: number, size: 'sm' | 'lg' = 'sm') => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    const sizeClass = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className={`${sizeClass} fill-yellow-400 text-yellow-400`} />
      )
    }

    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative">
          <Star className={`${sizeClass} text-gray-300`} />
          <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
            <Star className={`${sizeClass} fill-yellow-400 text-yellow-400`} />
          </div>
        </div>
      )
    }

    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className={`${sizeClass} text-gray-300`} />
      )
    }

    return stars
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Avaliações dos Clientes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {renderStars(rating, 'lg')}
          </div>
          <div>
            <div className="text-2xl font-bold">{rating.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">
              {reviews.toLocaleString()} avaliações
            </div>
          </div>
        </div>

        {ratingDistribution && (
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = ratingDistribution[stars as keyof typeof ratingDistribution]
              const percentage = reviews > 0 ? (count / reviews) * 100 : 0
              
              return (
                <div key={stars} className="flex items-center space-x-3 text-sm">
                  <div className="flex items-center space-x-1 min-w-16">
                    <span>{stars}</span>
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  </div>
                  <Progress value={percentage} className="flex-1" />
                  <span className="min-w-12 text-muted-foreground">
                    {count.toLocaleString()}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
