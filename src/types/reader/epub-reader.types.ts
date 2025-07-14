export interface EpubLocation {
  start: {
    index: number
    cfi: string
    displayed: {
      page: number
      total: number
    }
  }
  end: {
    index: number
    cfi: string
    displayed: {
      page: number
      total: number
    }
  }
}

export interface EpubTheme {
  body: {
    'background-color': string
    'color': string
  }
}

export interface EpubThemes {
  light: EpubTheme
  dark: EpubTheme
  sepia: EpubTheme
}

export interface EpubSection {
  index: number
  href: string
  url: string
  canonical: string
  next: () => EpubSection | null
  prev: () => EpubSection | null
}

export interface EpubReaderProps {
  book: import('./reader.types').BookContent
  settings: import('./reader.types').ReaderSettings
  onPageChange: (page: number) => void
  onAddBookmark: (bookmark: import('./reader.types').Bookmark) => void
}
