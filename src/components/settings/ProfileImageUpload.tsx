'use client'
import { useState, useRef } from 'react'
import { Camera, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import type { ProfileImageUploadProps } from '@/types/settings/settings.types'

export default function ProfileImageUpload({
  currentAvatar,
  onImageChange,
  isLoading
}: ProfileImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB')
        return
      }

      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem')
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
      onImageChange(file)
    }
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <Avatar className="h-24 w-24">
          <AvatarImage src={preview || currentAvatar} alt="Profile" />
          <AvatarFallback className="text-2xl">U</AvatarFallback>
        </Avatar>
        
        <Button
          variant="outline"
          size="icon"
          className="absolute cursor-pointer -bottom-2 -right-2 h-8 w-8 rounded-full"
          onClick={handleButtonClick}
          disabled={isLoading}
        >
          <Camera className="h-4 w-4" />
        </Button>
      </div>

      <div className="text-center">
        <Button
          variant="outline"
          onClick={handleButtonClick}
          disabled={isLoading}
          className="mb-2 cursor-pointer"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
          ) : (
            <Upload className="h-4 w-4 mr-2" />
          )}
          Alterar Foto
        </Button>
        <p className="text-xs text-muted-foreground">
          JPG, PNG ou GIF. Máximo 5MB.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}
