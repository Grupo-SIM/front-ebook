/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import type { BookContent, ReaderSettings } from '@/types/reader/reader.types'

// Configurar worker do PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url,
).toString()

interface PdfReaderProps {
  book: BookContent
  settings: ReaderSettings
  currentPage: number
  onPageChange: (page: number) => void
  onLoadSuccess: (numPages: number) => void
}

export default function PdfReader({
  book,
  settings,
  currentPage,
  onLoadSuccess
}: PdfReaderProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageWidth, setPageWidth] = useState<number>(600)

  useEffect(() => {
    const updatePageWidth = () => {
      const container = document.getElementById('pdf-container')
      if (container) {
        setPageWidth(container.clientWidth - settings.margin * 2)
      }
    }

    updatePageWidth()
    window.addEventListener('resize', updatePageWidth)
    return () => window.removeEventListener('resize', updatePageWidth)
  }, [settings.margin])

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    onLoadSuccess(numPages)
  }

  const getBackgroundColor = () => {
    switch (settings.theme) {
      case 'dark': return '#1a1a1a'
      case 'sepia': return '#f4f1ea'
      default: return '#ffffff'
    }
  }

  return (
    <div 
      id="pdf-container"
      className="w-full h-full overflow-auto"
      style={{ 
        backgroundColor: getBackgroundColor(),
        padding: `${settings.margin}px`
      }}
    >
      <div className="flex justify-center">
        <Document
          file={book.fileUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          }
          error={
            <div className="flex items-center justify-center h-64 text-red-500">
              Erro ao carregar PDF
            </div>
          }
          options={{
            cMapUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
            standardFontDataUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/standard_fonts/',
          }}
        >
          <Page
            pageNumber={currentPage}
            width={pageWidth}
            renderTextLayer={false}
            renderAnnotationLayer={false}
          />
        </Document>
      </div>
    </div>
  )
}
