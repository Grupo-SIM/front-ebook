"use client"
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Mail, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import EmailSentModal from '@/components/EmailSentModal'
import { requestPasswordRecovery, type ApiError } from '@/api/auth/recovery-password'
import Image from 'next/image'

interface ForgotPasswordFormData {
  email: string
}

export default function ForgotPassword() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [submittedEmail, setSubmittedEmail] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<boolean>(false)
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
      setError('')
      setSuccess(false)

      const result = await requestPasswordRecovery(data.email)

      console.log('Email de recuperação enviado para:', data.email)
      console.log('Resposta da API:', result)

      setSubmittedEmail(data.email)
      setSuccess(true)
      setIsModalOpen(true)
      reset()

    } catch (error) {
      console.error('Erro completo na recuperação:', error)

      let errorMessage = 'Erro ao enviar email de recuperação. Tente novamente.'

      if (error && typeof error === 'object' && 'message' in error) {
        const apiError = error as ApiError

        switch (apiError.message) {
          case 'Usuário não encontrado':
            errorMessage = 'Email não encontrado em nossa base de dados'
            break
          case 'Usuário inativo':
            errorMessage = 'Sua conta está inativa. Entre em contato com o suporte'
            break
          default:
            errorMessage = apiError.message || errorMessage
        }
      } else if (error instanceof TypeError) {
        errorMessage = 'Erro de conexão com o servidor'
      }

      setError(errorMessage)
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
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <Image
          src="/woman-using-digital-tablet-technology 2.svg"
          alt="Background"
          fill
          className="object-cover object-center z-0"
          priority
        />
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-0" />
        <div className="w-full max-w-[1200px] min-h-[700px] bg-white rounded-3xl overflow-hidden relative z-10 flex shadow-2xl mx-4">
          
          {/* Lado Esquerdo: Formulário */}
          <div className="w-full md:w-1/2 p-8 md:p-16 lg:p-24 flex flex-col justify-center bg-white relative">
            
            <Button
              type="button"
              variant="ghost"
              onClick={handleBackToLogin}
              className="absolute top-4 left-4 cursor-pointer text-gray-500 hover:text-black hover:bg-gray-100"
              size="sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>

            <div className="mb-8 mt-4 text-center">
              <h1 className="text-3xl font-bold text-black mb-2">Recuperar Senha</h1>
              <p className="text-gray-500 text-sm">
                Digite seu email para receber as instruções de recuperação
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-black font-medium">Email</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm"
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
                  <p className="text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              {error && (
                <div className="flex items-center space-x-2 p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-center space-x-2 p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg mt-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Email de recuperação enviado com sucesso!</span>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-sm text-gray-500">
                  Você receberá um email com instruções para criar uma nova senha.
                  Verifique também sua caixa de spam.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full bg-black text-white hover:bg-gray-900 rounded-xl h-11 cursor-pointer font-medium"
                  disabled={isSubmitting || success}
                >
                  {success ? (
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Email Enviado!</span>
                    </div>
                  ) : isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Enviando...</span>
                    </div>
                  ) : (
                    'Enviar Instruções'
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Lado Direito: Imagem */}
          <div className="hidden md:flex md:w-1/2 p-2 bg-white relative z-10">
             <div className="w-full h-full rounded-2xl relative overflow-hidden flex items-end p-10">
                <Image
                  src="/woman-using-digital-tablet-technology 2.svg"
                  alt="Background details"
                  fill
                  className="object-cover object-center z-0"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                <div className="relative z-20">
                  <p className="text-white/90 text-2xl font-light leading-tight">Faça parte de</p>
                  <p className="text-white text-3xl font-bold leading-tight">Algo Incrível</p>
                </div>
             </div>
          </div>
          
        </div>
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
