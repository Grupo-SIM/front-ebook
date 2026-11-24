import { useState, type MouseEvent } from 'react'
import { Star, Download, BookOpen, Calendar, LoaderCircle, Layers } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { getCategoryStyle } from '@/types/dashboard/categories.types'
import type { LibraryCardProps } from '@/types/library/library.types'
import { downloadAllBookFiles } from '@/api/books/books-details'

export default function LibraryCard({
    item,
    onBookClick,
}: LibraryCardProps) {
    const categoryStyle = getCategoryStyle(item.book.category)
    const [isDownloading, setIsDownloading] = useState(false)
    const [downloadProgress, setDownloadProgress] = useState(0)
    const [showExternalBrowserNotice, setShowExternalBrowserNotice] = useState(false)

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    const handleDownload = async (e: MouseEvent) => {
        e.stopPropagation()
        if (item.book.type === 'COMBO') return
        if (isDownloading) return

        setIsDownloading(true)
        setDownloadProgress(0)

        try {
            await downloadAllBookFiles(item.book.id, item.book.title || 'ebook', setDownloadProgress)
            setShowExternalBrowserNotice(true)
        } catch (err) {
            console.error('Erro ao baixar o PDF:', err)
        } finally {
            setIsDownloading(false)
            setDownloadProgress(0)
        }
    }


    return (
        <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden p-0 border-0 h-full flex flex-col">
            <div className="relative">
                <div
                    className="relative overflow-hidden cursor-pointer aspect-[3/4]"
                    onClick={() => onBookClick(item.book.id)}
                >
                    <img
                        src={item.book.cover}
                        alt={item.book.title}
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

                    {item.book.type === 'COMBO' && (
                        <div className="absolute left-2.5 bottom-2.5 z-10 flex items-center gap-1.5 rounded-[10px] bg-black/70 backdrop-blur-md px-2.5 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-inset ring-white/10">
                            <Layers className="h-3.5 w-3.5" />
                            Combo
                        </div>
                    )}

                    {item.book.type !== 'COMBO' && <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 cursor-pointer bg-white/90 hover:bg-white text-gray-600 hover:text-primary"
                            onClick={handleDownload}
                            disabled={isDownloading}
                            title={isDownloading ? 'Preparando e-book...' : 'Baixar livro'}
                            aria-label={isDownloading ? 'Preparando e-book...' : 'Baixar livro'}
                        >
                            {isDownloading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        </Button>
                    </div>}
                </div>

                <div className="p-4 space-y-2 flex flex-col flex-grow">
                    <div className="flex items-center justify-between">
                        <div
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryStyle.bgColor} ${categoryStyle.textColor} border-0`}
                        >
                            {item.book.category}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDate(item.purchasedAt)}
                        </div>
                    </div>

                    <div
                        className="cursor-pointer space-y-0.5"
                        onClick={() => onBookClick(item.book.id)}
                    >
                        <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors leading-tight">
                            {item.book.title}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                            {item.book.author}
                        </p>
                    </div>

                    <div className="flex items-center space-x-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-medium">{item.book.rating}</span>
                        <span className="text-xs text-muted-foreground">
                            ({item.book.reviews.toLocaleString()})
                        </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 mt-auto">
                        <div className="flex flex-col flex-1 mr-2">
                            {typeof item.book.originalPrice === 'number' ? (
                                <>
                                    <span className="text-xl font-bold text-primary">
                                        R$ {item.book.originalPrice.toFixed(2)}
                                    </span>
                                    <span className="text-sm text-muted-foreground line-through">
                                        R$ {item.book.price.toFixed(2)}
                                    </span>
                                </>
                            ) : (
                                <span className="text-xl font-bold text-primary">
                                    R$ {item.book.price.toFixed(2)}
                                </span>
                            )}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onBookClick(item.book.id)}
                            className="flex-1 mr-2 cursor-pointer"
                        >
                            <BookOpen className="h-4 w-4 mr-2" />
                            {item.book.type === 'COMBO' ? 'Ver combo' : 'Ler'}
                        </Button>
                        {item.book.type !== 'COMBO' && <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDownload}
                            className="cursor-pointer"
                            disabled={isDownloading}
                            title={isDownloading ? 'Preparando e-book...' : 'Baixar livro'}
                            aria-label={isDownloading ? 'Preparando e-book...' : 'Baixar livro'}
                        >
                            {isDownloading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        </Button>}
                    </div>
                    {showExternalBrowserNotice && (
                        <p className="text-xs text-muted-foreground">
                            Em uma rede social? Toque nos três pontinhos e abra no navegador externo para baixar.
                        </p>
                    )}
                    {isDownloading && (
                        <div className="mt-2 space-y-1" aria-live="polite">
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                                <span>Baixando e-book...</span>
                                <span>{downloadProgress}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${Math.max(downloadProgress, 3)}%` }} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    )
}
