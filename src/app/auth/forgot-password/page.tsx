"use client"
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Mail, ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import EmailSentModal from '@/components/EmailSentModal'

interface ForgotPasswordFormData {
  email: string
}

export default function ForgotPassword() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [submittedEmail, setSubmittedEmail] = useState<string>('')
  const router = useRouter()
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: ''
    }
  })

  const onSubmit: SubmitHandler<ForgotPasswordFormData> = async (data: ForgotPasswordFormData) => {
    try {
      await new Promise<void>(resolve => setTimeout(resolve, 1500))
      
      console.log('Email de recuperação enviado para:', data.email)

      setSubmittedEmail(data.email)
      
      setIsModalOpen(true)
      
      reset()
      
    } catch (error) {
      console.error('Erro ao enviar email de recuperação:', error)
    }
  }

  const handleBackToLogin = (): void => {
    router.push('/auth/login')
  }

  const handleModalClose = (): void => {
    setIsModalOpen(false)
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Recuperar Senha
            </CardTitle>
            <CardDescription className="text-center">
              Digite seu email para receber as instruções de recuperação de senha
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    className="pl-10"
                    {...register('email', {
                      required: 'Email é obrigatório',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Email inválido'
                      }
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="bg-muted/50 p-4 rounded-md mb-4">
                <p className="text-sm text-muted-foreground">
                  Você receberá um email com instruções para criar uma nova senha. 
                  Verifique também sua caixa de spam.
                </p>
              </div>
            </CardContent>
            
            <CardFooter className="flex flex-col space-y-4">
              <Button 
                type="submit" 
                className="w-full cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                    <span>Enviando...</span>
                  </div>
                ) : (
                  'Enviar Instruções'
                )}
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
              </div>
              
              <Button 
                type="button"
                variant="outline" 
                onClick={handleBackToLogin}
                className="w-full flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para Login
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <EmailSentModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        email={submittedEmail}
        onBackToLogin={handleBackToLogin}
      />
    </>
  )
}
