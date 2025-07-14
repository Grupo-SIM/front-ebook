export interface BookContent {
  id: number
  title: string
  author: string
  cover: string
  fileUrl: string
  fileType: 'epub' | 'pdf'
  totalPages?: number
  lastReadPage: number
  bookmarks: Bookmark[]
}

export interface Bookmark {
  id: string
  page: number
  cfi?: string
  note?: string
  createdAt: Date
}

export interface ReaderSettings {
  fontSize: number
  fontFamily: string
  theme: 'light' | 'dark' | 'sepia'
  lineHeight: number
  margin: number
}

export interface ReaderControlsProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  onPrevPage: () => void
  onNextPage: () => void
  onToggleMenu: () => void
  settings: ReaderSettings
  onSettingsChange: (settings: ReaderSettings) => void
  onAddBookmark: () => void
  bookmarks: Bookmark[]
  onGoToBookmark: (bookmark: Bookmark) => void
  onGoToPage?: (page: number) => void
}
