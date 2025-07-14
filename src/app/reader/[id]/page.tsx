'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import EpubReader from '@/components/reader/EpubReader'
import PdfReader from '@/components/reader/PdfReader'
import ReaderControls from '@/components/reader/ReaderControls'
import type { BookContent, ReaderSettings, Bookmark } from '@/types/reader/reader.types'

interface ReaderPageProps {
    params: {
        id: string
    }
}

export default function ReaderPage({ params }: ReaderPageProps) {
    const [book, setBook] = useState<BookContent | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [settings, setSettings] = useState<ReaderSettings>({
        fontSize: 16,
        fontFamily: 'serif',
        theme: 'light',
        lineHeight: 1.6,
        margin: 20
    })
    const router = useRouter()

    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page)
    }, [])

    const handlePrevPage = useCallback(() => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1)
        }
    }, [currentPage])

    const handleNextPage = useCallback(() => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1)
        }
    }, [currentPage, totalPages])

    const handleAddBookmark = useCallback((bookmark?: Bookmark) => {
        const newBookmark = bookmark || {
            id: Date.now().toString(),
            page: currentPage,
            createdAt: new Date()
        }

        setBookmarks(prev => [...prev, newBookmark])
        console.log('Adicionando bookmark:', newBookmark)
    }, [currentPage])

    const handleGoToBookmark = useCallback((bookmark: Bookmark) => {
        setCurrentPage(bookmark.page)
    }, [])

    const handleSettingsChange = useCallback((newSettings: ReaderSettings) => {
        setSettings(newSettings)
    }, [])

    const handleToggleMenu = useCallback(() => {
        setIsMenuOpen(!isMenuOpen)
    }, [isMenuOpen])

    const handleGoToPage = useCallback((pageNumber: number) => {
        setCurrentPage(pageNumber)
    }, [])

    useEffect(() => {
        const loadBook = async () => {
            setIsLoading(true)

            try {
                await new Promise(resolve => setTimeout(resolve, 1000))

                const mockBook: BookContent = {
                    id: parseInt(params.id),
                    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
                    author: "Robert C. Martin",
                    cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=450&fit=crop",
                    fileUrl: "/sample-book.epub",
                    fileType: 'epub',
                    lastReadPage: 1,
                    bookmarks: []
                }

                setBook(mockBook)
                setCurrentPage(mockBook.lastReadPage)
                setBookmarks(mockBook.bookmarks)

                const savedSettings = localStorage.getItem('readerSettings')
                if (savedSettings) {
                    setSettings(JSON.parse(savedSettings))
                }
            } catch (error) {
                console.error('Erro ao carregar livro:', error)
            } finally {
                setIsLoading(false)
            }
        }

        loadBook()
    }, [params.id])

    useEffect(() => {
        localStorage.setItem('readerSettings', JSON.stringify(settings))
    }, [settings])

    useEffect(() => {
        if (book && currentPage > 0) {
            const saveProgress = async () => {
                console.log('Salvando progresso:', { bookId: book.id, page: currentPage })
            }

            const timeoutId = setTimeout(saveProgress, 2000)
            return () => clearTimeout(timeoutId)
        }
    }, [book, currentPage])

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!book) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Livro não encontrado</h1>
                    <p className="text-muted-foreground mb-4">O livro que você está tentando ler não existe.</p>
                    <button onClick={() => router.back()}>
                        Voltar
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="relative w-full h-screen">
                {book.fileType === 'epub' ? (
                    <EpubReader
                        book={book}
                        settings={settings}
                        onPageChange={handlePageChange}
                        onAddBookmark={handleAddBookmark}
                    />
                ) : (
                    <PdfReader
                        book={book}
                        settings={settings}
                        currentPage={currentPage}
                        onPageChange={handlePageChange}
                        onLoadSuccess={setTotalPages}
                    />
                )}

                <ReaderControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handleGoToPage}
                    onPrevPage={handlePrevPage}
                    onNextPage={handleNextPage}
                    onToggleMenu={handleToggleMenu}
                    settings={settings}
                    onSettingsChange={handleSettingsChange}
                    onAddBookmark={() => handleAddBookmark()}
                    bookmarks={bookmarks}
                    onGoToBookmark={handleGoToBookmark}
                />
            </div>
        </div>
    )
}
