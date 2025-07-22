'use client'
import { useState, useEffect, useCallback, use } from 'react'
import { useRouter } from 'next/navigation'
import EpubReader from '@/components/reader/EpubReader'
import PdfReader from '@/components/reader/PdfReader'
import type { BookContent, Bookmark } from '@/types/reader/reader.types'
import type { BookDetail } from '@/types/book/book-detail.types'
import { downloadBook, getBookDetail } from '@/api/books/books-details'

interface ReaderPageProps {
    params: Promise<{
        id: string
    }>
}

export default function ReaderPage({ params }: ReaderPageProps) {
    const resolvedParams = use(params)
    const [book, setBook] = useState<BookContent | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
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

    const handleGoToPage = useCallback((pageNumber: number) => {
        setCurrentPage(pageNumber)
    }, [])

    // Função para determinar o tipo de arquivo pela extensão ou MIME type
    const getFileType = (filename: string, mimeType?: string): 'epub' | 'pdf' => {
        if (mimeType) {
            if (mimeType.includes('pdf')) return 'pdf'
            if (mimeType.includes('epub')) return 'epub'
        }
        
        const extension = filename.split('.').pop()?.toLowerCase()
        return extension === 'pdf' ? 'pdf' : 'epub'
    }

    // Função para converter BookDetail para BookContent
    const mapBookDetailToBookContent = async (bookDetail: BookDetail): Promise<BookContent> => {
        console.log('Processando livro:', bookDetail)
        
        try {
            // Tentar baixar o arquivo do livro
            console.log('Tentando baixar o arquivo do livro...')
            const blob = await downloadBook(bookDetail.id)
            
            if (!blob || blob.size === 0) {
                throw new Error('Arquivo vazio ou inválido')
            }

            const fileUrl = URL.createObjectURL(blob)
            const fileType = getFileType(bookDetail.title, blob.type)
            
            console.log('Download realizado com sucesso:', {
                fileUrl,
                fileType,
                size: blob.size,
                type: blob.type
            })

            return {
                id: bookDetail.id,
                title: bookDetail.title,
                author: bookDetail.author,
                cover: bookDetail.cover,
                fileUrl,
                fileType,
                lastReadPage: 1,
                bookmarks: []
            }

        } catch (error) {
            console.error('Erro ao baixar arquivo:', error)
            
            // Verificar se há uma URL direta disponível no bookDetail
            const directUrl = (bookDetail as any).fileUrl || (bookDetail as any).downloadUrl || (bookDetail as any).url
            
            if (directUrl) {
                console.log('Usando URL direta:', directUrl)
                const fileType = getFileType(bookDetail.title)
                
                return {
                    id: bookDetail.id,
                    title: bookDetail.title,
                    author: bookDetail.author,
                    cover: bookDetail.cover,
                    fileUrl: directUrl,
                    fileType,
                    lastReadPage: 1,
                    bookmarks: []
                }
            }

            throw new Error(
                error instanceof Error 
                    ? `Não foi possível acessar o arquivo: ${error.message}`
                    : 'Não foi possível acessar o arquivo do livro'
            )
        }
    }

    useEffect(() => {
        const loadBook = async () => {
            setIsLoading(true)
            setError(null)

            try {
                console.log('Carregando livro ID:', resolvedParams.id)
                
                const bookDetail = await getBookDetail(resolvedParams.id)
                console.log('Detalhes do livro obtidos:', bookDetail)
                
                const bookContent = await mapBookDetailToBookContent(bookDetail)
                console.log('BookContent criado:', bookContent)
                
                if (!bookContent.fileUrl) {
                    throw new Error('Nenhum arquivo encontrado para este livro')
                }
                
                setBook(bookContent)
                
                // Carregar progresso salvo se existir
                const savedProgress = localStorage.getItem(`book-progress-${resolvedParams.id}`)
                if (savedProgress) {
                    const progress = JSON.parse(savedProgress)
                    setCurrentPage(progress.currentPage || 1)
                }

                // Carregar bookmarks salvos se existirem
                const savedBookmarks = localStorage.getItem(`book-bookmarks-${resolvedParams.id}`)
                if (savedBookmarks) {
                    setBookmarks(JSON.parse(savedBookmarks))
                }

            } catch (error: any) {
                console.error('Erro ao carregar livro:', error)
                setError(error.message || 'Erro ao carregar o livro')
            } finally {
                setIsLoading(false)
            }
        }

        loadBook()
    }, [resolvedParams.id])

    // Salvar progresso de leitura
    useEffect(() => {
        if (book && currentPage > 0) {
            const saveProgress = () => {
                const progress = {
                    bookId: book.id,
                    currentPage,
                    totalPages,
                    lastRead: new Date().toISOString()
                }
                
                localStorage.setItem(`book-progress-${resolvedParams.id}`, JSON.stringify(progress))
                console.log('Progresso salvo:', progress)
            }

            const timeoutId = setTimeout(saveProgress, 2000)
            return () => clearTimeout(timeoutId)
        }
    }, [book, currentPage, totalPages, resolvedParams.id])

    // Limpeza de URLs de blob quando o componente for desmontado
    useEffect(() => {
        return () => {
            if (book?.fileUrl && book.fileUrl.startsWith('blob:')) {
                URL.revokeObjectURL(book.fileUrl)
            }
        }
    }, [book])

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando livro...</p>
                    <p className="text-sm text-muted-foreground mt-2">Fazendo download do arquivo...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center max-w-md">
                    <h1 className="text-2xl font-bold mb-2">Erro ao carregar livro</h1>
                    <p className="text-muted-foreground mb-4">{error}</p>
                    <div className="flex gap-2 justify-center">
                        <button 
                            onClick={() => window.location.reload()}
                            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                        >
                            Tentar novamente
                        </button>
                        <button 
                            onClick={() => router.back()}
                            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90"
                        >
                            Voltar
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (!book) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Livro não encontrado</h1>
                    <p className="text-muted-foreground mb-4">O livro que você está tentando ler não existe.</p>
                    <button 
                        onClick={() => router.back()}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                    >
                        Voltar
                    </button>
                </div>
            </div>
        )
    }

   return (
    <div className="min-h-screen bg-gray-900">
        <div className="relative w-full h-screen">
            {book && book.fileUrl ? (
                <>
                    {book.fileType === 'epub' ? (
                        <EpubReader
                            book={book}
                            onPageChange={handlePageChange}
                        />
                    ) : (
                        <PdfReader
                            book={book}
                            currentPage={currentPage}
                            onPageChange={handlePageChange}
                            onLoadSuccess={setTotalPages}
                        />
                    )}

                    {/* Controles minimalistas dark */}
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20">
                        <div className="bg-gray-800/90 backdrop-blur-sm rounded-full shadow-lg px-4 py-2 flex items-center gap-3">
                            <button
                                onClick={handlePrevPage}
                                disabled={currentPage <= 1}
                                className="w-8 h-8 bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-sm font-medium"
                                title="Página anterior"
                            >
                                ←
                            </button>
                            
                            <span className="text-gray-300 text-sm font-mono min-w-[60px] text-center">
                                {currentPage} / {totalPages}
                            </span>
                            
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage >= totalPages}
                                className="w-8 h-8 bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-sm font-medium"
                                title="Próxima página"
                            >
                                →
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex items-center justify-center h-full bg-gray-900">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300 mx-auto mb-4"></div>
                        <p className="text-gray-300">Preparando arquivo para leitura...</p>
                    </div>
                </div>
            )}
        </div>
    </div>
)
}
