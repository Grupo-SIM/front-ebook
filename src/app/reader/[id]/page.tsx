/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useState, useEffect, useCallback, use } from 'react'
import { useRouter } from 'next/navigation'
import EpubReader from '@/components/reader/EpubReader'
import PdfReader from '@/components/reader/PdfReader'
import type { BookContent, Bookmark } from '@/types/reader/reader.types'
import type { BookDetail } from '@/types/book/book-detail.types'
import { downloadBook, getBookDetail } from '@/api/books/books-details'
import { checkUserPurchase } from '@/api/books/check-purchase'
import { useAuth } from '@/app/hooks/useAuth'

interface ReaderPageProps {
    params: Promise<{
        id: string
    }>
}

export default function ReaderPage({ params }: ReaderPageProps) {
    const resolvedParams = use(params)
    const { isAuthenticated, isLoading: authLoading } = useAuth()
    const [book, setBook] = useState<BookContent | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [purchaseVerified, setPurchaseVerified] = useState(false)
    const [loadingStep, setLoadingStep] = useState<string>('Verificando permissões...')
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

    const getFileType = (filename: string, mimeType?: string): 'epub' | 'pdf' => {
        if (mimeType) {
            if (mimeType.includes('pdf')) return 'pdf'
            if (mimeType.includes('epub')) return 'epub'
        }

        const extension = filename.split('.').pop()?.toLowerCase()
        return extension === 'pdf' ? 'pdf' : 'epub'
    }

    const mapBookDetailToBookContent = async (bookDetail: BookDetail): Promise<BookContent> => {
        console.log('Processando livro:', bookDetail)

        try {
            const blob = await downloadBook(bookDetail.id)

            if (!blob || blob.size === 0) {
                throw new Error('Arquivo vazio ou inválido')
            }

            const fileUrl = URL.createObjectURL(blob)
            const fileType = getFileType(bookDetail.title, blob.type)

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

            // Tentar diferentes tipos de URLs diretas
            const possibleUrls = [
                (bookDetail as any).fileUrl,
                (bookDetail as any).downloadUrl,
                (bookDetail as any).url,
                (bookDetail as any).file_path,
                (bookDetail as any).filePath
            ].filter(Boolean)

            console.log('URLs diretas disponíveis:', possibleUrls)

            for (const directUrl of possibleUrls) {
                try {
                    console.log('Tentando URL direta:', directUrl)

                    // Se for uma URL relativa, construir URL completa
                    let fullUrl = directUrl
                    if (directUrl.startsWith('/')) {
                        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
                        fullUrl = `${apiUrl}${directUrl}`
                    }

                    console.log('URL completa para teste:', fullUrl)

                    // Tentar fazer download direto em vez de apenas HEAD
                    const downloadResponse = await fetch(fullUrl, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                    })

                    if (downloadResponse.ok) {
                        const downloadedBlob = await downloadResponse.blob()

                        if (downloadedBlob && downloadedBlob.size > 0) {
                            console.log('Download direto bem-sucedido:', fullUrl, 'Tamanho:', downloadedBlob.size)

                            // Validar PDF se for o caso
                            if (downloadedBlob.type === 'application/pdf' || downloadedBlob.type === '') {
                                const arrayBuffer = await downloadedBlob.arrayBuffer()
                                const uint8Array = new Uint8Array(arrayBuffer)
                                const pdfSignature = [0x25, 0x50, 0x44, 0x46, 0x2D]
                                const isValidPdf = pdfSignature.every((byte, index) => uint8Array[index] === byte)

                                if (!isValidPdf) {
                                    console.warn('PDF baixado diretamente mas com estrutura inválida')
                                    continue // Tentar próxima URL
                                }
                            }

                            const fileUrl = URL.createObjectURL(downloadedBlob)
                            const fileType = getFileType(bookDetail.title, downloadedBlob.type)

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
                        }
                    } else {
                        console.log('URL direta não acessível:', fullUrl, downloadResponse.status)
                    }
                } catch (urlError) {
                    console.log('Erro ao testar URL direta:', directUrl, urlError)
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
            if (authLoading) return // Aguardar autenticação

            if (!isAuthenticated) {
                setError('Você precisa estar logado para ler este livro')
                setIsLoading(false)
                return
            }

            setIsLoading(true)
            setError(null)

            // Timeout para evitar carregamento infinito
            const timeoutId = setTimeout(() => {
                setError('Tempo limite excedido. Verifique sua conexão e tente novamente.')
                setIsLoading(false)
            }, 30000) // 30 segundos

            try {
                console.log('Carregando livro ID:', resolvedParams.id)

                // Verificar conectividade da API primeiro
                setLoadingStep('Verificando conectividade da API...')
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

                try {
                    const healthCheck = await fetch(`${apiUrl}/health`, {
                        method: 'GET',
                        headers: { 'Content-Type': 'application/json' }
                    })
                    console.log('Health check da API:', healthCheck.status)
                } catch (healthError) {
                    console.warn('Health check falhou, mas continuando:', healthError)
                }

                // Primeiro verificar se o usuário comprou o livro
                setLoadingStep('Verificando permissões de acesso...')
                const bookId = parseInt(resolvedParams.id)
                if (isNaN(bookId)) {
                    throw new Error('ID do livro inválido')
                }

                const purchaseStatus = await checkUserPurchase(bookId)
                console.log('Status da compra:', purchaseStatus)

                if (!purchaseStatus.hasPurchased) {
                    throw new Error('Você precisa comprar este livro para poder lê-lo')
                }

                setPurchaseVerified(true)
                setLoadingStep('Obtendo detalhes do livro...')

                const bookDetail = await getBookDetail(resolvedParams.id)
                console.log('Detalhes do livro obtidos:', bookDetail)

                setLoadingStep('Fazendo download do arquivo...')
                const bookContent = await mapBookDetailToBookContent(bookDetail)
                console.log('BookContent criado:', bookContent)

                if (!bookContent.fileUrl) {
                    throw new Error('Nenhum arquivo encontrado para este livro')
                }

                setLoadingStep('Preparando leitor...')
                setBook(bookContent)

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

                clearTimeout(timeoutId) // Limpar timeout se sucesso

            } catch (error: any) {
                console.error('Erro ao carregar livro:', error)
                clearTimeout(timeoutId) // Limpar timeout em caso de erro
                setError(error.message || 'Erro ao carregar o livro')
            } finally {
                setIsLoading(false)
            }
        }

        loadBook()
    }, [resolvedParams.id, isAuthenticated, authLoading])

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

    if (authLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Verificando autenticação...</p>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Carregando livro...</p>
                    <p className="text-sm text-muted-foreground mt-2">
                        {loadingStep}
                    </p>
                    <div className="mt-4 w-64 bg-gray-200 rounded-full h-2 mx-auto">
                        <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                    </div>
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

                    {/* Debug info - remover em produção */}
                    {process.env.NODE_ENV === 'development' && (
                        <div className="mb-4 p-3 bg-gray-100 rounded text-left text-sm">
                            <p><strong>Debug Info:</strong></p>
                            <p>Book ID: {resolvedParams.id}</p>
                            <p>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
                            <p>Purchase Verified: {purchaseVerified ? 'Yes' : 'No'}</p>
                            <p>Loading Step: {loadingStep}</p>
                            <p>API URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}</p>

                            <button
                                onClick={async () => {
                                    try {
                                        const token = localStorage.getItem('token')
                                        console.log('Token:', token ? 'Presente' : 'Ausente')

                                        // Testar API de detalhes
                                        const detailsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/books/${resolvedParams.id}`, {
                                            headers: { 'Authorization': `Bearer ${token}` }
                                        })
                                        console.log('API Details Response:', detailsResponse.status, detailsResponse.statusText)

                                        // Testar API de download
                                        const downloadResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/books/${resolvedParams.id}/download`, {
                                            headers: { 'Authorization': `Bearer ${token}` }
                                        })
                                        console.log('API Download Response:', downloadResponse.status, downloadResponse.statusText)

                                        // Testar health check local
                                        const healthResponse = await fetch('/api/health')
                                        const healthData = await healthResponse.json()
                                        console.log('Local Health Check:', healthData)

                                    } catch (err) {
                                        console.error('Teste API:', err)
                                    }
                                }}
                                className="mt-2 px-2 py-1 bg-blue-500 text-white rounded text-xs"
                            >
                                Testar APIs
                            </button>
                        </div>
                    )}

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
            <div className={`relative w-full ${book.fileType === 'epub' ? 'h-screen' : 'h-auto min-h-screen'}`}>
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

                        {book.fileType === 'epub' && (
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
                        )}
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
