'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Settings } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import SettingsProfile from '@/components/settings/SettingsProfile'
import type { UserProfile } from '@/types/settings/settings.types'

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockProfile: UserProfile = {
          id: 'user-1',
          name: 'João Silva',
          email: 'usuario@email.com',
          avatar: '/avatar.png',
          joinDate: new Date('2023-01-15')
        }

        setProfile(mockProfile)
      } catch (error) {
        console.error('Erro ao carregar perfil:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleUpdateProfile = async (name: string, avatar: File | null) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      console.log('Atualizando perfil:', { name, avatar })
      
      if (profile) {
        const updatedProfile = {
          ...profile,
          name,
          avatar: avatar ? URL.createObjectURL(avatar) : profile.avatar
        }
        setProfile(updatedProfile)
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      throw error
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Erro ao carregar perfil</h1>
          <p className="text-muted-foreground mb-4">Não foi possível carregar suas informações.</p>
          <Button onClick={() => router.back()}>
            Voltar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="flex items-center space-x-3 mb-8">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Configurações</h1>
              <p className="text-muted-foreground">
                Gerencie suas informações pessoais
              </p>
            </div>
          </div>

          <SettingsProfile
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
          />
        </div>
      </div>
    </div>
  )
}
