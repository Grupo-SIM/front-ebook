/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Settings, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import SettingsProfile from '@/components/settings/SettingsProfile'
import type { UserProfile } from '@/types/settings/settings.types'
import { changePassword } from '@/api/settings/change-password'
import { updateUserProfile } from '@/api/settings/update-profile'
import { getUserProfile } from '@/api/settings/get-profile'

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const userProfile = await getUserProfile()

        const mappedProfile: UserProfile = {
          id: userProfile.id,
          name: userProfile.name,
          email: userProfile.email,
          avatar: userProfile.avatarUrl || '/avatar.png',
          role: userProfile.role,
          joinDate: new Date(userProfile.createdAt),
          createdAt: new Date(userProfile.createdAt),
          updatedAt: new Date(userProfile.updatedAt)
        }

        setProfile(mappedProfile)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar perfil')
        console.error('Erro ao carregar perfil:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleUpdateProfile = async (name: string, email: string, avatarUrl?: string) => {
    try {
      const updatedUser = await updateUserProfile({ name, email, avatarUrl })

      if (profile) {
        const updatedProfile: UserProfile = {
          ...profile,
          name: updatedUser.name,
          email: updatedUser.email,
          avatar: updatedUser.avatar || avatarUrl || profile.avatar,
          updatedAt: new Date(updatedUser.updatedAt)
        }
        setProfile(updatedProfile)
      }
    } catch (error: any) {
      console.error('Erro ao atualizar perfil:', error)
      throw new Error(error.message || 'Erro ao atualizar perfil')
    }
  }

  const handleChangePassword = async (currentPassword: string, newPassword: string, confirmNewPassword: string) => {
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword
      })
    } catch (error: any) {
      console.error('Erro ao alterar senha:', error)
      throw new Error(error.message || 'Erro ao alterar senha')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando configurações...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Erro ao carregar perfil</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-x-2">
            <Button onClick={() => window.location.reload()}>
              Tentar Novamente
            </Button>
            <Button variant="outline" onClick={() => router.back()}>
              Voltar
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Perfil não encontrado</h1>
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

          <Card>
            <CardContent className="p-6">
              <SettingsProfile
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onChangePassword={handleChangePassword}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
