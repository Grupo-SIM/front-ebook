"use client"
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import type { LoginFormData } from '@/types/auth/auth.types'
import { loginUser, type LoginInputDTO, type ApiError } from '@/api/auth/login'
import { useAuth } from '@/app/contexts/AuthContext'
import Image from 'next/image'

export default function Login() {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<boolean>(false)
  const router = useRouter()
  const { login } = useAuth() 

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
      router.push('/')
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
    router.push('/auth/register')
  }

  const handleForgotPasswordRedirect = (): void => {
    router.push('/auth/forgot-password')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
  
      <div className="absolute top-10 left-16">
        <Image
          src="/logonewwhite.svg"
          width={260}
          height={260}
          alt="Logo da Empresa"
          className="h-8 w-auto cursor-pointer"
          onClick={() => router.push('/dashboard')}
        />
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Fazer Login
          </CardTitle>
          <CardDescription className="text-center">
            Entre com seu email e senha para acessar sua conta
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

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Digite sua senha"
                  className="pl-10 pr-10"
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
                  className="absolute right-1 top-1 h-7 w-7"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="flex items-center space-x-2 p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center space-x-2 p-3 text-sm text-green-600 bg-green-50 border border-green-200 rounded-md dark:text-green-400 dark:bg-green-950 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4" />
                <span>Login realizado com sucesso! Redirecionando...</span>
              </div>
            )}

            <div className="flex items-center justify-end pb-4">
              <Button
                type="button"
                variant="link"
                onClick={handleForgotPasswordRedirect}
                className="h-auto p-0 text-sm cursor-pointer"
              >
                Esqueci minha senha
              </Button>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full cursor-pointer"
              disabled={isSubmitting || success}
            >
              {success ? (
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Logado!</span>
                </div>
              ) : isSubmitting ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  <span>Entrando...</span>
                </div>
              ) : (
                'Entrar'
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Não tem uma conta?{" "}
              <Button
                type="button"
                variant="link"
                onClick={handleRegisterRedirect}
                className="h-auto p-0 text-sm font-medium cursor-pointer"
              >
                Criar conta
              </Button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
