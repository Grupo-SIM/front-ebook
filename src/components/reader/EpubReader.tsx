/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import ePub, { Book, Rendition } from 'epubjs'
import type { 
  EpubLocation, 
  EpubThemes, 
  EpubSection
} from '@/types/reader/epub-reader.types'

interface EpubReaderProps {
  book: {
    id: number
    title: string
    author: string
    cover: string
    fileUrl: string
    fileType: 'pdf' | 'epub'
    lastReadPage: number
  }
  onPageChange: (page: number) => void
}

export default function EpubReader({
  book,
  onPageChange
}: EpubReaderProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const bookRef = useRef<Book | null>(null)
  const renditionRef = useRef<Rendition | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentLocation, setCurrentLocation] = useState<EpubLocation | null>(null)

  const applyDefaultSettings = useCallback((): void => {
    if (!renditionRef.current) return

    const themes: EpubThemes = {
      dark: {
        body: {
          'background-color': '#111827',
          'color': '#e5e7eb',
        }
      },
      light: {
        body: {
          'background-color': '#ffffff',
          'color': '#000000',
        }
      },
      sepia: {
        body: {
          'background-color': '#f4ecd8',
          'color': '#5b4636',
        }
      }
    }

    renditionRef.current.themes.register('dark', themes.dark)
    renditionRef.current.themes.select('dark')

    renditionRef.current.themes.fontSize('16px')
    renditionRef.current.themes.font('serif')
    renditionRef.current.themes.override('line-height', '1.6')
    renditionRef.current.themes.override('text-align', 'left')
  }, [])

  const handleKeyPress = useCallback((event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowLeft':
        prevPage()
        break
      case 'ArrowRight':
        nextPage()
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

        applyDefaultSettings()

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
  }, [book.fileUrl, book.lastReadPage, applyDefaultSettings, handleKeyPress, onPageChange])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300 mx-auto mb-4"></div>
          <p className="text-gray-300">Carregando livro...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full bg-gray-900">
      <div
        ref={viewerRef}
        className="w-full h-full"
        style={{
          backgroundColor: '#111827'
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
