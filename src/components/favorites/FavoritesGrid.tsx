import FavoriteCard from './FavoriteCard'
import type { FavoritesGridProps } from '@/types/favorites'

export default function FavoritesGrid({
  items,
  onBookClick,
  onRemoveFavorite,
  onAddToCart
}: FavoritesGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {items.map((item) => (
        <FavoriteCard
          key={item.book.id}
          item={item}
          onBookClick={onBookClick}
          onRemoveFavorite={onRemoveFavorite}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  )
}
