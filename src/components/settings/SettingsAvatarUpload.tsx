/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Loader2 } from 'lucide-react'

interface SettingsAvatarUploadProps {
    onAvatarUploaded: (avatarUrl: string) => void
    currentAvatar?: string
}

export default function SettingsAvatarUpload({ onAvatarUploaded, currentAvatar }: SettingsAvatarUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [preview, setPreview] = useState<string | undefined>(currentAvatar)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setError(null)
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://back.ebooksim.com'
            const res = await fetch(`${apiUrl}/image/upload`, {
                method: 'POST',
                body: formData
            })
            if (!res.ok) throw new Error('Falha ao enviar imagem')
            const data = await res.json()
            setPreview(data.url)
            onAvatarUploaded(data.url)
        } catch (err: any) {
            setError(err.message || 'Erro ao enviar imagem')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="relative">
                <img
                    src={preview || '/avatar.png'}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full object-cover border-2 border-primary shadow"
                />
                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                    </div>
                )}
            </div>
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
            />
            <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
            >
                Trocar Foto
            </Button>
            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </div>
    )
}
