"use client"
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import type { LoginFormData } from '@/types/auth/auth.types'
import { loginUser, type LoginInputDTO, type ApiError } from '@/api/auth/login'
import { useAuth } from '@/app/contexts/AuthContext'
import Image from 'next/image'

export default function Login() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<boolean>(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()

  const rawRedirect = searchParams.get('redirect')
  const redirectTo = rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: '',
      password: '',
      remember: false
    }
  })

  const onSubmit: SubmitHandler<LoginFormData> = async (data: LoginFormData) => {
  try {
    setError('')
    setSuccess(false)

    const loginData: LoginInputDTO = {
      email: data.email,
      password: data.password
    }

    const result = await loginUser(loginData)

    const userWithName = {
      ...result.user,
      name: result.user.name || 'Usuário', 
    }

    login(userWithName, result.token)

    setSuccess(true)

    setTimeout(() => {
      router.push(redirectTo)
    }, 1500)

  } catch (error) {
      console.error('Erro completo no login:', error)

      let errorMessage = 'Erro ao fazer login. Tente novamente.'

      if (error && typeof error === 'object' && 'message' in error) {
        const apiError = error as ApiError

        switch (apiError.message) {
          case 'Invalid password':
            errorMessage = 'Senha inválida'
            break
          case 'User not found':
            errorMessage = 'Usuário não encontrado'
            break
          case 'User is not a USER':
            errorMessage = 'Usuário não tem permissão para acessar'
            break
          case 'User is inactive.':
            errorMessage = 'Usuário inativo'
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

  // ... resto do código permanece igual
  const togglePasswordVisibility = (): void => {
    setShowPassword(prev => !prev)
  }

  const handleRegisterRedirect = (): void => {
    router.push(rawRedirect ? `/auth/register?redirect=${encodeURIComponent(redirectTo)}` : '/auth/register')
  }

  const handleForgotPasswordRedirect = (): void => {
    router.push('/auth/forgot-password')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <Image
        src="/woman-using-digital-tablet-technology 2.svg"
        alt="Background login"
        fill
        className="object-cover object-center z-0"
        priority
      />
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-0" />


      <div className="w-full max-w-[1200px] min-h-[700px] bg-white rounded-3xl overflow-hidden relative z-10 flex shadow-2xl mx-4">
        
        {/* Lado Esquerdo: Formulário */}
        <div className="w-full md:w-1/2 p-8 md:p-16 lg:p-24 flex flex-col justify-center bg-white relative">
          <Button
            variant="outline"
            size="icon"
            className="absolute left-6 top-6 z-20 border-gray-300 bg-white text-black hover:bg-gray-100 hover:text-black cursor-pointer"
            aria-label="Voltar"
            title="Voltar"
            asChild
          >
            <a href="https://ebooksim.com/">
              <ArrowLeft className="h-5 w-5 text-black" />
            </a>
          </Button>
          <div className="mb-8 text-center flex flex-col items-center">
            <a href="https://ebooksim.com/dashboard" className="block cursor-pointer hover:opacity-90 transition-opacity mb-4">
              <Image
                src="/4.svg"
                width={200}
                height={200}
                alt="Logo da Empresa"
                className="w-48 object-contain"
                priority
              />
            </a>
            <h1 className="text-3xl font-bold text-black mb-2">Login</h1>
            <p className="text-gray-500 text-sm">Entre com seu email e senha para acessar</p>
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
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-black font-medium">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="bg-gray-50 border border-gray-300 text-black placeholder:text-gray-500 focus:border-black focus:ring-black shadow-sm pr-10"
                  {...register('password', {
                    required: 'Senha é obrigatória',
                    minLength: {
                      value: 6,
                      message: 'Senha deve ter pelo menos 6 caracteres'
                    }
                  })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={togglePasswordVisibility}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-400 hover:text-gray-600 cursor-pointer"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            <div className="flex justify-end pb-2">
              <Button
                type="button"
                variant="link"
                onClick={handleForgotPasswordRedirect}
                className="px-0 font-medium text-gray-500 hover:text-black cursor-pointer h-auto"
              >
                Esqueci minha senha
              </Button>
            </div>

            {error && (
              <div className="flex items-center space-x-2 p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center space-x-2 p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle2 className="h-4 w-4" />
                <span>Login realizado com sucesso! Redirecionando...</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-black text-white hover:bg-gray-900 rounded-xl h-11 cursor-pointer font-medium"
              disabled={isSubmitting || success}
            >
              {success ? (
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Logado!</span>
                </div>
              ) : isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Entrando...</span>
                </div>
              ) : (
                'Login'
              )}
            </Button>

            <div className="text-center pt-2">
              <span className="text-sm text-gray-500">
                Não tem uma conta?{" "}
              </span>
              <Button
                type="button"
                variant="link"
                onClick={handleRegisterRedirect}
                className="h-auto p-0 text-sm font-bold text-black hover:underline cursor-pointer"
              >
                Criar conta
              </Button>
            </div>
          </form>
        </div>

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
  )
}
