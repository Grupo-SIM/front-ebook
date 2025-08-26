'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface SliderImage {
    id: number
    src: string
    alt: string
}

interface ImageSliderProps {
    images: SliderImage[]
    autoPlay?: boolean
    interval?: number
}

// Imagens específicas para mobile
const mobileImages = [
    {
        id: 1,
        src: '/celular cashback.png',
        alt: 'Cashback para celular'
    },
    {
        id: 2,
        src: '/celular off.png',
        alt: 'Ofertas para celular'
    }
]

export default function ImageSlider({
    images,
    autoPlay = true,
    interval = 5000
}: ImageSliderProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768) // breakpoint md do Tailwind
        }

        checkMobile()
        window.addEventListener('resize', checkMobile)

        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    // Usar imagens de mobile ou desktop baseado no tamanho da tela
    const currentImages = isMobile ? mobileImages : images

    useEffect(() => {
        if (!autoPlay || currentImages.length <= 1) return

        const timer = setInterval(() => {
            setCurrentIndex((prevIndex) =>
                prevIndex === currentImages.length - 1 ? 0 : prevIndex + 1
            )
        }, interval)

        return () => clearInterval(timer)
    }, [autoPlay, interval, currentImages.length])

    const goToNext = () => {
        setCurrentIndex((prevIndex) =>
            prevIndex === currentImages.length - 1 ? 0 : prevIndex + 1
        )
    }

    const goToPrevious = () => {
        setCurrentIndex((prevIndex) =>
            prevIndex === 0 ? currentImages.length - 1 : prevIndex - 1
        )
    }

    const goToSlide = (index: number) => {
        setCurrentIndex(index)
    }

    if (!currentImages || currentImages.length === 0) {
        return null
    }

    return (
        <div className="relative w-full h-48 sm:h-56 md:h-[400px] rounded-xl shadow-2xl overflow-hidden mx-1 md:mx-0 flex items-center bg-gray-100">
            <Image
                src={currentImages[currentIndex].src}
                alt={currentImages[currentIndex].alt}
                width={2000}
                height={1600}
                className="w-full h-full object-cover transition-all duration-700 ease-in-out rounded-xl"
                style={{ objectPosition: 'center' }}
            />
            {/* Botões de navegação */}
            {currentImages.length > 1 && (
                <>
                    <button
                        onClick={goToPrevious}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all duration-200 hover:scale-110"
                        aria-label="Imagem anterior"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                        onClick={goToNext}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 text-white p-2 rounded-full transition-all duration-200 hover:scale-110"
                        aria-label="Próxima imagem"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </>
            )}

            {/* Indicadores de slide */}
            {currentImages.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
                    {currentImages.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => goToSlide(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-200 ${index === currentIndex
                                ? 'bg-white scale-125'
                                : 'bg-white/50 hover:bg-white/75'
                                }`}
                            aria-label={`Ir para slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
} 
