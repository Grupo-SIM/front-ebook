import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Verificar se as variáveis de ambiente estão configuradas
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
    
    // Tentar fazer uma requisição para a API externa
    let externalApiStatus = 'unknown'
    try {
      const response = await fetch(`${apiUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        // Timeout de 5 segundos
        signal: AbortSignal.timeout(5000)
      })
      externalApiStatus = response.ok ? 'healthy' : `error_${response.status}`
    } catch (error) {
      externalApiStatus = 'unreachable'
    }
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      externalApi: {
        url: apiUrl,
        status: externalApiStatus
      }
    })
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'Health check failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 
