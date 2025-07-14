'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import ePub, { Book, Rendition } from 'epubjs'
import type { Bookmark } from '@/types/reader/reader.types'
import type { 
  EpubLocation, 
  EpubThemes, 
  EpubSection,
  EpubReaderProps 
} from '@/types/reader/epub-reader.types'

export default function EpubReader({
  book,
  settings,
  onPageChange,
  onAddBookmark
}: EpubReaderProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const bookRef = useRef<Book | null>(null)
  const renditionRef = useRef<Rendition | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentLocation, setCurrentLocation] = useState<EpubLocation | null>(null)

  const applySettings = useCallback((): void => {
    if (!renditionRef.current) return

    const themes: EpubThemes = {
      light: {
        body: { 'background-color': '#ffffff', 'color': '#000000' }
      },
      dark: {
        body: { 'background-color': '#1a1a1a', 'color': '#ffffff' }
      },
      sepia: {
        body: { 'background-color': '#f4f1ea', 'color': '#5c4b37' }
      }
    }

    renditionRef.current.themes.register('custom', themes[settings.theme])
    renditionRef.current.themes.select('custom')

    renditionRef.current.themes.fontSize(`${settings.fontSize}px`)
    renditionRef.current.themes.font(settings.fontFamily)
    
    // Corrigir o método override - aplicar estilos individualmente
    renditionRef.current.themes.override('line-height', settings.lineHeight.toString())
    renditionRef.current.themes.override('margin', `${settings.margin}px`)
    renditionRef.current.themes.override('padding', `${settings.margin}px`)
  }, [settings])

  const handleKeyPress = useCallback((event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowLeft':
        prevPage()
        break
      case 'ArrowRight':
        nextPage()
        break
      case 'b':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          addBookmark()
        }
        break
    }
  }, [])

  const nextPage = useCallback((): void => {
    if (renditionRef.current) {
      renditionRef.current.next()
    }
  }, [])

  const prevPage = useCallback((): void => {
    if (renditionRef.current) {
      renditionRef.current.prev()
    }
  }, [])

  const addBookmark = useCallback((): void => {
    if (currentLocation) {
      const bookmark: Bookmark = {
        id: Date.now().toString(),
        page: currentLocation.start.index + 1,
        cfi: currentLocation.start.cfi,
        createdAt: new Date()
      }
      onAddBookmark(bookmark)
    }
  }, [currentLocation, onAddBookmark])

  useEffect(() => {
    if (!viewerRef.current) return

    const initializeBook = async (): Promise<void> => {
      try {
        setIsLoading(true)
        
        const bookInstance: Book = ePub(book.fileUrl)
        bookRef.current = bookInstance

        const rendition: Rendition = bookInstance.renderTo(viewerRef.current!, {
          width: '100%',
          height: '100%',
          spread: 'none'
        })
        renditionRef.current = rendition

        applySettings()

        await rendition.display()

        if (book.lastReadPage > 0) {
          const section = bookInstance.spine.get(book.lastReadPage - 1) as EpubSection
          if (section) {
            await rendition.display(section.href)
          }
        }

        rendition.on('locationChanged', (location: EpubLocation) => {
          setCurrentLocation(location)
          const pageNum = location.start.index + 1
          onPageChange(pageNum)
        })

        document.addEventListener('keydown', handleKeyPress)

        setIsLoading(false)
      } catch (error) {
        console.error('Erro ao carregar livro:', error)
        setIsLoading(false)
      }
    }

    initializeBook()

    return () => {
      document.removeEventListener('keydown', handleKeyPress)
      if (renditionRef.current) {
        renditionRef.current.destroy()
      }
    }
  }, [book.fileUrl, book.lastReadPage, applySettings, handleKeyPress, onPageChange])

  useEffect(() => {
    applySettings()
  }, [applySettings])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      <div
        ref={viewerRef}
        className="w-full h-full"
        style={{
          backgroundColor: settings.theme === 'dark' ? '#1a1a1a' : 
                          settings.theme === 'sepia' ? '#f4f1ea' : '#ffffff'
        }}
      />
      
      <button
        className="absolute left-0 top-0 w-20 h-full opacity-0 cursor-pointer"
        onClick={prevPage}
        aria-label="Página anterior"
        type="button"
      />
      <button
        className="absolute right-0 top-0 w-20 h-full opacity-0 cursor-pointer"
        onClick={nextPage}
        aria-label="Próxima página"
        type="button"
      />
    </div>
  )
}
