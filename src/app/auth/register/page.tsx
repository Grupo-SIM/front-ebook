"use client"
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Eye, EyeOff, Mail, Lock, User, UserPlus, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import type { RegisterFormData } from '@/types/auth/auth.types'
import { registerUser, type RegisterInputDTO, type ApiError } from '@/api/auth/register'
import Image from 'next/image'

export default function Register() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  )
}

function RegisterForm() {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<boolean>(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRedirect = searchParams.get('redirect')
  const safeRedirect = rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : null
  const loginRedirectUrl = safeRedirect ? `/auth/login?redirect=${encodeURIComponent(safeRedirect)}` : '/auth/login'

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    }
  })

  const password = watch('password')

  const onSubmit: SubmitHandler<RegisterFormData> = async (data: RegisterFormData) => {
    try {
      setError('')
      setSuccess(false)

      const registerData: RegisterInputDTO = {
        name: data.name,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        role: 'USER'
      }

      const result = await registerUser(registerData)

      localStorage.setItem('token', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))

      setSuccess(true)

      setTimeout(() => {
        router.push(loginRedirectUrl)
      }, 2000)

    } catch (error) {
      const apiError = error as ApiError
      setError(apiError.message || 'Erro ao criar conta. Tente novamente.')
      console.error('Erro no registro:', error)
    }
  }

  const togglePasswordVisibility = (): void => {
    setShowPassword(prev => !prev)
  }

  const toggleConfirmPasswordVisibility = (): void => {
    setShowConfirmPassword(prev => !prev)
  }

  const handleLoginRedirect = (): void => {
    router.push(loginRedirectUrl)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <Image
        src="/woman-using-digital-tablet-technology 2.svg"
        alt="Background register"
        fill
        className="object-cover object-center z-0"
        priority
      />
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-0" />
      <div className="w-full max-w-[1200px] min-h-[700px] bg-white rounded-3xl overflow-hidden relative z-10 flex shadow-2xl mx-4 my-8 md:my-0">
        
        {/* Lado Esquerdo: Formulário */}
        <div className="w-full md:w-1/2 p-8 md:p-16 lg:p-20 flex flex-col justify-center bg-white relative">
          
          {/* Botão Voltar Absoluto no cantinho */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="absolute top-4 left-4 cursor-pointer text-gray-500 hover:text-black hover:bg-gray-100"
            size="sm"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>

          <div className="mb-6 mt-4 text-center flex flex-col items-center">
            <a href="https://ebooksim.com/dashboard" className="block cursor-pointer hover:opacity-90 transition-opacity mb-6">
              <Image
                src="/4.svg"
                width={200}
                height={200}
                alt="Logo da Empresa"
                className="w-48 object-contain"
                priority
              />
            </a>
            <h1 className="text-3xl font-bold text-black mb-2">Criar Conta</h1>
            <p className="text-gray-500 text-sm">Preencha os dados abaixo para criar sua conta</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-black font-medium">Nome</Label>
                <div className="relative">
                  <Input
                    id="name"
                    type="text"
                    placeholder="Seu nome"
                    className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm"
                    {...register('name', {
                      required: 'Obrigatório',
                      minLength: {
                        value: 2,
                        message: 'Mínimo de 2 caracteres'
                      },
                      pattern: {
                        value: /^[A-Za-zÀ-ÿ\s]+$/,
                        message: 'Apenas letras'
                      }
                    })}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-black font-medium">Email</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm"
                    {...register('email', {
                      required: 'Obrigatório',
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-black font-medium">Senha</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm pr-10"
                    {...register('password', {
                      required: 'Obrigatória',
                      minLength: {
                        value: 8,
                        message: 'Mínimo de 8 caracteres'
                      },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                        message: 'Fraca'
                      }
                    })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={togglePasswordVisibility}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-400 hover:text-gray-600 cursor-pointer p-0"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-black font-medium">Confirmar</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm pr-10"
                    {...register('confirmPassword', {
                      required: 'Obrigatória',
                      validate: (value) =>
                        value === password || 'Não coincidem'
                    })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleConfirmPasswordVisibility}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-400 hover:text-gray-600 cursor-pointer p-0"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            {/* Especificações de senha */}
            <div className="mt-1 p-3 bg-gray-100 rounded-lg border border-gray-300 shadow-sm">
              <ul className="space-y-2 text-xs font-medium text-gray-700 grid grid-cols-2 gap-2">
                <li className={`flex items-center gap-1.5 ${password?.length >= 8 ? 'text-green-600' : ''}`}>
                  <span className={`w-1 h-1 rounded-full ${password?.length >= 8 ? 'bg-green-600' : 'bg-gray-300'}`}></span>
                  Mínimo de 8 caracteres
                </li>
                <li className={`flex items-center gap-1.5 ${/[a-z]/.test(password || '') ? 'text-green-600' : ''}`}>
                  <span className={`w-1 h-1 rounded-full ${/[a-z]/.test(password || '') ? 'bg-green-600' : 'bg-gray-300'}`}></span>
                  Letra minúscula
                </li>
                <li className={`flex items-center gap-1.5 ${/[A-Z]/.test(password || '') ? 'text-green-600' : ''}`}>
                  <span className={`w-1 h-1 rounded-full ${/[A-Z]/.test(password || '') ? 'bg-green-600' : 'bg-gray-300'}`}></span>
                  Letra maiúscula
                </li>
                <li className={`flex items-center gap-1.5 ${/\d/.test(password || '') ? 'text-green-600' : ''}`}>
                  <span className={`w-1 h-1 rounded-full ${/\d/.test(password || '') ? 'bg-green-600' : 'bg-gray-300'}`}></span>
                  Um número
                </li>
              </ul>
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
                <span>Conta criada com sucesso! Redirecionando...</span>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full bg-black text-white hover:bg-gray-900 rounded-xl h-11 cursor-pointer font-medium"
                disabled={isSubmitting || success}
              >
                {success ? (
                  <div className="flex items-center justify-center space-x-2">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Conta criada!</span>
                  </div>
                ) : isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Criando conta...</span>
                  </div>
                ) : (
                  'Criar Conta'
                )}
              </Button>
            </div>

            <div className="text-center pt-2">
              <span className="text-sm text-gray-500">
                Já tem uma conta?{" "}
              </span>
              <Button
                type="button"
                variant="link"
                onClick={handleLoginRedirect}
                className="h-auto p-0 text-sm font-bold text-black hover:underline cursor-pointer"
              >
                Fazer login
              </Button>
            </div>
          </form>
        </div>

        <div className="hidden md:flex md:w-1/2 p-2 bg-white relative z-10">
           <div className="w-full h-full rounded-2xl relative overflow-hidden flex items-end p-10 min-h-[600px]">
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
  )
}
