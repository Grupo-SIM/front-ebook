import Image from 'next/image'

interface BannerProps {
    src: string
    alt: string
}

export default function Banner({ src, alt }: BannerProps) {
    return (
        <div className="w-full h-auto md:h-[200px] rounded-xl shadow-2xl flex items-center justify-center">
            <Image
                src={src}
                alt={alt}
                width={1600}
                height={1200}
                className="object-contain transition-transform duration-700 ease-in-out rounded-xl"
            />
        </div>
    )
} 
