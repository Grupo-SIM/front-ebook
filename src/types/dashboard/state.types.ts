export interface DashboardState {
  searchTerm: string
  favoriteBooks: number[]
  selectedCategory: string
  sortBy: string
}

export interface FilterState {
  category: string
  sort: string
}

export type FavoriteAction = 'add' | 'remove' | 'toggle'
