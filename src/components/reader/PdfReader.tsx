'use client'
import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { ArrowUp } from 'lucide-react'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'
import 'react-pdf/dist/esm/Page/TextLayer.css'

// Configurar worker do PDF.js apenas no cliente
if (typeof window !== 'undefined') {
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`
    }
}

interface PdfReaderProps {
    book: {
        id: number
        title: string
        author: string
        cover: string
        fileUrl: string
        fileType: 'pdf' | 'epub'
    }
    currentPage: number
    onPageChange: (page: number) => void
    onLoadSuccess: (totalPages: number) => void
}

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const SCALE_STEP = 0.1

export default function PdfReader({
    book,
    onPageChange,
    onLoadSuccess
}: PdfReaderProps) {
    const [pageWidth, setPageWidth] = useState<number>(600)
    const [numPages, setNumPages] = useState<number>(0)
    const [isDocumentLoading, setIsDocumentLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [scale, setScale] = useState<number>(1.0)
    const [documentLoaded, setDocumentLoaded] = useState(false)

    const containerRef = useRef<HTMLDivElement>(null)
    const documentRef = useRef<PDFDocumentProxy | null>(null)
    const pageRefs = useRef(new Map<number, HTMLDivElement>())
    const updateScale = useCallback((delta: number) => {
        setScale(currentScale => Math.min(MAX_SCALE, Math.max(MIN_SCALE, currentScale + delta)))
    }, [])

    // react-pdf recarrega o documento quando a referência de `options` muda.
    // O leitor atualiza o estado da página durante o scroll, portanto manter
    // estas opções estáveis evita desmontar os canvases e exibir páginas brancas.
    const documentOptions = useMemo(() => ({
        cMapUrl: `//unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
        cMapPacked: true,
        standardFontDataUrl: `//unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
        verbosity: 0,
        disableAutoFetch: false,
        disableStream: false,
        disableRange: false,
    }), [])

    const calculatePageWidth = useCallback(() => {
        if (containerRef.current) {
            const containerWidth = containerRef.current.clientWidth
            const horizontalPadding = 24
            setPageWidth(Math.max(1, Math.min(containerWidth - horizontalPadding, 1000)))
        }
    }, [])

    useEffect(() => {
        calculatePageWidth()
    }, [calculatePageWidth])

    useEffect(() => {
        const handleResize = () => calculatePageWidth()
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [calculatePageWidth])

    // Zoom com Ctrl+scroll
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault()
                updateScale(e.deltaY > 0 ? -SCALE_STEP : SCALE_STEP)
            }
        }

        const container = containerRef.current
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: false })
            return () => container.removeEventListener('wheel', handleWheel)
        }
    }, [updateScale])

    const onDocumentLoadSuccess = useCallback((pdf: PDFDocumentProxy) => {
        console.log('PDF carregado com sucesso:', pdf.numPages, 'páginas')

        try {
            if (documentRef.current && documentRef.current !== pdf) {
                documentRef.current.destroy()
            }

            documentRef.current = pdf
            setNumPages(pdf.numPages)
            setDocumentLoaded(true)
            setIsDocumentLoading(false)
            setError(null)
            onLoadSuccess(pdf.numPages)

        } catch (err) {
            console.error('Erro ao processar PDF carregado:', err)
            setError('Erro ao processar o documento PDF')
            setIsDocumentLoading(false)
        }
    }, [onLoadSuccess])

    const onDocumentLoadError = useCallback((error: Error) => {
        console.error('Erro ao carregar PDF:', error)
        console.error('Detalhes do erro:', {
            message: error.message,
            name: error.name,
            stack: error.stack
        })

        let errorMessage = `Erro ao carregar PDF: ${error.message}`

        // Tratamento específico para diferentes tipos de erro
        if (error.message.includes('Invalid PDF structure')) {
            errorMessage = 'O arquivo PDF está corrompido ou tem estrutura inválida. Tente baixar novamente.'
        } else if (error.message.includes('Failed to fetch')) {
            errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.'
        } else if (error.message.includes('Invalid or corrupted')) {
            errorMessage = 'Arquivo PDF corrompido. Entre em contato com o suporte.'
        }

        setError(errorMessage)
        setIsDocumentLoading(false)
        setDocumentLoaded(false)
    }, [])

    useEffect(() => {
        return () => {
            if (documentRef.current) {
                try {
                    documentRef.current.destroy()
                } catch (err) {
                    console.warn('Erro ao destruir documento PDF:', err)
                }
                documentRef.current = null
            }
        }
    }, [])

    useEffect(() => {
        if (book?.fileUrl) {
            setDocumentLoaded(false)
            setIsDocumentLoading(true)
            setError(null)
            setNumPages(0)
        }
    }, [book?.fileUrl])

    useEffect(() => {
        const container = containerRef.current
        if (!container || !documentLoaded || numPages === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                const mostVisiblePage = entries
                    .filter(entry => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

                if (mostVisiblePage) {
                    onPageChange(Number(mostVisiblePage.target.getAttribute('data-page-number')))
                }
            },
            { root: container, threshold: [0.5, 0.75] }
        )

        pageRefs.current.forEach(page => observer.observe(page))
        return () => observer.disconnect()
    }, [documentLoaded, numPages, onPageChange])

    if (!book?.fileUrl) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300 mx-auto mb-4"></div>
                    <p className="text-gray-300">Carregando arquivo PDF...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-900">
                <div className="text-center max-w-md">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button
                        onClick={() => {
                            setError(null)
                            setIsDocumentLoading(true)
                            setDocumentLoaded(false)
                        }}
                        className="px-4 py-2 bg-gray-700 text-gray-200 rounded hover:bg-gray-600"
                    >
                        Tentar novamente
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div
            ref={containerRef}
            className="min-h-screen bg-gray-900"
            style={{
                userSelect: 'none'
            }}
            tabIndex={0}
        >
            <div className="min-h-full px-3 md:px-5">
                {isDocumentLoading && (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300 mr-3"></div>
                        <span className="text-gray-300">Carregando documento...</span>
                    </div>
                )}

                <Document
                        file={book.fileUrl}
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        loading=""
                        error=""
                        noData=""
                        options={documentOptions}
                    className="relative block w-full"
                >
                    {documentLoaded && numPages > 0 && (
                        <>
                                <div className="mb-4 flex justify-end">
                                    <div className="flex items-center gap-1 rounded-lg bg-gray-800 p-2 shadow-lg">
                                        <button
                                            type="button"
                                            onClick={() => updateScale(-SCALE_STEP)}
                                            className="h-8 w-8 cursor-pointer rounded bg-gray-700 text-sm font-medium text-gray-300 hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                                            disabled={scale <= MIN_SCALE}
                                            title="Diminuir zoom"
                                            aria-label="Diminuir zoom"
                                        >
                                            -
                                        </button>
                                        <span className="min-w-[40px] text-center font-mono text-xs text-gray-400">
                                            {Math.round(scale * 100)}%
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => updateScale(SCALE_STEP)}
                                            className="h-8 w-8 cursor-pointer rounded bg-gray-700 text-sm font-medium text-gray-300 hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                                            disabled={scale >= MAX_SCALE}
                                            title="Aumentar zoom"
                                            aria-label="Aumentar zoom"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                    className="fixed right-4 bottom-4 z-50 flex size-11 cursor-pointer items-center justify-center rounded-full border border-gray-600 bg-gray-800 text-gray-200 shadow-lg transition-colors hover:bg-gray-700"
                                    aria-label="Voltar ao topo"
                                    title="Voltar ao topo"
                                >
                                    <ArrowUp className="size-5" />
                                </button>

                                <div className="flex flex-col items-center gap-4">
                                    {Array.from({ length: numPages }, (_, index) => {
                                        const pageNumber = index + 1

                                        return (
                                            <div
                                                key={`page_${pageNumber}_${book.id}`}
                                                ref={(element) => {
                                                    if (element) pageRefs.current.set(pageNumber, element)
                                                    else pageRefs.current.delete(pageNumber)
                                                }}
                                                data-page-number={pageNumber}
                                                className="transition-[zoom] duration-150 ease-out"
                                                style={{ zoom: scale }}
                                            >
                                                <Page
                                                    pageNumber={pageNumber}
                                                    width={pageWidth}
                                                    renderTextLayer={true}
                                                    renderAnnotationLayer={false}
                                                    loading=""
                                                    error=""
                                                    noData=""
                                                    className="shadow-2xl"
                                                    canvasBackground="white"
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                            </>
                        )}
                    </Document>
            </div>
        </div>
    )
}
