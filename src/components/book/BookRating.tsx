'use client'
import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'

interface BookRatingProps {
  bookId: number
}

interface ReviewStats {
  quantity1: number
  quantity2: number
  quantity3: number
  quantity4: number
  quantity5: number
  average: number
}

export default function BookRating({ bookId }: BookRatingProps) {
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReviewStats = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/books/${bookId}/reviews/stats`)
        
        if (!response.ok) {
          throw new Error('Erro ao buscar estatísticas de avaliações')
        }
        
        const data: ReviewStats = await response.json()
        console.log('Review stats da API:', data) // Para debug
        setStats(data)
        
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error)
        setError('Erro ao carregar estatísticas de avaliações')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReviewStats()
  }, [bookId])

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

  // Calcular dados derivados
  const totalReviews = stats 
    ? stats.quantity1 + stats.quantity2 + stats.quantity3 + stats.quantity4 + stats.quantity5
    : 0

  const ratingDistribution = stats 
    ? {
        1: stats.quantity1,
        2: stats.quantity2,
        3: stats.quantity3,
        4: stats.quantity4,
        5: stats.quantity5,
      }
    : null

  const averageRating = stats?.average || 0

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Avaliações dos Clientes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-muted-foreground text-sm">
              Carregando estatísticas...
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || !stats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Avaliações dos Clientes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {error || 'Não foi possível carregar as estatísticas'}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Se não há avaliações
  if (totalReviews === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Avaliações dos Clientes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Este livro ainda não possui avaliações
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Avaliações dos Clientes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Resumo geral */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {renderStars(averageRating, 'lg')}
          </div>
          <div>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">
              {totalReviews.toLocaleString()} avaliações
            </div>
          </div>
        </div>

        {/* Distribuição por estrelas */}
        {ratingDistribution && (
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = ratingDistribution[stars as keyof typeof ratingDistribution]
              const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0
              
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
